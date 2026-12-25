// Mark Travels: puente entre el sitio (estático, GitHub Pages) y la pasarela Flow (flow.cl).
// Corre como Cloudflare Worker. Las llaves de Flow viven solo aquí, como secretos, nunca en el sitio.
//
// Rutas:
//   POST /cobro              Crea un link de pago firmado para una cotización. Lo usa Marco desde /pagar/crear/ con la clave de administración.
//   POST /pagar              El cliente abre el link, confirma y aquí se crea el pago en Flow. Devuelve la URL de Flow a la que hay que ir.
//   POST /flow/confirmacion  Flow avisa servidor a servidor que el pago cambió de estado (urlConfirmation).
//   POST /flow/retorno       Flow devuelve al cliente después de pagar (urlReturn). Se consulta el estado y se lo manda a /pago/ del sitio.
//   GET  /estado             Responde si el puente está configurado (lo usa el sitio para mostrar u ocultar los botones de pago).
//
// Variables (wrangler.toml): FLOW_API_URL, SITIO_URL, ORIGENES
// Secretos (wrangler secret put): FLOW_API_KEY, FLOW_SECRET_KEY, LINK_SECRET, ADMIN_KEY
// Opcional: KV "PAGOS" para que cada link se pueda pagar una sola vez y para guardar el estado de cada orden.

const ESTADOS = { 1: "pendiente", 2: "pagado", 3: "rechazado", 4: "anulado" };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = encabezadosCors(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (url.pathname === "/estado" && req.method === "GET") return json({ listo: listo(env), sandbox: esSandbox(env) }, 200, cors);
      if (url.pathname === "/cobro" && req.method === "POST") return await crearCobro(req, env, cors);
      if (url.pathname === "/pagar" && req.method === "POST") return await pagar(req, env, cors);
      if (url.pathname === "/flow/confirmacion" && req.method === "POST") return await confirmacion(req, env);
      if (url.pathname === "/flow/retorno") return await retorno(req, env);
      return json({ error: "Ruta no encontrada" }, 404, cors);
    } catch (e) {
      return json({ error: "No se pudo completar la operación" }, 500, cors);
    }
  },
};

// ---------- utilidades ----------
function listo(env) { return !!(env.FLOW_API_KEY && env.FLOW_SECRET_KEY && env.LINK_SECRET && env.SITIO_URL); }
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
// Un link lleva: id, referencia de la cotización, glosa, monto en CLP, correo (opcional) y vencimiento. Va firmado con LINK_SECRET,
// así el cliente no puede cambiar el monto.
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
  if (!listo(env)) return json({ error: "Falta configurar las llaves de Flow" }, 503, cors);
  const monto = Math.round(Number(d.monto));
  if (!Number.isFinite(monto) || monto < 350 || monto > 50000000) return json({ error: "Monto no válido" }, 400, cors);
  const glosa = textoLimpio(d.glosa, 120), ref = textoLimpio(d.ref, 40);
  if (!glosa) return json({ error: "Falta la descripción del servicio" }, 400, cors);
  if (d.email && !emailValido(d.email)) return json({ error: "Correo no válido" }, 400, cors);
  const dias = Math.min(60, Math.max(1, Math.round(Number(d.dias) || 7)));
  const datos = { i: crypto.randomUUID().slice(0, 8), r: ref, g: glosa, m: monto, e: d.email || "", x: Date.now() + dias * 864e5 };
  const link = await firmarLink(datos, env.LINK_SECRET);
  return json({ link: sitio(env) + "/pagar/?c=" + link, vence: new Date(datos.x).toISOString() }, 200, cors);
}

async function pagar(req, env, cors) {
  if (!listo(env)) return json({ error: "Los pagos en línea todavía no están habilitados" }, 503, cors);
  const d = await req.json().catch(() => ({}));
  const c = await leerLink(d.c, env.LINK_SECRET);
  if (!c) return json({ error: "El link de pago no es válido" }, 400, cors);
  if (Date.now() > c.x) return json({ error: "El link de pago venció. Pide uno nuevo a Mark Travels." }, 410, cors);
  const email = c.e || d.email;
  if (!emailValido(email)) return json({ error: "Escribe un correo válido para recibir el comprobante" }, 400, cors);
  if (env.PAGOS) {
    const previo = await env.PAGOS.get("link:" + c.i);
    if (previo === "pagado") return json({ error: "Este link ya fue pagado" }, 409, cors);
  }
  const orden = ("MT-" + (c.r ? c.r.replace(/[^A-Za-z0-9-]/g, "").slice(0, 20) + "-" : "") + c.i + "-" + Date.now().toString(36)).slice(0, 45);
  const base = new URL(req.url).origin;
  const r = await llamarFlow(env, "payment/create", {
    commerceOrder: orden,
    subject: c.g,
    currency: "CLP",
    amount: String(c.m),
    email,
    urlConfirmation: base + "/flow/confirmacion",
    urlReturn: base + "/flow/retorno",
    optional: JSON.stringify({ link: c.i, ref: c.r }),
  });
  if (!r.url || !r.token) return json({ error: "Flow no devolvió el pago" }, 502, cors);
  if (env.PAGOS) await env.PAGOS.put("orden:" + orden, JSON.stringify({ link: c.i, estado: "pendiente", monto: c.m, creada: Date.now() }), { expirationTtl: 60 * 60 * 24 * 120 });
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
  return { estado: ESTADOS[s.status] || "pendiente", orden: s.commerceOrder || "", monto: s.amount, link: op.link || "" };
}
async function guardar(env, e) {
  if (!env.PAGOS) return;
  if (e.orden) await env.PAGOS.put("orden:" + e.orden, JSON.stringify({ link: e.link, estado: e.estado, monto: e.monto, actualizada: Date.now() }), { expirationTtl: 60 * 60 * 24 * 120 });
  if (e.link && e.estado === "pagado") await env.PAGOS.put("link:" + e.link, "pagado", { expirationTtl: 60 * 60 * 24 * 400 });
}

// Flow llama aquí con el token; se consulta el estado real (no se confía en lo que llega) y se responde 200.
async function confirmacion(req, env) {
  const token = await tokenDe(req);
  if (!token || !listo(env)) return new Response("ok", { status: 200 });
  const e = await estadoDe(env, token);
  await guardar(env, e);
  return new Response("ok", { status: 200 });
}

// Flow devuelve al cliente aquí (con el token). Se consulta el estado y se lo manda a la página /pago/ del sitio.
async function retorno(req, env) {
  const token = await tokenDe(req);
  let e = { estado: "pendiente", orden: "" };
  if (token && listo(env)) { try { e = await estadoDe(env, token); await guardar(env, e); } catch (x) {} }
  const destino = sitio(env) + "/pago/?estado=" + encodeURIComponent(e.estado) + (e.orden ? "&orden=" + encodeURIComponent(e.orden) : "");
  return Response.redirect(destino, 303);
}
