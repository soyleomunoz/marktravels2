// Pagos en línea: Flow para chilenos (pesos) y Stripe para extranjeros (dólares).
// Mientras "api" esté vacío, el sitio no muestra nada de pagos y las páginas /pagar/ y /pago/ dicen que viene pronto.
// Cuando el puente (pagos/worker) esté publicado y con las llaves, pega aquí su dirección, sin barra final.
// Ejemplo: api: "https://marktravels-pagos.tu-cuenta.workers.dev"
window.MT_PAGOS = {
  api: "",
  whatsapp: "56937459478"
};
