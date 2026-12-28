// Prueba local del puente, con Flow y Stripe simulados. Uso: node test.mjs  (Node 20 o más nuevo)
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import worker, { firmarFlow, firmarLink, leerLink } from "./src/index.js";

const env = {
  FLOW_API_URL: "https://sandbox.flow.cl/api", SITIO_URL: "https://ejemplo.github.io/marktravels2", ORIGENES: "https://ejemplo.github.io",
  FLOW_API_KEY: "APIKEY-PRUEBA", FLOW_SECRET_KEY: "secreto-flow", LINK_SECRET: "secreto-links", ADMIN_KEY: "clave-marco",
  STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x",
};
const kv = new Map();
env.PAGOS = { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } };

// Flow simulado: revisa la firma y responde como la API.
const llamadas = [], stripe = []; let sesion;
globalThis.fetch = async (u, op = {}) => {
  const url = new URL(u);
  if (url.host === "api.stripe.com") {
    assert.equal(op.headers.Authorization, "Bearer sk_test_x");
    const b = Object.fromEntries(new URLSearchParams(op.body || "")); stripe.push({ ruta: url.pathname, b });
    if (url.pathname.endsWith("/expire")) return new Response("{}", { status: 200 });
    if (op.method === "POST") { sesion = { id: "cs_test_" + stripe.length, status: "open", payment_status: "unpaid", client_reference_id: b.client_reference_id, amount_total: +b["line_items[0][price_data][unit_amount]"], currency: "usd", metadata: { link: b["metadata[link]"] } }; return new Response(JSON.stringify({ id: sesion.id, url: "https://checkout.stripe.com/c/" + sesion.id }), { status: 200 }); }
    return new Response(JSON.stringify(sesion), { status: 200 });
  }
  const p = Object.fromEntries(op.body ? new URLSearchParams(op.body) : url.searchParams);
  llamadas.push({ ruta: url.pathname, p });
  assert.equal(p.s, await firmarFlow(p, env.FLOW_SECRET_KEY), "firma correcta");
  if (url.pathname.endsWith("/payment/create")) return new Response(JSON.stringify({ url: "https://sandbox.flow.cl/app/web/pay.php", token: "TOK123", flowOrder: 99 }), { status: 200 });
  if (url.pathname.endsWith("/payment/getStatus")) return new Response(JSON.stringify({ status: 2, commerceOrder: llamadas[0].p.commerceOrder, amount: 85000, optional: llamadas[0].p.optional }), { status: 200 });
  return new Response("{}", { status: 404 });
};
const pedir = (ruta, metodo, cuerpo, form) => worker.fetch(new Request("https://pagos.ejemplo.workers.dev" + ruta, {
  method: metodo, headers: form ? { "Content-Type": "application/x-www-form-urlencoded" } : { "Content-Type": "application/json", Origin: "https://ejemplo.github.io" },
  body: cuerpo == null ? undefined : (form ? new URLSearchParams(cuerpo).toString() : JSON.stringify(cuerpo)),
}), env);

// 1. estado
assert.deepEqual(await (await pedir("/estado", "GET")).json(), { listo: true, flow: true, stripe: true, pruebas: { flow: true, stripe: true }, pais: "" });
// 2. clave incorrecta
assert.equal((await pedir("/cobro", "POST", { clave: "x", monto: 1000, glosa: "a" })).status, 401);
// 3. crear link
const r1 = await (await pedir("/cobro", "POST", { clave: "clave-marco", monto: 85000, glosa: "Traslado aeropuerto 12 pasajeros", ref: "COT-104", dias: 5 })).json();
assert.ok(r1.link.startsWith(env.SITIO_URL + "/pagar/?c="));
const c = new URL(r1.link).searchParams.get("c");
// 4. link adulterado (otro monto) es rechazado
const datos = await leerLink(c, env.LINK_SECRET); datos.m = 1000;
const falso = (await firmarLink(datos, "otra-clave"));
assert.equal((await pedir("/pagar", "POST", { c: falso, email: "a@b.cl" })).status, 400);
// 5. sin correo
assert.equal((await pedir("/pagar", "POST", { c })).status, 400);
// 6. pagar
const r2 = await (await pedir("/pagar", "POST", { c, email: "cliente@correo.cl" })).json();
assert.equal(r2.url, "https://sandbox.flow.cl/app/web/pay.php?token=TOK123");
const crear = llamadas[0].p;
assert.equal(crear.amount, "85000"); assert.equal(crear.currency, "CLP"); assert.equal(crear.email, "cliente@correo.cl");
assert.equal(crear.urlReturn, "https://pagos.ejemplo.workers.dev/flow/retorno");
// 7. confirmación de Flow (POST token) y retorno del cliente
assert.equal((await pedir("/flow/confirmacion", "POST", { token: "TOK123" }, true)).status, 200);
const r3 = await pedir("/flow/retorno", "POST", { token: "TOK123" }, true);
assert.equal(r3.status, 303);
assert.match(r3.headers.get("Location"), /\/pago\/\?estado=pagado&orden=MT-COT-104-/);
// 8. el mismo link ya no se puede volver a pagar
assert.equal((await pedir("/pagar", "POST", { c, email: "cliente@correo.cl" })).status, 409);
// 9. extranjero: link con los dos montos, paga en dólares por Stripe
const cobrar = async (x) => (await pedir("/cobro", "POST", { clave: "clave-marco", glosa: "Viaje a Mendoza", ...x })).json();
const codigo = (x) => new URL(x.link).searchParams.get("c");
assert.match((await cobrar({})).error, /monto/);
const c2 = codigo(await cobrar({ monto: 100000, usd: 110.5, idioma: "pt" })), d2 = await leerLink(c2, env.LINK_SECRET);
assert.deepEqual([d2.m, d2.u, d2.o, d2.l], [100000, 11050, "", "pt"]);
const r4 = await (await pedir("/pagar", "POST", { c: c2, email: "ana@mail.com", canal: "ext", idioma: "en" })).json();
assert.match(r4.url, /^https:\/\/checkout\.stripe\.com/);
const ses = stripe.at(-1).b;
assert.equal(ses["line_items[0][price_data][unit_amount]"], "11050"); assert.equal(ses["line_items[0][price_data][currency]"], "usd"); assert.equal(ses.locale, "en");
assert.match(ses.success_url, /\/stripe\/retorno\?l=en&s=\{CHECKOUT_SESSION_ID\}$/);
// 10. si cambia de idea y elige Flow, el pago de Stripe abierto se cierra
await pedir("/pagar", "POST", { c: c2, email: "ana@mail.com", canal: "cl" });
assert.ok(stripe.some((x) => x.ruta.endsWith(sesion.id + "/expire")));
// 11. aviso de Stripe: con firma falsa o vieja se rechaza; con firma buena marca el pago
await pedir("/pagar", "POST", { c: c2, email: "ana@mail.com", canal: "ext" });
sesion.status = "complete"; sesion.payment_status = "paid";
const aviso = (t, secreto) => { const b = JSON.stringify({ type: "checkout.session.completed", data: { object: { id: sesion.id } } });
  return worker.fetch(new Request("https://pagos.ejemplo.workers.dev/stripe/aviso", { method: "POST", body: b, headers: { "Stripe-Signature": `t=${t},v0=abc,v1=${createHmac("sha256", secreto).update(t + "." + b).digest("hex")},secret=x` } }), env); };
const ya = Math.floor(Date.now() / 1000);
assert.equal((await aviso(ya, "otro")).status, 400); assert.equal((await aviso(ya - 900, "whsec_x")).status, 400);
assert.equal(kv.get("link:" + d2.i), undefined);
assert.equal((await aviso(ya, "whsec_x")).status, 200); assert.equal(kv.get("link:" + d2.i), "pagado");
assert.equal((await pedir("/pagar", "POST", { c: c2, email: "ana@mail.com", canal: "cl" })).status, 409);
const r5 = await worker.fetch(new Request("https://pagos.ejemplo.workers.dev/stripe/retorno?l=en&s=" + sesion.id), env);
assert.match(r5.headers.get("Location"), /\/pago\/\?estado=pagado&p=stripe&l=en&orden=MT-/);
// 12. un link solo para extranjeros no se puede pagar en pesos, y uno solo en pesos no se paga en dólares
const c3 = codigo(await cobrar({ monto: 5000, usd: 200, canal: "ext" })), antes = stripe.length;
await pedir("/pagar", "POST", { c: c3, email: "ana@mail.com", canal: "cl" }); assert.ok(stripe.length > antes);
const c4 = codigo(await cobrar({ monto: 5000 }));
assert.equal((await (await pedir("/pagar", "POST", { c: c4, email: "ana@mail.com", canal: "ext" })).json()).codigo, "sin_monto");
// 13. cada pasarela se enciende por separado; sin llaves, el puente queda apagado
const soloFlow = { ...env, STRIPE_SECRET_KEY: "" }, est = async (e) => { const x = await (await worker.fetch(new Request("https://x/estado"), e)).json(); return [x.listo, x.flow, x.stripe]; };
assert.deepEqual(await est(soloFlow), [true, true, false]);
assert.deepEqual(await est({ ...soloFlow, FLOW_API_KEY: "" }), [false, false, false]);
console.log("Todas las pruebas pasaron");
