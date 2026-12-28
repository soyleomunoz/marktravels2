// Mark Travels: puente entre el sitio (estático, GitHub Pages) y las pasarelas: Flow (pesos) y PayPal (dólares). Los chilenos pagan con Flow; los extranjeros eligen.
// Corre como Cloudflare Worker. Las llaves viven solo aquí, como secretos, nunca en el sitio.
// Cada pasarela se enciende sola cuando están sus llaves: puede funcionar Flow sin PayPal, o al revés.
//
// Rutas:
//   POST /cobro              Crea un link de pago firmado para una cotización. Lo usa Marco desde /pagar/crear/ con la clave de administración.
//   POST /pagar              El cliente abre el link, confirma y aquí se crea el pago en Flow o en PayPal (campo "medio"). Devuelve la URL de pago.
//   POST /flow/confirmacion  Flow avisa servidor a servidor que el pago cambió de estado (urlConfirmation).
//   POST /flow/retorno       Flow devuelve al cliente después de pagar (urlReturn). Se consulta el estado y se lo manda a /pago/ del sitio.
//   POST /paypal/aviso       PayPal avisa servidor a servidor (webhook). Se revisa la firma.
//   GET  /paypal/retorno     PayPal devuelve al cliente después de aprobar; aquí se hace el cobro.
//   GET  /estado             Qué pasarelas están listas y desde qué país se conecta la persona (solo para ordenar la pregunta; no se guarda).
//
// Variables (wrangler.toml): FLOW_API_URL, PAYPAL_API_URL, SITIO_URL, ORIGENES
// Secretos (wrangler secret put): LINK_SECRET, ADMIN_KEY; de Flow: FLOW_API_KEY, FLOW_SECRET_KEY; de PayPal: PAYPAL_CLIENT_ID, PAYPAL_SECRET, PAYPAL_WEBHOOK_ID
// Opcional: KV "PAGOS" para que cada link se pueda pagar una sola vez y para guardar el estado de cada orden.

const ESTADOS = { 1: "pendiente", 2: "pagado", 3: "rechazado", 4: "anulado" };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = encabezadosCors(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (url.pathname === "/estado" && req.method === "GET") return json({ listo: hayFlow(env) || hayPaypal(env), flow: hayFlow(env), paypal: hayPaypal(env), pruebas: { flow: esSandbox(env), paypal: /sandbox/.test(apiPaypal(env)) }, pais: (req.cf && req.cf.country) || "" }, 200, { ...cors, "Cache-Control": "no-store" });
      if (url.pathname === "/cobro" && req.method === "POST") return await crearCobro(req, env, cors);
      if (url.pathname === "/pagar" && req.method === "POST") return await pagar(req, env, cors);
      if (url.pathname === "/flow/confirmacion" && req.method === "POST") return await confirmacion(req, env);
      if (url.pathname === "/flow/retorno") return await retorno(req, env);
      if (url.pathname === "/paypal/aviso" && req.method === "POST") return await avisoPaypal(req, env);
      if (url.pathname === "/paypal/retorno") return await retornoPaypal(url, env);
      return json({ error: "Ruta no encontrada" }, 404, cors);
    } catch (e) {
      return json({ error: "No se pudo completar la operación" }, 500, cors);
    }
  },
};

// ---------- utilidades ----------
function base(env) { return !!(env.LINK_SECRET && env.SITIO_URL); }
function hayFlow(env) { return !!(base(env) && env.FLOW_API_KEY && env.FLOW_SECRET_KEY); }
function hayPaypal(env) { return !!(base(env) && env.PAYPAL_CLIENT_ID && env.PAYPAL_SECRET && env.PAYPAL_WEBHOOK_ID); }
function apiPaypal(env) { return (env.PAYPAL_API_URL || "https://api-m.sandbox.paypal.com").replace(/\/$/, ""); }
function esSandbox(env) { return /sandbox/.test(env.FLOW_API_URL || "https://sandbox.flow.cl/api"); }
function apiFlow(env) { return (env.FLOW_API_URL || "https://sandbox.flow.cl/api").replace(/\/$/, ""); }
function sitio(env) { return (env.SITIO_URL || "").replace(/\/$/, ""); }

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...(headers || {}) } });
}
function encabezadosCors(req, env) {
  const origen = req.headers.get("Origin") || "";
  const permitidos = (env.ORIGENES || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!origen || !permitidos.includes(origen)) return {};
  return { "Access-Control-Allow-Origin": origen, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" };
}
async function hmacHex(clave, texto) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const firma = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(texto));
  return [...new Uint8Array(firma)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function igual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0;
}
const b64u = {
  de: (t) => decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))),
  a: (t) => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
};
function emailValido(e) { return typeof e === "string" && e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
function textoLimpio(t, max) { return String(t || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max); }

// Firma de Flow: todos los parámetros menos "s", ordenados por nombre, concatenados nombre+valor sin separadores, HMAC-SHA256 en hex con la secretKey.
export async function firmarFlow(params, secreto) {
  const texto = Object.keys(params).filter((k) => k !== "s").sort().map((k) => k + params[k]).join("");
  return hmacHex(secreto, texto);
}
async function llamarFlow(env, servicio, params, metodo) {
  const p = { apiKey: env.FLOW_API_KEY, ...params };
  p.s = await firmarFlow(p, env.FLOW_SECRET_KEY);
  const cuerpo = new URLSearchParams(p).toString();
  const r = metodo === "GET"
    ? await fetch(apiFlow(env) + "/" + servicio + "?" + cuerpo)
    : await fetch(apiFlow(env) + "/" + servicio, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: cuerpo });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Flow " + r.status + ": " + (datos.message || ""));
  return datos;
}

// ---------- links de cobro firmados ----------
// Un link lleva: id, referencia, glosa, monto en pesos (m), monto en centavos de dólar (u), correo (opcional), vencimiento,
// quién paga (o: "cl" = solo Flow, "ext" = puede elegir, vacío = lo indica la persona) e idioma. Va firmado con LINK_SECRET, así el cliente no puede cambiar los montos.
export async function firmarLink(datos, secreto) {
  const cuerpo = b64u.a(JSON.stringify(datos));
  return cuerpo + "." + (await hmacHex(secreto, cuerpo));
}
export async function leerLink(link, secreto) {
  const [cuerpo, firma] = String(link || "").split(".");
  if (!cuerpo || !firma || !igual(firma, await hmacHex(secreto, cuerpo))) return null;
  try { return JSON.parse(b64u.de(cuerpo)); } catch (e) { return null; }
}

async function crearCobro(req, env, cors) {
  const d = await req.json().catch(() => ({}));
  if (!env.ADMIN_KEY || !igual(String(d.clave || ""), env.ADMIN_KEY)) return json({ error: "Clave de administración incorrecta" }, 401, cors);
  const vacio = (v) => v === undefined || v === null || String(v).trim() === "";
  const canal = ["cl", "ext"].includes(d.canal) ? d.canal : "";
  const monto = vacio(d.monto) ? 0 : Math.round(Number(d.monto));
  const usd = vacio(d.usd) || canal === "cl" ? 0 : Math.round(Number(d.usd) * 100); // en centavos
  if (!monto && !usd) return json({ error: "Escribe el monto en pesos, en dólares o ambos" }, 400, cors);
  if (monto && (!Number.isFinite(monto) || monto < 350 || monto > 50000000)) return json({ error: "Monto en pesos no válido" }, 400, cors);
  if (usd && (!Number.isFinite(usd) || usd < 100 || usd > 5000000)) return json({ error: "Monto en dólares no válido" }, 400, cors);
  if (!Number.isFinite(monto) || !Number.isFinite(usd)) return json({ error: "Monto no válido" }, 400, cors);
  if (monto && !hayFlow(env)) return json({ error: "Falta configurar las llaves de Flow para cobrar en pesos" }, 503, cors);
  if (usd && !hayPaypal(env)) return json({ error: "Falta configurar las llaves de PayPal para cobrar en dólares" }, 503, cors);
  const glosa = textoLimpio(d.glosa, 120), ref = textoLimpio(d.ref, 40);
  if (!glosa) return json({ error: "Falta la descripción del servicio" }, 400, cors);
  if (d.email && !emailValido(d.email)) return json({ error: "Correo no válido" }, 400, cors);
  const dias = Math.min(60, Math.max(1, Math.round(Number(d.dias) || 7)));
  const datos = { i: crypto.randomUUID().slice(0, 8), r: ref, g: glosa, m: monto, u: usd, e: d.email || "", x: Date.now() + dias * 864e5, o: canal, l: ["es", "en", "pt"].includes(d.idioma) ? d.idioma : "" };
  const link = await firmarLink(datos, env.LINK_SECRET);
  return json({ link: sitio(env) + "/pagar/?c=" + link, vence: new Date(datos.x).toISOString() }, 200, cors);
}

async function pagar(req, env, cors) {
  const d = await req.json().catch(() => ({}));
  const c = await leerLink(d.c, env.LINK_SECRET);
  if (!c) return json({ error: "El link de pago no es válido" }, 400, cors);
  if (Date.now() > c.x) return json({ error: "El link de pago venció. Pide uno nuevo a Mark Travels." }, 410, cors);
  const enDolares = d.medio === "paypal";
  if (enDolares ? !c.u : !c.m) return json({ error: enDolares ? "Este link no tiene monto en dólares. Pídelo a Mark Travels." : "Este link no tiene monto en pesos. Pídelo a Mark Travels.", codigo: "sin_monto" }, 400, cors);
  if (enDolares ? !hayPaypal(env) : !hayFlow(env)) return json({ error: "Este medio de pago todavía no está habilitado", codigo: "sin_pasarela" }, 503, cors);
  const email = c.e || d.email; // lo pide Flow; PayPal usa el correo que la persona ponga allá
  if (!enDolares && !emailValido(email)) return json({ error: "Escribe un correo válido para recibir el comprobante" }, 400, cors);
  if (env.PAGOS) {
    const previo = await env.PAGOS.get("link:" + c.i);
    if (previo === "pagado") return json({ error: "Este link ya fue pagado" }, 409, cors);
  }
  const orden = ("MT-" + (c.r ? c.r.replace(/[^A-Za-z0-9-]/g, "").slice(0, 20) + "-" : "") + c.i + "-" + Date.now().toString(36)).slice(0, 45);
  const yo = new URL(req.url).origin;
  if (enDolares) return await pagarPaypal(env, cors, { c, orden, yo, link: d.c, idioma: ["es", "en", "pt"].includes(d.idioma) ? d.idioma : c.l || "en" });
  const r = await llamarFlow(env, "payment/create", {
    commerceOrder: orden,
    subject: c.g,
    currency: "CLP",
    amount: String(c.m),
    email,
    urlConfirmation: yo + "/flow/confirmacion",
    urlReturn: yo + "/flow/retorno",
    optional: JSON.stringify({ link: c.i, ref: c.r }),
  });
  if (!r.url || !r.token) return json({ error: "Flow no devolvió el pago" }, 502, cors);
  if (env.PAGOS) await env.PAGOS.put("orden:" + orden, JSON.stringify({ link: c.i, estado: "pendiente", pasarela: "flow", moneda: "CLP", monto: c.m, creada: Date.now() }), { expirationTtl: 60 * 60 * 24 * 120 });
  return json({ url: r.url + "?token=" + encodeURIComponent(r.token) }, 200, cors);
}

async function tokenDe(req) {
  if (req.method === "GET") return new URL(req.url).searchParams.get("token") || "";
  const f = await req.formData().catch(() => null);
  return (f && f.get("token")) || "";
}
async function estadoDe(env, token) {
  const s = await llamarFlow(env, "payment/getStatus", { token }, "GET");
  let op = {}; try { op = typeof s.optional === "string" ? JSON.parse(s.optional) : (s.optional || {}); } catch (e) {}
  return { estado: ESTADOS[s.status] || "pendiente", orden: s.commerceOrder || "", monto: s.amount, moneda: "CLP", pasarela: "flow", link: op.link || "" };
}
async function guardar(env, e) {
  if (!env.PAGOS) return;
  if (e.orden) await env.PAGOS.put("orden:" + e.orden, JSON.stringify({ link: e.link, estado: e.estado, pasarela: e.pasarela, moneda: e.moneda, monto: e.monto, actualizada: Date.now() }), { expirationTtl: 60 * 60 * 24 * 120 });
  if (e.link && e.estado === "pagado") await env.PAGOS.put("link:" + e.link, "pagado", { expirationTtl: 60 * 60 * 24 * 400 });
}

// Flow llama aquí con el token; se consulta el estado real (no se confía en lo que llega) y se responde 200.
async function confirmacion(req, env) {
  const token = await tokenDe(req);
  if (!token || !hayFlow(env)) return new Response("ok", { status: 200 });
  const e = await estadoDe(env, token);
  await guardar(env, e);
  return new Response("ok", { status: 200 });
}

// Flow devuelve al cliente aquí (con el token). Se consulta el estado y se lo manda a la página /pago/ del sitio.
async function retorno(req, env) {
  const token = await tokenDe(req);
  let e = { estado: "pendiente", orden: "" };
  if (token && hayFlow(env)) { try { e = await estadoDe(env, token); await guardar(env, e); } catch (x) {} }
  const destino = sitio(env) + "/pago/?estado=" + encodeURIComponent(e.estado) + (e.orden ? "&orden=" + encodeURIComponent(e.orden) : "");
  return Response.redirect(destino, 303);
}

// ---------- PayPal (extranjeros, en dólares) ----------
// La persona aprueba en PayPal y el cobro se hace después, desde aquí (capture). Antes de cobrar se revisa que el link no esté pagado,
// así nadie paga dos veces aunque haya abierto las dos pasarelas. Si cierra la pestaña después de aprobar, cobra el aviso (webhook).
async function llamarPaypal(env, ruta, cuerpo, idem) {
  const t = await fetch(apiPaypal(env) + "/v1/oauth2/token", { method: "POST", headers: { Authorization: "Basic " + btoa(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_SECRET), "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials" });
  const llave = (await t.json().catch(() => ({}))).access_token;
  if (!t.ok || !llave) throw new Error("PayPal " + t.status + ": llaves rechazadas");
  const op = { headers: { Authorization: "Bearer " + llave, "Content-Type": "application/json" } };
  if (cuerpo !== undefined) { op.method = "POST"; op.body = cuerpo; }
  if (idem) op.headers["PayPal-Request-Id"] = idem;
  const r = await fetch(apiPaypal(env) + ruta, op), datos = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error("PayPal " + r.status); e.motivos = (datos.details || []).map((x) => x.issue); throw e; }
  return datos;
}
async function pagarPaypal(env, cors, { c, orden, yo, link, idioma }) {
  let r;
  try {
    r = await llamarPaypal(env, "/v2/checkout/orders", JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        description: c.g,
        custom_id: c.i + "|" + orden,
        invoice_id: "MT-" + c.i, // PayPal rechaza un segundo cobro con el mismo número: protege aunque no esté activado el KV
        amount: { currency_code: "USD", value: (c.u / 100).toFixed(2) },
      }],
      payment_source: { paypal: { experience_context: {
        brand_name: "Mark Travels", locale: { es: "es-ES", en: "en-US", pt: "pt-BR" }[idioma], user_action: "PAY_NOW", shipping_preference: "NO_SHIPPING",
        landing_page: "GUEST_CHECKOUT", payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
        return_url: yo + "/paypal/retorno?l=" + idioma, cancel_url: sitio(env) + "/pagar/?c=" + link + "&l=" + idioma,
      } } },
    }), orden);
  } catch (e) {
    if ((e.motivos || []).includes("DUPLICATE_INVOICE_ID")) return json({ error: "Este link ya fue pagado" }, 409, cors);
    throw e;
  }
  const ir = (r.links || []).find((x) => x.rel === "payer-action" || x.rel === "approve");
  if (!ir) return json({ error: "PayPal no devolvió el pago" }, 502, cors);
  if (env.PAGOS) await env.PAGOS.put("orden:" + orden, JSON.stringify({ link: c.i, estado: "pendiente", pasarela: "paypal", moneda: "USD", monto: c.u / 100, creada: Date.now() }), { expirationTtl: 60 * 60 * 24 * 120 });
  return json({ url: ir.href }, 200, cors);
}
function leerPaypal(x) {
  const u = (x.purchase_units || [])[0] || {}, cobro = ((u.payments && u.payments.captures) || [])[0] || {};
  const [link, orden] = /^[0-9a-f]{8}\|MT-/.test(u.custom_id || "") ? u.custom_id.split("|") : ["", ""]; // vacío = no es un cobro de este puente
  const monto = cobro.amount || u.amount || {};
  const estado = { COMPLETED: "pagado", DECLINED: "rechazado", FAILED: "rechazado" }[cobro.status] || (x.status === "VOIDED" ? "anulado" : "pendiente");
  return { estado, orden, link, monto: Number(monto.value) || 0, moneda: monto.currency_code || "USD", pasarela: "paypal" };
}
// Consulta la orden y, si la persona ya la aprobó, la cobra. Se puede llamar varias veces: PayPal no cobra dos veces la misma orden.
async function cobrarPaypal(env, id) {
  const ruta = "/v2/checkout/orders/" + id, x = await llamarPaypal(env, ruta);
  let e = leerPaypal(x);
  if (!e.link) return null;
  if (x.status === "APPROVED") {
    if (env.PAGOS && (await env.PAGOS.get("link:" + e.link)) === "pagado") e.estado = "anulado"; // ya lo pagó por otro medio: no se cobra
    else {
      try { await llamarPaypal(env, ruta + "/capture", "{}", "cobro-" + id); e = leerPaypal(await llamarPaypal(env, ruta)); }
      catch (err) {
        const m = err.motivos || [];
        if (m.includes("ORDER_ALREADY_CAPTURED")) e = leerPaypal(await llamarPaypal(env, ruta));
        else if (m.includes("DUPLICATE_INVOICE_ID")) e.estado = "anulado";
        else if (m.includes("INSTRUMENT_DECLINED") || m.includes("TRANSACTION_REFUSED")) e.estado = "rechazado";
        else throw err;
      }
    }
  }
  await guardar(env, e);
  return e;
}
const ID_PAYPAL = /^[A-Z0-9]{10,30}$/;
async function avisoPaypal(req, env) {
  if (!hayPaypal(env)) return new Response("apagado", { status: 503 });
  const cuerpo = await req.text(), h = (n) => req.headers.get("paypal-" + n) || "";
  let ev; try { ev = JSON.parse(cuerpo); } catch (e) { return new Response("no válido", { status: 400 }); }
  // La firma la revisa PayPal. El aviso se le devuelve tal como llegó, sin volver a armarlo, porque si cambia un espacio la firma no calza.
  const datos = JSON.stringify({ transmission_id: h("transmission-id"), transmission_time: h("transmission-time"), cert_url: h("cert-url"), auth_algo: h("auth-algo"), transmission_sig: h("transmission-sig"), webhook_id: env.PAYPAL_WEBHOOK_ID });
  const v = await llamarPaypal(env, "/v1/notifications/verify-webhook-signature", datos.slice(0, -1) + ',"webhook_event":' + cuerpo + "}");
  if (v.verification_status !== "SUCCESS") return new Response("firma no válida", { status: 400 });
  const x = ev.resource || {}, rel = (x.supplementary_data && x.supplementary_data.related_ids) || {};
  const id = ev.event_type === "CHECKOUT.ORDER.APPROVED" ? x.id : /^PAYMENT\.CAPTURE\.(COMPLETED|DENIED|PENDING)$/.test(ev.event_type || "") ? rel.order_id : "";
  if (ID_PAYPAL.test(id || "")) await cobrarPaypal(env, id);
  return new Response("ok", { status: 200 });
}
async function retornoPaypal(url, env) {
  const id = url.searchParams.get("token") || "", l = ["es", "en", "pt"].includes(url.searchParams.get("l")) ? url.searchParams.get("l") : "en";
  let e = null;
  if (ID_PAYPAL.test(id) && hayPaypal(env)) { try { e = await cobrarPaypal(env, id); } catch (x) {} }
  e = e || { estado: "pendiente", orden: "" };
  return Response.redirect(sitio(env) + "/pago/?estado=" + encodeURIComponent(e.estado) + "&p=paypal&l=" + l + (e.orden ? "&orden=" + encodeURIComponent(e.orden) : ""), 303);
}
