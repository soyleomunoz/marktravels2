// Prueba local del puente, con Flow y PayPal simulados. Uso: node test.mjs  (Node 20 o más nuevo)
import assert from "node:assert/strict";
import worker, { firmarFlow, firmarLink, leerLink } from "./src/index.js";

const env = {
  FLOW_API_URL: "https://sandbox.flow.cl/api", SITIO_URL: "https://ejemplo.github.io/marktravels2", ORIGENES: "https://ejemplo.github.io",
  FLOW_API_KEY: "APIKEY-PRUEBA", FLOW_SECRET_KEY: "secreto-flow", LINK_SECRET: "secreto-links", ADMIN_KEY: "clave-marco",
  PAYPAL_CLIENT_ID: "id-pp", PAYPAL_SECRET: "sec-pp", PAYPAL_WEBHOOK_ID: "WH-1",
};
const kv = new Map();
env.PAGOS = { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } };

// Flow simulado: revisa la firma y responde como la API.
const llamadas = [], paypal = []; let pp, falla = "", firma = "SUCCESS", crudo = "";
globalThis.fetch = async (u, op = {}) => {
  const url = new URL(u);
  if (url.host === "api-m.sandbox.paypal.com") {
    const ok = (x, s = 200) => new Response(JSON.stringify(x), { status: s }), mal = (m) => ok({ details: [{ issue: m }] }, 422);
    if (url.pathname === "/v1/oauth2/token") { assert.equal(op.headers.Authorization, "Basic " + btoa("id-pp:sec-pp")); return ok({ access_token: "LLAVE" }); }
    assert.equal(op.headers.Authorization, "Bearer LLAVE"); paypal.push({ ruta: url.pathname });
    if (url.pathname.endsWith("/verify-webhook-signature")) { assert.ok(op.body.includes(crudo)); assert.equal(JSON.parse(op.body).webhook_id, "WH-1"); return ok({ verification_status: firma }); }
    if (url.pathname === "/v2/checkout/orders") { pp = { ...JSON.parse(op.body), id: "ORDENPAYPAL" + paypal.length, status: "PAYER_ACTION_REQUIRED" }; return ok({ id: pp.id, links: [{ rel: "self", href: "x" }, { rel: "payer-action", href: "https://www.sandbox.paypal.com/checkoutnow?token=" + pp.id }] }); }
    if (url.pathname.endsWith("/capture")) { if (falla) return mal(falla); pp.status = "COMPLETED"; pp.purchase_units[0].payments = { captures: [{ status: "COMPLETED", amount: pp.purchase_units[0].amount }] }; return ok(pp); }
    return ok(pp);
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
assert.deepEqual(await (await pedir("/estado", "GET")).json(), { listo: true, flow: true, paypal: true, pruebas: { flow: true, paypal: true }, pais: "" });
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
// 9. extranjero: link con los dos montos, paga en dólares por PayPal
const cobrar = async (x) => (await pedir("/cobro", "POST", { clave: "clave-marco", glosa: "Viaje a Mendoza", ...x })).json();
const codigo = (x) => new URL(x.link).searchParams.get("c");
const volver = async (id, l = "en") => (await worker.fetch(new Request("https://pagos.ejemplo.workers.dev/paypal/retorno?l=" + l + "&token=" + id + "&PayerID=X"), env)).headers.get("Location");
const cobros = () => paypal.filter((x) => x.ruta.endsWith("/capture")).length;
assert.match((await cobrar({})).error, /monto/);
const c2 = codigo(await cobrar({ monto: 100000, usd: 110.5, idioma: "pt" })), d2 = await leerLink(c2, env.LINK_SECRET);
assert.deepEqual([d2.m, d2.u, d2.o, d2.l], [100000, 11050, "", "pt"]);
const r4 = await (await pedir("/pagar", "POST", { c: c2, medio: "paypal", idioma: "en" })).json(); // sin correo: lo pide PayPal
assert.match(r4.url, /^https:\/\/www\.sandbox\.paypal\.com/);
const pu = pp.purchase_units[0], ctx = pp.payment_source.paypal.experience_context;
assert.deepEqual(pu.amount, { currency_code: "USD", value: "110.50" }); assert.equal(ctx.locale, "en-US"); assert.equal(pu.invoice_id, "MT-" + d2.i);
assert.match(ctx.return_url, /\/paypal\/retorno\?l=en$/); assert.match(ctx.cancel_url, /\/pagar\/\?c=.+&l=en$/);
// 10. vuelve sin aprobar: no se cobra. Tarjeta rechazada: se informa y el link sigue sirviendo
assert.match(await volver(pp.id), /estado=pendiente/); assert.equal(cobros(), 0);
pp.status = "APPROVED"; falla = "INSTRUMENT_DECLINED";
assert.match(await volver(pp.id), /estado=rechazado&p=paypal/); assert.equal(kv.get("link:" + d2.i), undefined);
// 11. el mismo link se puede pagar en pesos con Flow (el extranjero elige)
falla = ""; assert.match((await (await pedir("/pagar", "POST", { c: c2, email: "ana@mail.com", medio: "flow" })).json()).url, /sandbox\.flow\.cl/);
// 12. aprobado: se cobra al volver, una sola vez aunque el aviso llegue después
assert.match(await volver(pp.id), /\/pago\/\?estado=pagado&p=paypal&l=en&orden=MT-/); assert.equal(kv.get("link:" + d2.i), "pagado");
const n = cobros(); assert.match(await volver(pp.id), /estado=pagado/); assert.equal(cobros(), n);
assert.equal((await pedir("/pagar", "POST", { c: c2, email: "ana@mail.com", medio: "flow" })).status, 409);
assert.equal((await pedir("/pagar", "POST", { c: c2, medio: "paypal" })).status, 409);
// 13. cierra la pestaña después de aprobar: cobra el aviso, solo con firma válida, y el cuerpo se devuelve intacto a PayPal
const c3 = codigo(await cobrar({ monto: 5000, usd: 200, canal: "ext" })), d3 = await leerLink(c3, env.LINK_SECRET);
await pedir("/pagar", "POST", { c: c3, medio: "paypal" }); pp.status = "APPROVED";
const aviso = async () => { crudo = '{ "event_type":"CHECKOUT.ORDER.APPROVED",  "resource":{"id":"' + pp.id + '"} }'; return worker.fetch(new Request("https://pagos.ejemplo.workers.dev/paypal/aviso", { method: "POST", body: crudo, headers: { "paypal-transmission-id": "t1" } }), env); };
firma = "FAILURE"; assert.equal((await aviso()).status, 400); assert.equal(kv.get("link:" + d3.i), undefined);
firma = "SUCCESS"; assert.equal((await aviso()).status, 200); assert.equal(kv.get("link:" + d3.i), "pagado");
// 14. si ya se pagó por Flow, una orden de PayPal aprobada no se cobra; y las órdenes ajenas a este puente no se tocan
const c5 = codigo(await cobrar({ monto: 5000, usd: 200 })), d5 = await leerLink(c5, env.LINK_SECRET);
await pedir("/pagar", "POST", { c: c5, medio: "paypal" }); pp.status = "APPROVED"; kv.set("link:" + d5.i, "pagado");
let antes = cobros(); assert.match(await volver(pp.id), /estado=anulado/); assert.equal(cobros(), antes);
pp.purchase_units[0].custom_id = "otra-tienda"; assert.match(await volver(pp.id), /estado=pendiente/); assert.equal(cobros(), antes);
// 15. un link sin dólares no se paga con PayPal; uno solo para chilenos no guarda los dólares
const c4 = codigo(await cobrar({ monto: 5000, usd: 50, canal: "cl" }));
assert.equal((await (await pedir("/pagar", "POST", { c: c4, medio: "paypal" })).json()).codigo, "sin_monto");
// 16. cada pasarela se enciende por separado; sin llaves, el puente queda apagado
const soloFlow = { ...env, PAYPAL_SECRET: "" }, est = async (e) => { const x = await (await worker.fetch(new Request("https://x/estado"), e)).json(); return [x.listo, x.flow, x.paypal]; };
assert.deepEqual(await est(soloFlow), [true, true, false]);
assert.deepEqual(await est({ ...soloFlow, FLOW_API_KEY: "" }), [false, false, false]);
console.log("Todas las pruebas pasaron");
