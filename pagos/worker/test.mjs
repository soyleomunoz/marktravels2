// Prueba local del puente, con un Flow simulado. Uso: node test.mjs  (Node 20 o más nuevo)
import assert from "node:assert/strict";
import worker, { firmarFlow, firmarLink, leerLink } from "./src/index.js";

const env = {
  FLOW_API_URL: "https://sandbox.flow.cl/api", SITIO_URL: "https://ejemplo.github.io/marktravels2", ORIGENES: "https://ejemplo.github.io",
  FLOW_API_KEY: "APIKEY-PRUEBA", FLOW_SECRET_KEY: "secreto-flow", LINK_SECRET: "secreto-links", ADMIN_KEY: "clave-marco",
};
const kv = new Map();
env.PAGOS = { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } };

// Flow simulado: revisa la firma y responde como la API.
const llamadas = [];
globalThis.fetch = async (u, op = {}) => {
  const url = new URL(u);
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
assert.deepEqual(await (await pedir("/estado", "GET")).json(), { listo: true, sandbox: true });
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
// 9. sin llaves, el puente queda apagado
const sinLlaves = { ...env, FLOW_API_KEY: "", FLOW_SECRET_KEY: "" };
assert.deepEqual(await (await worker.fetch(new Request("https://x/estado"), sinLlaves)).json(), { listo: false, sandbox: true });
console.log("Todas las pruebas pasaron");
