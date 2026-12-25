# Pagos con Flow: guía para activarlos

El sitio ya tiene todo lo necesario para cobrar con [Flow](https://www.flow.cl). Hoy está **apagado**: nadie ve botones de pago
y las páginas de pago dicen que viene pronto. Se enciende cuando hay cuenta de Flow y se completan los pasos de abajo.

## Cómo funciona

Todos los servicios de Mark Travels se cotizan, así que no hay precios fijos en el sitio. El pago va así:

1. Mark Travels cotiza por WhatsApp, como siempre.
2. En `/pagar/crear/` (página interna, no aparece en buscadores) se escribe el servicio y el monto, y se crea un **link de pago**.
   El link va firmado, así el cliente no puede cambiar el monto. Vence a los días que se elijan (7 por defecto).
3. El cliente abre el link, ve el servicio y el monto, escribe su correo y paga en Flow (tarjetas, transferencia y otros medios).
4. Flow devuelve al cliente a `/pago/`, que le muestra si el pago quedó listo, pendiente o rechazado. Flow le envía el comprobante.
5. Cada link se puede pagar una sola vez (si se activa el KV, paso 4 de abajo).

Las llaves de Flow nunca van en el sitio. Viven en un puente chico (`pagos/worker/`), un Cloudflare Worker gratis, que firma
cada llamada a Flow y consulta el estado real de cada pago.

| Pieza | Dónde | Para qué |
| --- | --- | --- |
| `assets/pagos.js` | sitio | Dirección del puente. Vacía = pagos apagados |
| `pagar/` | sitio | Página que abre el cliente con su link |
| `pagar/crear/` | sitio | Página interna para crear links de pago |
| `pago/` | sitio | Resultado del pago |
| `pagos/worker/` | Cloudflare | Puente con las llaves de Flow |

## Pasos cuando exista la cuenta

1. **Crear la cuenta en Flow** (flow.cl) y, para probar primero, una cuenta en el sandbox (sandbox.flow.cl).
   En "Mis datos" de cada una están la **API Key** y la **Secret Key**.
2. **Crear una cuenta gratis en Cloudflare** e instalar Node 20 o más nuevo en el computador.
3. **Publicar el puente**, desde la carpeta `pagos/worker`:
   ```
   npx wrangler login
   npx wrangler secret put FLOW_API_KEY
   npx wrangler secret put FLOW_SECRET_KEY
   npx wrangler secret put LINK_SECRET
   npx wrangler secret put ADMIN_KEY
   npx wrangler deploy
   ```
   - `LINK_SECRET`: una frase larga al azar, solo para firmar los links. No se comparte.
   - `ADMIN_KEY`: la clave que se escribe en `/pagar/crear/` para crear links. Se la das a quien cree cobros.
   - Al terminar, `wrangler deploy` muestra la dirección del puente, algo como `https://marktravels-pagos.TU-CUENTA.workers.dev`.
4. **Recomendado: activar el KV** para que cada link se pague una sola vez:
   `npx wrangler kv namespace create PAGOS`, pegar el id en `wrangler.toml` (sección comentada) y volver a correr `npx wrangler deploy`.
5. **Conectar el sitio**: pegar la dirección del puente en `assets/pagos.js`, en `api`, y subir el cambio.
6. **Probar en sandbox**: crear un link de $1.000 en `/pagar/crear/`, abrirlo y pagar con las tarjetas de prueba de Flow.
   La página de pago muestra "Modo de prueba" mientras el puente use el sandbox.
7. **Pasar a producción**: en `wrangler.toml` cambiar `FLOW_API_URL` a `https://www.flow.cl/api`, poner con `wrangler secret put`
   la API Key y la Secret Key **de producción** (no las del sandbox) y correr `npx wrangler deploy`.
8. **Si cambia el dominio** del sitio: actualizar `SITIO_URL` y `ORIGENES` en `wrangler.toml` y volver a publicar.

## Revisar al crear la cuenta

- La firma (todos los parámetros con apiKey, ordenados, nombre+valor, HMAC-SHA256 en hex como `s`), `payment/create` por POST,
  `payment/getStatus` por GET y el `token` que Flow envía por POST a urlConfirmation y urlReturn coinciden con el cliente PHP
  oficial de Flow (github.com/flowcl/php-api-client). Los estados (1 pendiente, 2 pagado, 3 rechazado, 4 anulado) conviene
  confirmarlos con la documentación que entrega Flow al abrir la cuenta.
- El sitio ya dice que se paga con Flow (pregunta frecuente y recuadro bajo el formulario de cotización, con el logo de Flow en img/flow). Para ocultarlo, cambiar
  `data-pago-flow="si"` por `data-pago-flow="no"` en la etiqueta <html> de index.html.
- El puente rechaza montos bajo $350. Revisar el mínimo que pida Flow.
- La comisión de Flow la paga hoy Mark Travels (el cliente paga el monto del link). Si se quiere traspasar, se suma al monto.

## Probar el puente sin cuenta

`cd pagos/worker && node test.mjs` corre una prueba completa con un Flow simulado: crear link, rechazar links adulterados,
pagar, confirmar, volver al sitio y bloquear un segundo pago del mismo link.
