// Pagos en línea: Flow (pesos) y PayPal (dólares). Los chilenos pagan con Flow; los extranjeros eligen.
// Mientras "api" esté vacío, el sitio no muestra nada de pagos y las páginas /pagar/ y /pago/ dicen que viene pronto.
// Cuando el puente (pagos/worker) esté publicado y con las llaves, pega aquí su dirección, sin barra final.
// Ejemplo: api: "https://marktravels-pagos.tu-cuenta.workers.dev"
window.MT_PAGOS = {
  api: "",
  whatsapp: "56937459478"
};
