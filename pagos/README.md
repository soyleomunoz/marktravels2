# Pagos en línea (Flow y Stripe): guía para activarlos

El sitio ya tiene todo lo necesario para cobrar con [Flow](https://www.flow.cl) a chilenos, en pesos, y con [Stripe](https://stripe.com)
a extranjeros, en dólares. Hoy está **apagado**: nadie ve botones de pago y las páginas de pago dicen que viene pronto.
Cada pasarela se enciende sola cuando el puente tiene sus llaves, así que se puede partir solo con Flow y sumar Stripe después.

**Antes de crear la cuenta de Stripe:** Stripe no abre cuentas a empresas de Chile (en América Latina solo Brasil y México,
según stripe.com/global, revisado el 28 dic 2026). Hace falta una empresa constituida en un país admitido, con su cuenta bancaria.
Conviene verlo con un contador antes de hacerlo. No declarar datos de otro país que no sean reales.

## Cómo sabe la web si la persona es chilena o extranjera

Igual que en Camping El Edén: lo dice la persona y la web lo recuerda en su navegador (`mark-origen` = `cl` o `ext`).

- Formulario de cotización: pregunta "¿Eres chileno o extranjero?". Si no ha respondido, se marca según el teléfono (+56 o de otro país).
  Si el teléfono contradice lo marcado, avisa una vez. La respuesta va en el mensaje de WhatsApp.
- `/pagar/`: si el link trae los dos montos y no se sabe, pregunta "Soy chileno/a" o "Soy extranjero/a"; se puede cambiar después.
  Desde una conexión fuera de Chile, la opción de extranjero aparece primero, pero siempre decide la persona.
- Avisos para extranjeros: un enlace con `?origen=ext` lo deja marcado (`https://marktravels.cl/en/?origen=ext#cotizar`).

## Cómo funciona

Todos los servicios de Mark Travels se cotizan, así que no hay precios fijos en el sitio. El pago va así:

1. Mark Travels cotiza por WhatsApp, como siempre.
2. En `/pagar/crear/` (página interna, no aparece en buscadores) se escribe el servicio y el monto en pesos, en dólares o ambos, y se crea un **link de pago**.
   También se puede fijar si el link es solo para chilenos o solo para extranjeros, y el idioma del cliente.
   El link va firmado, así el cliente no puede cambiar el monto. Vence a los días que se elijan (7 por defecto).
3. El cliente abre el link, ve el servicio y su monto, escribe su correo y paga en Flow (tarjetas, transferencia y otros medios) o en Stripe (tarjeta).
4. La pasarela devuelve al cliente a `/pago/`, que le muestra si el pago quedó listo, pendiente o rechazado, y le envía el comprobante.
5. Cada link se puede pagar una sola vez (si se activa el KV, paso 4 de abajo). Sirve para las dos pasarelas: si paga en una, la otra queda bloqueada.

Las llaves de Flow y de Stripe nunca van en el sitio. Viven en un puente chico (`pagos/worker/`), un Cloudflare Worker gratis, que hace
las llamadas y consulta el estado real de cada pago.

| Pieza | Dónde | Para qué |
| --- | --- | --- |
| `assets/pagos.js` | sitio | Dirección del puente. Vacía = pagos apagados |
| `pagar/` | sitio | Página que abre el cliente con su link |
| `pagar/crear/` | sitio | Página interna para crear links de pago |
| `pago/` | sitio | Resultado del pago |
| `pagos/worker/` | Cloudflare | Puente con las llaves de Flow y Stripe |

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

## Sumar Stripe

1. En el panel de Stripe, partir en modo de prueba y copiar la **clave secreta** (`sk_test_...`).
2. En Workbench > Webhooks, crear un destino de tipo "Webhook endpoint" con formato **Snapshot**, la dirección
   `https://DIRECCION-DEL-PUENTE/stripe/aviso` y los eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed` y `checkout.session.expired`. Copiar su secreto (`whsec_...`).
3. Desde `pagos/worker`: `npx wrangler secret put STRIPE_SECRET_KEY`, `npx wrangler secret put STRIPE_WEBHOOK_SECRET` y `npx wrangler deploy`.
4. Crear un link con monto en dólares, elegir "Soy extranjero/a" y pagar con una tarjeta de prueba de Stripe.
5. Para cobrar de verdad: repetir los pasos 1 a 3 con la clave y el webhook en modo real.
6. Mostrar Stripe en el sitio: cambiar `data-pago-stripe="no"` por `"si"` en la etiqueta <html> de index.html y correr
   `python3 tools/blog_estatico.py`. Aparece en el recuadro del formulario, la pregunta frecuente, el pie y la política de privacidad.

El monto en dólares lo escribe quien crea el link: la web no convierte monedas.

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

`cd pagos/worker && node test.mjs` corre una prueba completa con Flow y Stripe simulados: crear link, rechazar links adulterados,
pagar, confirmar, volver al sitio y bloquear un segundo pago del mismo link.
