// Mark Travels: puente entre el sitio (estático, GitHub Pages) y las pasarelas: Flow para chilenos (pesos) y Stripe para extranjeros (dólares).
// Corre como Cloudflare Worker. Las llaves viven solo aquí, como secretos, nunca en el sitio.
// Cada pasarela se enciende sola cuando están sus llaves: puede funcionar Flow sin Stripe, o al revés.
//
// Rutas:
//   POST /cobro              Crea un link de pago firmado para una cotización. Lo usa Marco desde /pagar/crear/ con la clave de administración.
//   POST /pagar              El cliente abre el link, confirma y aquí se crea el pago en Flow (canal "cl") o en Stripe (canal "ext"). Devuelve la URL de pago.
//   POST /flow/confirmacion  Flow avisa servidor a servidor que el pago cambió de estado (urlConfirmation).
//   POST /flow/retorno       Flow devuelve al cliente después de pagar (urlReturn). Se consulta el estado y se lo manda a /pago/ del sitio.
//   POST /stripe/aviso       Stripe avisa servidor a servidor (webhook, eventos "snapshot"). Se revisa la firma.
//   GET  /stripe/retorno     Stripe devuelve al cliente después de pagar.
//   GET  /estado             Qué pasarelas están listas y desde qué país se conecta la persona (solo para sugerir el canal; no se guarda).
//
// Variables (wrangler.toml): FLOW_API_URL, SITIO_URL, ORIGENES
// Secretos (wrangler secret put): LINK_SECRET, ADMIN_KEY; de Flow: FLOW_API_KEY, FLOW_SECRET_KEY; de Stripe: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
// Opcional: KV "PAGOS" para que cada link se pueda pagar una sola vez y para guardar el estado de cada orden.

const ESTADOS = { 1: "pendiente", 2: "pagado", 3: "rechazado", 4: "anulado" };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = encabezadosCors(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (url.pathname === "/estado" && req.method === "GET") return json({ listo: hayFlow(env) || hayStripe(env), flow: hayFlow(env), stripe: hayStripe(env), pruebas: { flow: esSandbox(env), stripe: !/_live_/.test(env.STRIPE_SECRET_KEY || "") }, pais: (req.cf && req.cf.country) || "" }, 200, { ...cors, "Cache-Control": "no-store" });
      if (url.pathname === "/cobro" && req.method === "POST") return await crearCobro(req, env, cors);
      if (url.pathname === "/pagar" && req.method === "POST") return await pagar(req, env, cors);
      if (url.pathname === "/flow/confirmacion" && req.method === "POST") return await confirmacion(req, env);
      if (url.pathname === "/flow/retorno") return await retorno(req, env);
      if (url.pathname === "/stripe/aviso" && req.method === "POST") return await avisoStripe(req, env);
      if (url.pathname === "/stripe/retorno") return await retornoStripe(url, env);
      return json({ error: "Ruta no encontrada" }, 404, cors);
    } catch (e) {
      return json({ error: "No se pudo completar la operación" }, 500, cors);
    }
  },
};

// ---------- utilidades ----------
function base(env) { return !!(env.LINK_SECRET && env.SITIO_URL); }
function hayFlow(env) { return !!(base(env) && env.FLOW_API_KEY && env.FLOW_SECRET_KEY); }
function hayStripe(env) { return !!(base(env) && env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET); }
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
// canal (o: "cl", "ext" o vacío = lo indica la persona) e idioma. Va firmado con LINK_SECRET, así el cliente no puede cambiar los montos.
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
  const monto = vacio(d.monto) || canal === "ext" ? 0 : Math.round(Number(d.monto));
  const usd = vacio(d.usd) || canal === "cl" ? 0 : Math.round(Number(d.usd) * 100); // en centavos
  if (!monto && !usd) return json({ error: "Escribe el monto en pesos, en dólares o ambos" }, 400, cors);
  if (monto && (!Number.isFinite(monto) || monto < 350 || monto > 50000000)) return json({ error: "Monto en pesos no válido" }, 400, cors);
  if (usd && (!Number.isFinite(usd) || usd < 100 || usd > 5000000)) return json({ error: "Monto en dólares no válido" }, 400, cors);
  if (!Number.isFinite(monto) || !Number.isFinite(usd)) return json({ error: "Monto no válido" }, 400, cors);
  if (monto && !hayFlow(env)) return json({ error: "Falta configurar las llaves de Flow para cobrar en pesos" }, 503, cors);
  if (usd && !hayStripe(env)) return json({ error: "Falta configurar las llaves de Stripe para cobrar en dólares" }, 503, cors);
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
  const canal = c.o || (d.canal === "ext" ? "ext" : "cl"), enDolares = canal === "ext";
  if (enDolares ? !c.u : !c.m) return json({ error: enDolares ? "Este link no tiene monto en dólares. Pídelo a Mark Travels." : "Este link no tiene monto en pesos. Pídelo a Mark Travels.", codigo: "sin_monto" }, 400, cors);
  if (enDolares ? !hayStripe(env) : !hayFlow(env)) return json({ error: "Este medio de pago todavía no está habilitado", codigo: "sin_pasarela" }, 503, cors);
  const email = c.e || d.email;
  if (!emailValido(email)) return json({ error: "Escribe un correo válido para recibir el comprobante" }, 400, cors);
  if (env.PAGOS) {
    const previo = await env.PAGOS.get("link:" + c.i);
    if (previo === "pagado") return json({ error: "Este link ya fue pagado" }, 409, cors);
  }
  const orden = ("MT-" + (c.r ? c.r.replace(/[^A-Za-z0-9-]/g, "").slice(0, 20) + "-" : "") + c.i + "-" + Date.now().toString(36)).slice(0, 45);
  const yo = new URL(req.url).origin;
  await cerrarStripe(env, c.i); // si había un pago de Stripe abierto para este link, se cierra: así no se paga dos veces
  if (enDolares) return await pagarStripe(env, cors, { c, email, orden, yo, link: d.c, idioma: ["es", "en", "pt"].includes(d.idioma) ? d.idioma : c.l || "en" });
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
  if (e.link && e.estado === "pagado" && e.pasarela === "flow") await cerrarStripe(env, e.link);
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

// ---------- Stripe (extranjeros, en dólares) ----------
async function llamarStripe(env, ruta, params, idem) {
  const op = { headers: { Authorization: "Bearer " + env.STRIPE_SECRET_KEY } };
  if (params) {
    op.method = "POST"; op.headers["Content-Type"] = "application/x-www-form-urlencoded"; op.body = new URLSearchParams(params).toString();
    if (idem) op.headers["Idempotency-Key"] = idem;
  }
  const r = await fetch("https://api.stripe.com/v1/" + ruta, op), datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Stripe " + r.status + ": " + ((datos.error && datos.error.message) || ""));
  return datos;
}
async function pagarStripe(env, cors, { c, email, orden, yo, link, idioma }) {
  const r = await llamarStripe(env, "checkout/sessions", {
    mode: "payment",
    locale: { es: "es-419", en: "en", pt: "pt-BR" }[idioma],
    customer_email: email,
    client_reference_id: orden,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(c.u),
    "line_items[0][price_data][product_data][name]": c.g,
    "metadata[link]": c.i,
    "metadata[ref]": c.r || "",
    "payment_intent_data[receipt_email]": email, // Stripe envía el comprobante
    "payment_intent_data[description]": "Mark Travels: " + c.g,
    success_url: yo + "/stripe/retorno?l=" + idioma + "&s={CHECKOUT_SESSION_ID}",
    cancel_url: sitio(env) + "/pagar/?c=" + link + "&l=" + idioma,
  }, orden);
  if (!r.url || !r.id) return json({ error: "Stripe no devolvió el pago" }, 502, cors);
  if (env.PAGOS) {
    await env.PAGOS.put("orden:" + orden, JSON.stringify({ link: c.i, estado: "pendiente", pasarela: "stripe", moneda: "USD", monto: c.u / 100, creada: Date.now() }), { expirationTtl: 60 * 60 * 24 * 120 });
    await env.PAGOS.put("sesion:" + c.i, r.id, { expirationTtl: 60 * 60 * 25 }); // Stripe cierra sola la sesión a las 24 horas
  }
  return json({ url: r.url }, 200, cors);
}
async function cerrarStripe(env, link) {
  if (!env.PAGOS || !hayStripe(env)) return;
  const id = await env.PAGOS.get("sesion:" + link);
  if (id) await llamarStripe(env, "checkout/sessions/" + id + "/expire", {}).catch(() => {}); // si ya estaba pagada o vencida, Stripe lo rechaza y no pasa nada
}
async function estadoStripe(env, id) {
  const x = await llamarStripe(env, "checkout/sessions/" + id);
  const estado = x.payment_status === "paid" ? "pagado" : x.status === "expired" ? "anulado" : "pendiente";
  return { estado, orden: x.client_reference_id || "", monto: (x.amount_total || 0) / 100, moneda: String(x.currency || "usd").toUpperCase(), pasarela: "stripe", link: (x.metadata && x.metadata.link) || "" };
}
// Firma de Stripe: HMAC-SHA256 de "<t>.<cuerpo tal como llegó>" con el secreto del webhook; se acepta si algún v1 coincide y tiene menos de 5 minutos.
export async function firmaStripeOk(cabecera, cuerpo, secreto, ahora) {
  const partes = String(cabecera || "").split(",").map((p) => { const i = p.indexOf("="); return [p.slice(0, i).trim(), p.slice(i + 1).trim()]; });
  const t = (partes.find((p) => p[0] === "t") || [])[1];
  if (!t || Math.abs((ahora || Date.now()) / 1000 - Number(t)) > 300 || !Number.isFinite(Number(t))) return false;
  const esperada = await hmacHex(secreto, t + "." + cuerpo);
  return partes.some((p) => p[0] === "v1" && igual(p[1], esperada));
}
async function avisoStripe(req, env) {
  if (!hayStripe(env)) return new Response("apagado", { status: 503 });
  const cuerpo = await req.text();
  if (!(await firmaStripeOk(req.headers.get("Stripe-Signature"), cuerpo, env.STRIPE_WEBHOOK_SECRET))) return new Response("firma no válida", { status: 400 });
  const ev = JSON.parse(cuerpo), id = ev.data && ev.data.object && ev.data.object.id;
  if (/^checkout\.session\./.test(ev.type || "") && /^cs_\w+$/.test(id || "")) {
    const e = await estadoStripe(env, id); // el estado se pregunta a Stripe: los avisos pueden llegar repetidos o en desorden
    if (ev.type === "checkout.session.async_payment_failed" && e.estado !== "pagado") e.estado = "rechazado";
    if (e.link) await guardar(env, e); // otros cobros de la misma cuenta de Stripe no son de este puente
  }
  return new Response("ok", { status: 200 });
}
async function retornoStripe(url, env) {
  const id = url.searchParams.get("s") || "", l = ["es", "en", "pt"].includes(url.searchParams.get("l")) ? url.searchParams.get("l") : "en";
  let e = { estado: "pendiente", orden: "" };
  if (/^cs_\w+$/.test(id) && hayStripe(env)) { try { e = await estadoStripe(env, id); if (e.link) await guardar(env, e); } catch (x) {} }
  return Response.redirect(sitio(env) + "/pago/?estado=" + encodeURIComponent(e.estado) + "&p=stripe&l=" + l + (e.orden ? "&orden=" + encodeURIComponent(e.orden) : ""), 303);
}
