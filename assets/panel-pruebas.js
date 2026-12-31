/*!
(c) 2026 Todos los derechos reservados. Prohibida su copia o uso sin autorización escrita.
All rights reserved. Do not copy or reuse without written permission.
Diseño y desarrollo: Leonardo Muñoz (GestixPro) https://gestixpro.cl/
Marca, fotos y videos: Mark Travels https://marktravels.cl/ Detalle: /LICENSE
*/
/* Mark Travels · menú de prueba (Hora, Clima y Festividades). Se descarga solo al abrirlo: 5 toques en el logo o ?pruebas=1.
   K trae las variables y funciones del clima que viven en index.html (ver abrirPanel): leer y escribir K.algo cambia el valor allá. */
window.PANEL_PRUEBAS = function(K){
  var NOMBRES = { despejado: "Despejado", pocas: "Pocas nubes", nubes: "Nubes", nublado: "Nublado", llovizna: "Llovizna", lluvia: "Lluvia", nieve: "Nieve", tormenta: "Tormenta", aurora: "Aurora boreal", constelaciones: "Espacio" };
  function nocturno(v){ return v === "aurora" || v === "constelaciones"; } // climas que solo existen de noche y solo en este menú
  // Con Constelaciones puesto, la fila "Ver" elige qué mostrar en el cielo (pedido de Leonardo, 28 dic 2026)
  var VISTAS = { todo: "Todo", constelaciones: "Constelaciones", planetas: "Planetas", via: "Vía Láctea", andromeda: "Andrómeda", estacion: "Estación" };
  var FASES = [["", "La de hoy"], [.5, "Llena"], [.1, "Creciente"], [.25, "Cuarto creciente"], [.75, "Cuarto menguante"]];
  var p = document.createElement("div"); p.className = "pruebas"; p.setAttribute("role", "group"); p.setAttribute("aria-label", "Easter Egg");
  // Cuatro botones fijos (pedido de Leonardo, 27 dic 2026): Real, Hora, Clima y Festividades. Los tres últimos abren su grupo encima, uno a la vez.
  // Festividad nueva: agregarla en FECHAS (mes y día en que parte, clave, nombre) y en ponerEvento(). Los botones se ordenan solos por fecha.
  var FECHAS = [[213, "valentin", "San Valentín"], [917, "patrias", "Fiestas Patrias"], [1224, "navidad", "Navidad"], [1231, "nuevo", "Año nuevo"]], FIESTAS = {};
  FECHAS.sort(function(a, b){ return a[0] - b[0]; }).forEach(function(f){ FIESTAS[f[1]] = f[2]; });
  // km/h de cada botón. Marcado: el que está soplando, real o elegido (suave desde 9 km/h, cuando se empieza a ver; fuerte desde 20).
  var VIENTOS = { suave: 14, fuerte: 45 };
  var SATS = { satelites: "ambos", satelite: "solo", tren: "tren" };
  function nivelViento(){ var x = (parseFloat(K.esc.style.getPropertyValue("--viento")) - 1) * 12 + 5; return x >= 19.9 ? "fuerte" : x >= 8.6 ? "suave" : ""; }
  var ESTACIONES = { primavera: "Primavera", verano: "Verano", otono: "Otoño", invierno: "Invierno" };
  var HORAS = { dia: "Día", noche: "Noche", amanecer: "Amanecer", atardecer: "Anochecer" };
  function boton(v, txt, extra){ return '<button type="button" data-p="' + v + '"' + (extra || "") + '>' + txt + '</button>'; }
  // Menú minimalista (pedido de Leonardo, 28 dic 2026): cada grupo es una cuadrícula de íconos. Las variantes de una misma cosa van en un solo ícono:
  // tocarlo otra vez pasa a la que sigue y los puntos muestran cuántas hay. Los botones de siempre siguen en .pruebas__motor, ocultos: los íconos los aprietan.
  // Celda: [nombre, ícono, variantes, se apaga después de la última]. Variante: [selector del botón oculto, nombre corto]
  var IC = {"arbol": "<path d=\"M201.17,59.62a80,80,0,0,0-146.34,0,76,76,0,0,0,61.17,139V232a12,12,0,0,0,24,0V198.64A76.26,76.26,0,0,0,168,204l1.92,0A76,76,0,0,0,201.17,59.62ZM169.35,180A52,52,0,0,1,140,171.79V135.42l41.37-20.69a12,12,0,1,0-10.74-21.46L140,108.58V88a12,12,0,0,0-24,0v44.58L85.37,117.27a12,12,0,0,0-10.74,21.46L116,159.42v12.37A52.24,52.24,0,0,1,86.65,180c-27.53-.69-50.72-24.56-50.65-52.13a51.81,51.81,0,0,1,32.61-48.1,12,12,0,0,0,6.78-7,56,56,0,0,1,105.22,0,12,12,0,0,0,6.78,7A51.81,51.81,0,0,1,220,127.85C220.08,155.41,196.88,179.29,169.35,180Z\"/>", "satelites": "<g transform=\"scale(10.667)\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.707 6.293l2.586 -2.586a1 1 0 0 1 1.414 0l5.586 5.586a1 1 0 0 1 0 1.414l-2.586 2.586a1 1 0 0 1 -1.414 0l-5.586 -5.586a1 1 0 0 1 0 -1.414 M6 10l-3 3l3 3l3 -3 M10 6l3 -3l3 3l-3 3 M12 12l1.5 1.5 M14.5 17a2.5 2.5 0 0 0 2.5 -2.5 M15 21a6 6 0 0 0 6 -6\"/></g>", "despejado": "<path d=\"M116,36V20a12,12,0,0,1,24,0V36a12,12,0,0,1-24,0Zm80,92a68,68,0,1,1-68-68A68.07,68.07,0,0,1,196,128Zm-24,0a44,44,0,1,0-44,44A44.05,44.05,0,0,0,172,128ZM51.51,68.49a12,12,0,1,0,17-17l-12-12a12,12,0,0,0-17,17Zm0,119-12,12a12,12,0,0,0,17,17l12-12a12,12,0,1,0-17-17ZM196,72a12,12,0,0,0,8.49-3.51l12-12a12,12,0,0,0-17-17l-12,12A12,12,0,0,0,196,72Zm8.49,115.51a12,12,0,0,0-17,17l12,12a12,12,0,0,0,17-17ZM48,128a12,12,0,0,0-12-12H20a12,12,0,0,0,0,24H36A12,12,0,0,0,48,128Zm80,80a12,12,0,0,0-12,12v16a12,12,0,0,0,24,0V220A12,12,0,0,0,128,208Zm108-92H220a12,12,0,0,0,0,24h16a12,12,0,0,0,0-24Z\"/>", "pocas": "<path d=\"M164,68a80.39,80.39,0,0,0-18.46,2.15,59.87,59.87,0,0,0-6-7.42l7.57-10.82a12,12,0,0,0-19.66-13.77L119.87,49A59.85,59.85,0,0,0,97.61,44l-2.3-13a12,12,0,0,0-23.63,4.17l2.3,13A60,60,0,0,0,54.77,60.47L43.91,52.86A12,12,0,0,0,30.14,72.52L41,80.11A59.45,59.45,0,0,0,36,102.36l-13,2.3a12,12,0,0,0,2.07,23.82,12.59,12.59,0,0,0,2.1-.18l13-2.3a59.29,59.29,0,0,0,3.44,7.25A56,56,0,0,0,84,228h80a80,80,0,0,0,0-160ZM96,68a36,36,0,0,1,26.45,11.61,80.37,80.37,0,0,0-32.06,36.75A56.5,56.5,0,0,0,84,116a55.84,55.84,0,0,0-20.33,3.83A36,36,0,0,1,96,68Zm68,136H84a32,32,0,0,1,0-64h.28c-.11,1.1-.2,2.2-.26,3.3a12,12,0,0,0,24,1.4,55.78,55.78,0,0,1,1.74-11l.15-.55A56.06,56.06,0,1,1,164,204Z\"/>", "nubes": "<path d=\"M160,36A92.09,92.09,0,0,0,79,84.36,68,68,0,1,0,72,220h88a92,92,0,0,0,0-184Zm0,160H72a44,44,0,0,1-1.82-88A91.86,91.86,0,0,0,68,128a12,12,0,0,0,24,0,68,68,0,1,1,68,68Z\"/>", "nublado": "<path d=\"M120,208H72a12,12,0,0,1,0-24h48a12,12,0,0,1,0,24Zm64-24H160a12,12,0,0,0,0,24h24a12,12,0,0,0,0-24Zm-24,36H104a12,12,0,0,0,0,24h56a12,12,0,0,0,0-24ZM232,96a76.08,76.08,0,0,1-76,76H76A52,52,0,1,1,85,68.78,76,76,0,0,1,232,96Zm-24,0a52,52,0,0,0-104,0,12,12,0,0,1-24,0c0-1.24,0-2.48.09-3.71A29.28,29.28,0,0,0,76,92a28,28,0,0,0,0,56h80A52.06,52.06,0,0,0,208,96Z\"/>", "llovizna": "<path d=\"M156,12A80.22,80.22,0,0,0,82.39,60.36,56.76,56.76,0,0,0,76,60a56,56,0,0,0,0,112h29.58L86,201.34a12,12,0,1,0,20,13.32L134.42,172H156a80,80,0,0,0,0-160Zm0,136H76a32,32,0,0,1,0-64h.28c-.11,1.1-.2,2.2-.26,3.3a12,12,0,1,0,24,1.39A56.06,56.06,0,1,1,156,148Zm.65,58.66-26.67,40a12,12,0,1,1-20-13.32l26.66-40a12,12,0,1,1,20,13.32Z\"/>", "lluvia": "<path d=\"M156,12A80.22,80.22,0,0,0,82.39,60.36,56.76,56.76,0,0,0,76,60a56,56,0,0,0,0,112h29.58L86,201.34a12,12,0,1,0,20,13.32L134.42,172H156a80,80,0,0,0,0-160Zm0,136H76a32,32,0,0,1,0-64h.28c-.11,1.1-.2,2.2-.26,3.3a12,12,0,1,0,24,1.39A56.06,56.06,0,1,1,156,148Zm.65,58.66-26.67,40a12,12,0,1,1-20-13.32l26.66-40a12,12,0,1,1,20,13.32Z\"/>", "tormenta": "<path d=\"M156,12A80.22,80.22,0,0,0,82.39,60.36,56.76,56.76,0,0,0,76,60a56,56,0,0,0,0,112h30.81l-13.1,21.82A12,12,0,0,0,104,212h18.81l-13.1,21.82a12,12,0,1,0,20.58,12.35l24-40A12,12,0,0,0,144,188H125.19l9.6-16H156a80,80,0,0,0,0-160Zm0,136H76a32,32,0,0,1,0-64h.28c-.11,1.1-.2,2.2-.26,3.3a12,12,0,1,0,24,1.39A56.06,56.06,0,1,1,156,148Z\"/>", "nieve": "<path d=\"M227.65,149.14a12,12,0,0,1-8.79,14.51l-20.67,5.08,5.4,20.16a12,12,0,0,1-23.18,6.22l-7.29-27.2L140,148.78V187l20.48,20.48a12,12,0,0,1-17,17L128,209l-15.51,15.52a12,12,0,0,1-17-17L116,187V148.78L82.88,167.91l-7.29,27.2a12,12,0,0,1-23.18-6.22l5.4-20.16-20.67-5.08a12,12,0,1,1,5.72-23.3l27.89,6.85L104,128,70.75,108.8l-27.89,6.85A11.8,11.8,0,0,1,40,116a12,12,0,0,1-2.85-23.65l20.67-5.08-5.4-20.16a12,12,0,0,1,23.18-6.22l7.29,27.2L116,107.21V69L95.52,48.48a12,12,0,0,1,17-17L128,47l15.51-15.52a12,12,0,1,1,17,17L140,69v38.24l33.12-19.12,7.29-27.2a12,12,0,0,1,23.18,6.22l-5.4,20.16,20.67,5.08A12,12,0,0,1,216,116a11.8,11.8,0,0,1-2.87-.35l-27.89-6.85L152,128l33.25,19.2,27.89-6.85A12,12,0,0,1,227.65,149.14Z\"/>", "aurora": "<path d=\"M225.24,174.74a12,12,0,0,1-1.58,16.89C205.49,206.71,189.06,212,174.15,212c-19.76,0-36.86-9.29-51.88-17.44-25.06-13.62-44.86-24.37-74.61.3a12,12,0,1,1-15.32-18.48c42.25-35,75-17.23,101.39-2.92,25.06,13.61,44.86,24.37,74.61-.3A12,12,0,0,1,225.24,174.74Zm-16.9-57.59c-29.75,24.67-49.55,13.91-74.61.3-26.35-14.3-59.14-32.11-101.39,2.92a12,12,0,0,0,15.32,18.48c29.75-24.67,49.55-13.92,74.61-.3,15,8.15,32.12,17.44,51.88,17.44,14.91,0,31.34-5.29,49.51-20.36a12,12,0,0,0-15.32-18.48ZM47.66,82.84c29.75-24.67,49.55-13.92,74.61-.3,15,8.15,32.12,17.44,51.88,17.44,14.91,0,31.34-5.29,49.51-20.36a12,12,0,0,0-15.32-18.48c-29.75,24.67-49.55,13.92-74.61.3-26.35-14.3-59.14-32.11-101.39,2.93A12,12,0,1,0,47.66,82.84Z\"/>", "constelaciones": "<path d=\"M248.59,58.67c-6.31-10.87-23-21.06-66.16-9.71A95.94,95.94,0,0,0,32,128q0,3.6.26,7.14C.56,166.86,1.1,186.4,7.44,197.33,13.4,207.61,25.3,212,40.68,212c9.79,0,21-1.78,32.95-4.91A95.94,95.94,0,0,0,224,128c0-2.41-.09-4.79-.27-7.16,14.31-14.38,23.86-28.21,27-40C253.55,70.42,251.12,63,248.59,58.67ZM128,56a72.11,72.11,0,0,1,70.19,56C184,124.73,165,138.59,141.92,151.86c-21.74,12.49-43.55,22.36-63.09,28.65A72,72,0,0,1,128,56ZM28.19,185.29c-.61-1.07-.17-8.22,10.67-21.71A95.77,95.77,0,0,0,52.35,187C35.12,189.61,28.85,186.41,28.19,185.29ZM128,200a71.66,71.66,0,0,1-22.56-3.64,394.1,394.1,0,0,0,48.42-23.69A388.11,388.11,0,0,0,198.43,143,72.12,72.12,0,0,1,128,200ZM227.57,74.65c-1.28,4.78-4.81,10.87-10.39,17.8A95.74,95.74,0,0,0,203.68,69c15.83-2.37,23.17,0,24.15,1.71C228,71,228.21,72.28,227.57,74.65Z\"/>", "viento": "<path d=\"M24,104a12,12,0,0,1,0-24h96a12,12,0,0,0,0-24,15.07,15.07,0,0,0-10.26,4.45,12,12,0,0,1-17-16.9A39.34,39.34,0,0,1,120,32a36,36,0,0,1,0,72ZM208,68a39.34,39.34,0,0,0-27.3,11.55,12,12,0,0,0,17,16.9A15.07,15.07,0,0,1,208,92a12,12,0,0,1,0,24H32a12,12,0,0,0,0,24H208a36,36,0,0,0,0-72Zm-56,84H40a12,12,0,0,0,0,24H152a12,12,0,0,1,0,24,15.11,15.11,0,0,1-10.27-4.45,12,12,0,1,0-17,16.9A39.34,39.34,0,0,0,152,224a36,36,0,0,0,0-72Z\"/>", "estrellas": "<path d=\"M243.16,68.85a17.4,17.4,0,0,0-15.26-12l-34.52-2.72L180.12,22.66a17.52,17.52,0,0,0-32.24,0L134.62,54.09l-34.51,2.72a17.39,17.39,0,0,0-9.93,30.62l26.17,22.1-8,33a17.46,17.46,0,0,0,26,19L164,143.66l29.59,17.81a17.46,17.46,0,0,0,26-19l-8-33,26.17-22.1A17.3,17.3,0,0,0,243.16,68.85ZM190.5,96a12,12,0,0,0-3.92,12l6,24.91-22.41-13.5a12.06,12.06,0,0,0-12.38,0l-22.41,13.5,6-24.91a12,12,0,0,0-3.93-12L118,79.48l25.83-2a12,12,0,0,0,10.11-7.3L164,46.2l10.11,23.94a12,12,0,0,0,10.11,7.3l25.82,2Zm-158,88.52a12,12,0,0,1-17-17l51.76-51.75a12,12,0,0,1,17,17Zm63.59-8.57a12,12,0,0,1,0,17l-47.59,47.6a12,12,0,0,1-17-17l47.6-47.59A12,12,0,0,1,96.08,175.92Zm62.44,9.56a12,12,0,0,1,0,17l-38,38a12,12,0,0,1-17-17l38-38A12,12,0,0,1,158.52,185.48Z\"/>", "amanecer": "<path d=\"M240,148H203.89c.07-1.33.11-2.66.11-4a76,76,0,0,0-152,0c0,1.34,0,2.67.11,4H16a12,12,0,0,0,0,24H240a12,12,0,0,0,0-24ZM76,144a52,52,0,0,1,104,0c0,1.34-.07,2.67-.17,4H76.17C76.07,146.67,76,145.34,76,144Zm144,56a12,12,0,0,1-12,12H48a12,12,0,0,1,0-24H208A12,12,0,0,1,220,200ZM12.62,92.21a12,12,0,0,1,15.17-7.59l12,4a12,12,0,1,1-7.58,22.77l-12-4A12,12,0,0,1,12.62,92.21Zm56-48.41a12,12,0,1,1,22.76-7.59l4,12A12,12,0,1,1,72.62,55.8Zm140,60a12,12,0,0,1,7.59-15.18l12-4a12,12,0,0,1,7.58,22.77l-12,4a12,12,0,0,1-15.17-7.59Zm-48-55.59,4-12a12,12,0,1,1,22.76,7.59l-4,12a12,12,0,1,1-22.76-7.59Z\"/>", "atardecer": "<path d=\"M244,96a12,12,0,0,1-12,12H220v12a12,12,0,0,1-24,0V108H184a12,12,0,0,1,0-24h12V72a12,12,0,0,1,24,0V84h12A12,12,0,0,1,244,96ZM144,60h4v4a12,12,0,0,0,24,0V60h4a12,12,0,0,0,0-24h-4V32a12,12,0,0,0-24,0v4h-4a12,12,0,0,0,0,24Zm75.81,90.38A12,12,0,0,1,222,162.3,100,100,0,1,1,93.7,34a12,12,0,0,1,15.89,13.6A85.12,85.12,0,0,0,108,64a84.09,84.09,0,0,0,84,84,85.22,85.22,0,0,0,16.37-1.59A12,12,0,0,1,219.81,150.38ZM190,172A108.13,108.13,0,0,1,84,66,76,76,0,1,0,190,172Z\"/>", "luna": "<path d=\"M236.37,139.4a12,12,0,0,0-12-3A84.07,84.07,0,0,1,119.6,31.59a12,12,0,0,0-15-15A108.86,108.86,0,0,0,49.69,55.07,108,108,0,0,0,136,228a107.09,107.09,0,0,0,64.93-21.69,108.86,108.86,0,0,0,38.44-54.94A12,12,0,0,0,236.37,139.4Zm-49.88,47.74A84,84,0,0,1,68.86,69.51,84.93,84.93,0,0,1,92.27,48.29Q92,52.13,92,56A108.12,108.12,0,0,0,200,164q3.87,0,7.71-.27A84.79,84.79,0,0,1,186.49,187.14Z\"/>", "hora": "<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm68-84a12,12,0,0,1-12,12H128a12,12,0,0,1-12-12V72a12,12,0,0,1,24,0v44h44A12,12,0,0,1,196,128Z\"/>", "fiestas": "<path d=\"M114.32,49.8A19.79,19.79,0,0,0,81.72,57L29.22,201.41A19.82,19.82,0,0,0,47.75,228a20,20,0,0,0,6.84-1.22L199,174.28a19.79,19.79,0,0,0,7.24-32.6ZM104.19,183.21l-31.4-31.4L82.94,123.9l49.16,49.16Zm-52.42,26.4Zm12-32.91L79.3,192.26l-24.45,8.89ZM157,164,92,99l10-27.58L184.57,154ZM128,40V16a12,12,0,0,1,24,0V40a12,12,0,0,1-24,0Zm116.48,83.51a12,12,0,0,1-17,17l-16-16a12,12,0,0,1,17-17Zm-.69-40.13-24,8a12,12,0,0,1-7.59-22.77l24-8a12,12,0,1,1,7.59,22.77ZM156.6,65.93C159.83,47.47,173.39,36,192,36c6.45,0,8.69-2.49,10-4.92a18,18,0,0,0,2-7.22V24a12,12,0,0,1,24,0c0,14.47-9.59,36-36,36-4.94,0-10.21,1.19-11.76,10.06A12,12,0,0,1,168.43,80a12.35,12.35,0,0,1-2.08-.18A12,12,0,0,1,156.6,65.93Z\"/>", "valentin": "<path d=\"M178,36c-20.09,0-37.92,7.93-50,21.56C115.92,43.93,98.09,36,78,36a66.08,66.08,0,0,0-66,66c0,72.34,105.81,130.14,110.31,132.57a12,12,0,0,0,11.38,0C138.19,232.14,244,174.34,244,102A66.08,66.08,0,0,0,178,36Zm-5.49,142.36A328.69,328.69,0,0,1,128,210.16a328.69,328.69,0,0,1-44.51-31.8C61.82,159.77,36,131.42,36,102A42,42,0,0,1,78,60c17.8,0,32.7,9.4,38.89,24.54a12,12,0,0,0,22.22,0C145.3,69.4,160.2,60,178,60a42,42,0,0,1,42,42C220,131.42,194.18,159.77,172.51,178.36Z\"/>", "patrias": "<path d=\"M40.14,46.88A12,12,0,0,0,36,56V224a12,12,0,0,0,24,0V181.72c22.84-17.12,42.1-9.12,70.68,5,16.23,8,34.74,17.2,54.8,17.2,14.72,0,30.28-4.94,46.38-18.88A12,12,0,0,0,236,176V56a12,12,0,0,0-19.86-9.07c-24.71,21.41-44.53,13.31-74.82-1.68C113.19,31.27,78.17,13.94,40.14,46.88ZM212,170.26c-22.84,17.13-42.1,9.11-70.68-5C118.16,153.76,90.33,140,60,153.87V61.69c22.84-17.12,42.1-9.12,70.68,5,16.23,8,34.74,17.2,54.8,17.2A63,63,0,0,0,212,78.08Z\"/>", "navidad": "<path d=\"M233.47,184.63,192.54,132H208a12,12,0,0,0,9.51-19.32l-80-104a12,12,0,0,0-19,0l-80,104A12,12,0,0,0,48,132H63.46L22.53,184.63A12,12,0,0,0,32,204h84v36a12,12,0,0,0,24,0V204h84a12,12,0,0,0,9.47-19.37ZM56.54,180l40.93-52.63A12,12,0,0,0,88,108H72.37L128,35.68,183.63,108H168a12,12,0,0,0-9.47,19.37L199.46,180Z\"/>", "nuevo": "<path d=\"M199,125.31l-49.88-18.39L130.69,57a19.92,19.92,0,0,0-37.38,0L74.92,106.92,25,125.31a19.92,19.92,0,0,0,0,37.38l49.88,18.39L93.31,231a19.92,19.92,0,0,0,37.38,0l18.39-49.88L199,162.69a19.92,19.92,0,0,0,0-37.38Zm-63.38,35.16a12,12,0,0,0-7.11,7.11L112,212.28l-16.47-44.7a12,12,0,0,0-7.11-7.11L43.72,144l44.7-16.47a12,12,0,0,0,7.11-7.11L112,75.72l16.47,44.7a12,12,0,0,0,7.11,7.11L180.28,144ZM140,40a12,12,0,0,1,12-12h12V16a12,12,0,0,1,24,0V28h12a12,12,0,0,1,0,24H188V64a12,12,0,0,1-24,0V52H152A12,12,0,0,1,140,40ZM252,88a12,12,0,0,1-12,12h-4v4a12,12,0,0,1-24,0v-4h-4a12,12,0,0,1,0-24h4V72a12,12,0,0,1,24,0v4h4A12,12,0,0,1,252,88Z\"/>"};
  function svg(k){ return '<svg viewBox="0 0 256 256" aria-hidden="true">' + IC[k] + '</svg>'; }
  function uno(k, n, ic){ return [n, ic || k, [['[data-p="' + k + '"]', n]]]; }
  var CELDAS = {
    hora: [uno("amanecer", "Amanecer"), uno("atardecer", "Anochecer"), ["Luna", "luna", FASES.map(function(f, i){ return ['[data-p="luna"][data-fase="' + f[0] + '"]', ["De hoy", "Llena", "Creciente", "C. creciente", "C. menguante"][i]]; })],
      ["Estación", "arbol", Object.keys(ESTACIONES).map(function(k){ return ['[data-p="' + k + '"]', ESTACIONES[k]]; }), 1]],
    clima: [uno("despejado", "Despejado"),
      ["Nubes", "nubes", [['[data-p="pocas"]', "Pocas nubes"], ['[data-p="nubes"]', "Nubes"], ['[data-p="nublado"]', "Nublado"]]],
      ["Lluvia", "lluvia", [['[data-p="llovizna"]', "Llovizna"], ['[data-p="lluvia"]', "Lluvia"], ['[data-p="tormenta"]', "Tormenta"]]],
      uno("nieve", "Nieve"), uno("aurora", "Aurora"),
      ["Viento", "viento", [['[data-p="suave"]', "Viento suave"], ['[data-p="fuerte"]', "Viento fuerte"]], 1],
      ["Estrellas", "estrellas", [['[data-p="fugaz"]', "Estrella fugaz"], ['[data-p="estrellas"]', "Lluvia fugaz"]], 1],
      ["Satélites", "satelites", [['[data-p="satelites"]', "Satélites"], ['[data-p="satelite"]', "Satélite solo"], ['[data-p="tren"]', "Tren"]], 1],
      ["Explorar", "constelaciones", Object.keys(VISTAS).map(function(k){ return ['[data-ver="' + k + '"]', VISTAS[k]]; })]],
    fiestas: Object.keys(FIESTAS).map(function(k){ return uno(k, FIESTAS[k]); })
  };
  // Con Año nuevo puesto, una segunda fila elige los fuegos artificiales. Quedan guardados en este navegador (K.elegirFuegos), también al cerrar el menú o recargar
  var FUEGOS = '<div class="pruebas__fuegos" role="group" aria-label="Fuegos artificiales" hidden><button type="button" data-fuegos="antes" data-tip="Los anteriores: 5 tipos">Fuegos anteriores</button><button type="button" data-fuegos="nuevos" data-tip="Los actuales: 12 tipos">Fuegos actuales</button></div>';
  // Clima va en tres partes (pedido de Leonardo, 31 dic 2026): el clima (se elige uno), lo que se le puede sumar y, al final y aparte, Espacio. [título, cuántas celdas de CELDAS]
  var PARTES = { clima: [["Clima", 5], ["Sumar al clima", 3], ["Espacio", 1]] };
  function grupo(id){
    var celdas = CELDAS[id].map(function(q, i){
      return '<button type="button" class="celda" data-celda="' + i + '" aria-pressed="false">' + svg(q[1]) + '<span>' + q[0] + '</span>' + (q[2].length > 1 ? '<i>' + q[2].map(function(){ return "<u></u>"; }).join("") + '</i>' : "") + '</button>';
    }), k = 0;
    if(PARTES[id]) celdas = PARTES[id].map(function(x, i){ var de = k; k += x[1]; return '<div class="parte" role="group" aria-label="' + x[0] + '"><small>' + x[0] + '</small>' + celdas.slice(de, k).join("") + '</div>'; });
    return '<div class="pruebas__grupo" id="pr-' + id + '" hidden>' + celdas.join("") + (id === "fiestas" ? FUEGOS : "") + '</div>';
  }
  function abre(id, ic){ return '<button type="button" data-grupo="' + id + '" aria-expanded="false" aria-controls="pr-' + id + '">' + svg(ic) + '</button>'; }
  function lista(o){ return Object.keys(o).map(function(k){ return boton(k, o[k]); }).join(""); }
  var html = grupo("hora") + grupo("clima") + grupo("fiestas")
    + '<div class="pruebas__motor" hidden>' + lista(HORAS) + lista(ESTACIONES) + FASES.map(function(f){ return boton("luna", f[1], ' data-fase="' + f[0] + '"'); }).join("") + lista(NOMBRES)
      + Object.keys(VISTAS).map(function(k){ return '<button type="button" data-ver="' + k + '">' + VISTAS[k] + '</button>'; }).join("") + lista({ suave: "Viento suave", fuerte: "Viento fuerte", fugaz: "Estrella fugaz", estrellas: "Lluvia de estrellas", satelites: "Satélites", satelite: "Satélite solo", tren: "Tren de satélites" }) + lista(FIESTAS) + '</div>'
    // Una sola fila. El pincho fija el menú con un toque y lo mueve al arrastrarlo
    + '<div class="pruebas__barra"><button type="button" class="pruebas__fijar pruebas__mover"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M238.15,78.54,177.46,17.86a20,20,0,0,0-28.3,0L97.2,70c-12.43-3.33-36.68-5.72-61.74,14.5a20,20,0,0,0-1.6,29.73l45.46,45.47-39.8,39.8a12,12,0,0,0,17,17l39.8-39.81,45.47,45.46A20,20,0,0,0,155.91,228c.46,0,.93,0,1.4-.05A20,20,0,0,0,171.87,220c4.69-6.23,11-16.13,14.44-28s3.45-22.88.16-33.4l51.7-51.87A20,20,0,0,0,238.15,78.54Zm-74.26,68.79a12,12,0,0,0-2.23,13.84c3.43,6.86,6.9,21-6.28,40.65L54.08,100.53c21.09-14.59,39.53-6.64,41-6a11.67,11.67,0,0,0,13.81-2.29l54.43-54.61,55,55Z"/></svg><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M235.33,104l-53.47,53.65c4.56,12.67,6.45,33.89-13.19,60A15.93,15.93,0,0,1,157,224c-.38,0-.75,0-1.13,0a16,16,0,0,1-11.32-4.69L96.29,171,53.66,213.66a8,8,0,0,1-11.32-11.32L85,159.71l-48.3-48.3A16,16,0,0,1,38,87.63c25.42-20.51,49.75-16.48,60.4-13.14L152,20.7a16,16,0,0,1,22.63,0l60.69,60.68A16,16,0,0,1,235.33,104Z"/></svg></button>'
    + '<button type="button" class="pruebas__volver" aria-label="Volver el menú a su lugar" data-tip="Volver a su lugar" hidden><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z"/></svg></button>'
    + '<button type="button" class="pruebas__dn" role="switch" aria-label="Noche" aria-checked="false"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M116,36V20a12,12,0,0,1,24,0V36a12,12,0,0,1-24,0Zm80,92a68,68,0,1,1-68-68A68.07,68.07,0,0,1,196,128Zm-24,0a44,44,0,1,0-44,44A44.05,44.05,0,0,0,172,128ZM51.51,68.49a12,12,0,1,0,17-17l-12-12a12,12,0,0,0-17,17Zm0,119-12,12a12,12,0,0,0,17,17l12-12a12,12,0,1,0-17-17ZM196,72a12,12,0,0,0,8.49-3.51l12-12a12,12,0,0,0-17-17l-12,12A12,12,0,0,0,196,72Zm8.49,115.51a12,12,0,0,0-17,17l12,12a12,12,0,0,0,17-17ZM48,128a12,12,0,0,0-12-12H20a12,12,0,0,0,0,24H36A12,12,0,0,0,48,128Zm80,80a12,12,0,0,0-12,12v16a12,12,0,0,0,24,0V220A12,12,0,0,0,128,208Zm108-92H220a12,12,0,0,0,0,24h16a12,12,0,0,0,0-24Z"/></svg><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M236.37,139.4a12,12,0,0,0-12-3A84.07,84.07,0,0,1,119.6,31.59a12,12,0,0,0-15-15A108.86,108.86,0,0,0,49.69,55.07,108,108,0,0,0,136,228a107.09,107.09,0,0,0,64.93-21.69,108.86,108.86,0,0,0,38.44-54.94A12,12,0,0,0,236.37,139.4Zm-49.88,47.74A84,84,0,0,1,68.86,69.51,84.93,84.93,0,0,1,92.27,48.29Q92,52.13,92,56A108.12,108.12,0,0,0,200,164q3.87,0,7.71-.27A84.79,84.79,0,0,1,186.49,187.14Z"/></svg></button><button type="button" class="pruebas__txt" aria-pressed="false"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M237.24,213.21C216.12,203,204,180.64,204,152V134.73a19.94,19.94,0,0,0-12.62-18.59l-24.86-9.81a4,4,0,0,1-2.26-5.14l21.33-53A32,32,0,0,0,167.17,6,32.13,32.13,0,0,0,126.25,24.2l-.07.18-21,53.09a3.94,3.94,0,0,1-2.14,2.2,3.89,3.89,0,0,1-3,.06L74.6,69.43A19.89,19.89,0,0,0,52.87,74C31.06,96.43,20,122.68,20,152a115.46,115.46,0,0,0,32.29,80.3A12,12,0,0,0,61,236H232a12,12,0,0,0,5.24-22.79ZM68.19,92.73,91.06,102A28,28,0,0,0,127.5,86.31l20.95-53a8.32,8.32,0,0,1,10.33-4.81,8,8,0,0,1,4.61,10.57,1.17,1.17,0,0,0,0,.11L142,92.29a28.05,28.05,0,0,0,15.68,36.33L180,137.45V152c0,1,0,2.07.05,3.1l-122.44-49A101.91,101.91,0,0,1,68.19,92.73ZM116.74,212a83.73,83.73,0,0,1-22.09-39,12,12,0,0,0-23.25,6,110.27,110.27,0,0,0,14.49,33H66.25A91.53,91.53,0,0,1,44,152a84,84,0,0,1,3.41-24.11l136.67,54.66A86.58,86.58,0,0,0,198.66,212Z"/></svg></button>'
    + '<i class="pruebas__sep"></i>' + boton("real", "Real") + abre("hora", "hora") + abre("clima", "pocas") + abre("fiestas", "fiestas")
    + '<i class="pruebas__sep"></i><button type="button" class="pruebas__cerrar" aria-label="Cerrar el Easter Egg" data-tip="Cerrar (Esc)"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/></svg></button>'
    + '<button type="button" class="pruebas__ok" aria-label="Aplicar: dejar puesto lo elegido y ocultar el menú" data-tip="Aplicar (Enter)"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z"/></svg></button></div>';
  // Las celdas con variantes dejan el grupo abierto, para poder tocar otra vez; las demás lo cierran
  function tocarCelda(b){
    var g = b.closest(".pruebas__grupo").id.slice(3), q = CELDAS[g][+b.getAttribute("data-celda")], v = q[2].map(function(x){ return K.$(".pruebas__motor " + x[0], p); }), n = actual(q), m;
    if(q[1] === "constelaciones") m = K.aMano === "constelaciones" && n >= 0 ? v[(n + 1) % v.length] : K.$('.pruebas__motor [data-p="constelaciones"]', p);
    else if(n < 0) m = v[0]; else if(q[3] && n === v.length - 1) m = v[n]; /* otro toque en la última lo apaga */ else m = v[(n + 1) % v.length];
    m.click(); if(v.length > 1 || (q[1] === "nuevo" && K.evento === "nuevo" && n < 0)){ /* con Año nuevo recién puesto queda abierto, para elegir los fuegos */ abrirGrupo(g); b.focus({ preventScroll: true }); }
  }
  function actual(q){ // variante puesta, o -1
    if(q[1] === "constelaciones" && (K.esc.getAttribute("data-clima") !== "constelaciones" || temaFijo())) return -1;
    for(var i = 0; i < q[2].length; i++) if(K.$(".pruebas__motor " + q[2][i][0], p).getAttribute("aria-pressed") === "true") return i; return -1;
  }
  // Descripción de cada ícono al pasar el mouse (pedido de Leonardo, 28 dic 2026)
  var DICE = { amanecer: "Reproduce el amanecer en 20 segundos", atardecer: "Reproduce el anochecer en 20 segundos", luna: "Fases de la luna", arbol: "Estación del año: cambia los árboles del camino", despejado: "Cielo despejado", nubes: "Pocas nubes, nubes o nublado", lluvia: "Llovizna, lluvia o tormenta con rayos",
    nieve: "Nieve", aurora: "Aurora boreal", constelaciones: "Constelaciones, planetas, galaxias y la Estación Espacial", viento: "Viento suave o fuerte", estrellas: "Estrella fugaz o lluvia de estrellas", satelites: "Satélite solo, tren de satélites o los dos",
    valentin: "San Valentín: 12 al 16 de febrero", patrias: "Fiestas Patrias: 11 al 26 de septiembre", navidad: "Navidad: noches del 23 al 26 de diciembre", nuevo: "Año nuevo: noches del 30 de diciembre al 2 de enero" };
  function pintarCeldas(){
    Object.keys(CELDAS).forEach(function(g){ K.$$("#pr-" + g + " .celda", p).forEach(function(b, i){
      var q = CELDAS[g][i], n = actual(q), on = n >= 0 && !(q[1] === "luna" && K.faseMano === null), t = on ? q[2][n][1] : q[0], s = K.$("span", b);
      b.setAttribute("aria-pressed", on ? "true" : "false"); if(s.textContent !== t) s.textContent = t;
      if(q[1] === "lluvia"){ var ic = on && n === 2 ? "tormenta" : "lluvia"; if(b._k !== ic){ b._k = ic; K.$("svg", b).innerHTML = IC[ic]; } } // con tormenta, el ícono del rayo
      b.toggleAttribute("data-apagada", (q[1] === "estrellas" || q[1] === "satelites") && !on && K.$(".pruebas__motor " + q[2][0][0], p).getAttribute("aria-disabled") === "true");
      var sig = !on ? "" : q[1] === "constelaciones" || !q[3] ? q[2][(n + 1) % q[2].length][1] : n < q[2].length - 1 ? q[2][n + 1][1] : "apagar";
      b.dataset.tip = b.hasAttribute("data-apagada") ? q[1] === "satelites" && K.aMano === "constelaciones" ? "Espacio ya trae sus propios satélites" : q[0] + ": solo de noche, despejado o con pocas nubes" : on && q[2].length > 1 ? t + ". Otro toque: " + sig : DICE[q[1]];
      K.$$("u", b).forEach(function(u, k){ u.className = on && k === n ? "si" : ""; });
    }); });
  }
  function ponerIcono(b, k, t){ if(b._k !== k){ b._k = k; K.$("svg", b).innerHTML = IC[k]; } b.setAttribute("aria-label", t); b.dataset.tip = t; }
  // El submenú se cierra solo si pasan 5 s sin elegir nada. La cuenta parte de nuevo al elegir, al mover el mouse o tocar dentro del menú, y con el teclado
  var grupoT = 0;
  function esperaGrupo(){
    clearTimeout(grupoT); if(!K.$("[aria-expanded=\"true\"]", p)) return;
    grupoT = setTimeout(function(){
      var b = K.$("[aria-expanded=\"true\"]", p), f = document.activeElement, g = b && K.$("#pr-" + b.getAttribute("data-grupo"), p); if(!b) return;
      if(g.contains(f) && f.matches(":focus-visible")) b.focus({ preventScroll: true }); // con teclado, no perder el lugar
      abrirGrupo("");
    }, 5000);
  }
  ["pointermove", "pointerdown", "keydown", "focusin"].forEach(function(t){ p.addEventListener(t, esperaGrupo, { passive: true }); });
  function abrirGrupo(id){
    K.$$("[data-grupo]", p).forEach(function(b){ var si = b.getAttribute("data-grupo") === id; b.setAttribute("aria-expanded", si ? "true" : "false"); K.$("#pr-" + b.getAttribute("data-grupo"), p).hidden = !si; });
    esperaGrupo();
  }
  p.innerHTML = html; document.body.appendChild(p); K.panelEl = p; window.PRUEBA_FIJADA = false;
  var ok = K.$(".pruebas__ok", p), dn = K.$(".pruebas__dn", p), txt = K.$(".pruebas__txt", p), cieloDeNoche = "";
  // Despejar: solo esconde el logo grande, los textos y los botones (clase sin-textos en <html>), sin mover nada. Vuelven con otro toque, al cerrar el menú o al recargar; con el visto verde quedan como estén
  function pintarTextos(){ var no = K.doc.classList.contains("sin-textos"), t = no ? "Volver a poner el logo, las cintas, los textos y los botones" : "Despejar la pantalla: sin logo, cintas, textos ni botones"; txt.setAttribute("aria-pressed", no ? "true" : "false"); txt.setAttribute("aria-label", t); txt.dataset.tip = t; }
  txt.addEventListener("click", function(){ K.doc.classList.toggle("sin-textos"); usado = true; pintarTextos(); });
  // Día o noche: hace lo mismo que Hora > Día o Noche. La aurora y las constelaciones no existen de día: al volver a la noche, vuelven
  dn.addEventListener("click", function(){
    var noche = K.doc.getAttribute("data-theme") === "dark", antes = nocturno(K.aMano) ? K.aMano : "";
    K.$('.pruebas__motor [data-p="' + (noche ? "dia" : "noche") + '"]', p).click();
    if(noche) cieloDeNoche = antes; else { if(cieloDeNoche && K.aMano === "despejado"){ K.aMano = cieloDeNoche; K.poner(K.aMano); recordar(); marcar(); } cieloDeNoche = ""; }
  });
  // Dos huevos de Pascua junto al logo que abre el menú, visibles solo mientras está activo (el CSS los muestra con :has(.pruebas))
  var logoNav = K.$(".nav .nav__logo");
  if(logoNav && !K.$(".huevos", logoNav)){
    var HUEVO = "M10 1C5.4 1 1.4 9 1.4 15.4a8.6 8.6 0 0 0 17.2 0C18.6 9 14.6 1 10 1z";
    logoNav.insertAdjacentHTML("beforeend", '<span class="huevos" aria-hidden="true">'
      + '<svg viewBox="0 0 20 25"><clipPath id="hv1"><path d="' + HUEVO + '"/></clipPath><path d="' + HUEVO + '" fill="#e01b24"/><g clip-path="url(#hv1)"><path d="M-1 13.5l3.7-3.4 3.7 3.4 3.7-3.4 3.7 3.4 3.7-3.4 3.7 3.4v3.6l-3.7-3.4-3.7 3.4-3.7-3.4-3.7 3.4-3.7-3.4L-1 17.1z" fill="#fff"/><path d="M0 19.4h20v2H0z" fill="#ffc94d"/></g></svg>'
      + '<svg viewBox="0 0 20 25"><clipPath id="hv2"><path d="' + HUEVO + '"/></clipPath><path d="' + HUEVO + '" fill="#12934a"/><g clip-path="url(#hv2)"><path d="M0 10.6h20v6.8H0z" fill="#fff"/><g fill="#e01b24"><circle cx="4.6" cy="14" r="1.7"/><circle cx="10" cy="14" r="1.7"/><circle cx="15.4" cy="14" r="1.7"/></g><g fill="#ffc94d"><circle cx="10" cy="6" r="1.3"/><circle cx="7" cy="20.6" r="1.3"/><circle cx="13" cy="20.6" r="1.3"/></g></g></svg></span>');
  }
  // Posición. pos = centro de la barra, en fracción de la pantalla; null = su lugar de siempre. Se recuerda en localStorage mark-panel-lugar.
  // En la mitad de arriba de la pantalla el submenú y los contadores se abren hacia abajo (clase "abajo"), para que quepan.
  var barra = K.$(".pruebas__barra", p), mover = K.$(".pruebas__mover", p), volver = K.$(".pruebas__volver", p), pos = null, arrastre = null, arrastro = false;
  try{ pos = JSON.parse(localStorage.getItem("mark-panel-lugar") || "null"); if(pos && !(pos.x >= 0 && pos.y >= 0)) pos = null; }catch(x){}
  function entre(a, v, b){ return Math.max(a, Math.min(b, v)); }
  function centro(){ var r = barra.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function ubicar(){
    var W = K.doc.clientWidth, H = window.innerHeight, e = p.style;
    if(!pos){ e.left = e.top = e.bottom = ""; p.classList.remove("abajo"); }
    else {
      var m = barra.offsetHeight / 2 + 7, w = p.offsetWidth / 2 + 6, y = entre(m + 6, pos.y * H, H - m - 6), ab = y < H * .45;
      p.classList.toggle("abajo", ab); e.left = Math.round(entre(w, pos.x * W, W - w)) + "px";
      e.top = ab ? Math.round(y - m) + "px" : "auto"; e.bottom = ab ? "auto" : Math.round(H - y - m) + "px";
    }
    volver.hidden = !pos || !!arrastre && !arrastre.antes;
    if(K.cuentas){
      var r = p.getBoundingClientRect(), c = K.cuentas.style, n = K.cuentas.offsetWidth / 2 + 6, ba = p.classList.contains("abajo");
      c.left = Math.round(entre(n, r.left + r.width / 2, W - n)) + "px"; c.top = ba ? Math.round(r.bottom + 8) + "px" : "auto"; c.bottom = ba ? "auto" : Math.round(H - r.top + 8) + "px";
    }
  }
  p._ubicar = ubicar;
  function guardarPos(){ try{ if(pos) localStorage.setItem("mark-panel-lugar", JSON.stringify(pos)); else localStorage.removeItem("mark-panel-lugar"); }catch(x){} }
  function ponerEn(x, y){ pos = { x: entre(0, x / K.doc.clientWidth, 1), y: entre(0, y / window.innerHeight, 1) }; ubicar(); }
  function original(){ var g = pos; pos = null; ubicar(); var c = centro(); pos = g; ubicar(); return c; }
  function soltar(){ // si quedó casi en su lugar de siempre, vuelve justo ahí
    var c = centro(), o = original(); if(Math.abs(c.x - o.x) < 14 && Math.abs(c.y - o.y) < 14) pos = null; else pos = { x: c.x / K.doc.clientWidth, y: c.y / window.innerHeight };
    ubicar(); guardarPos();
  }
  mover.addEventListener("pointerdown", function(e){
    if(e.button) return; var c = centro(); arrastro = false; arrastre = { dx: e.clientX - c.x, dy: e.clientY - c.y, antes: !!pos, x: e.clientX, y: e.clientY, ya: false };
    try{ mover.setPointerCapture(e.pointerId); }catch(x){}
  });
  mover.addEventListener("pointermove", function(e){
    if(!arrastre) return;
    if(!arrastre.ya){ if(Math.abs(e.clientX - arrastre.x) + Math.abs(e.clientY - arrastre.y) < 5) return; arrastre.ya = true; p.classList.add("moviendo"); }
    ponerEn(e.clientX - arrastre.dx, e.clientY - arrastre.dy);
  });
  ["pointerup", "pointercancel"].forEach(function(t){ mover.addEventListener(t, function(){ if(!arrastre) return; var ya = arrastro = arrastre.ya; arrastre = null; p.classList.remove("moviendo"); if(ya) soltar(); }); });
  mover.addEventListener("keydown", function(e){
    var f = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if(!f) return;
    e.preventDefault(); var c = centro(); ponerEn(c.x + f[0], c.y + f[1]); soltar();
  });
  volver.addEventListener("click", function(){
    var a = centro(); pos = null; ubicar(); guardarPos(); var b = centro(); mover.focus({ preventScroll: true });
    if(p.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) p.animate([{ translate: (a.x - b.x) + "px " + (a.y - b.y) + "px" }, { translate: "0px 0px" }], { duration: 280, easing: "cubic-bezier(.16,1,.3,1)" });
  });
  ubicar(); window.addEventListener("resize", function alAjustar(){ if(!p.isConnected){ window.removeEventListener("resize", alAjustar); return; } ubicar(); });
  // al abrir o cerrar un grupo cambia el alto y el ancho
  if(window.ResizeObserver) new ResizeObserver(function(){ if(p.isConnected && !arrastre) ubicar(); }).observe(p);
  // Esc desactiva el Easter Egg y Enter confirma lo elegido (como el visto verde), solo con el menú a la vista.
  // Si la persona llegó a un botón con Tab, Enter sigue apretando ese botón.
  var porTab = false;
  function alApuntar(){ porTab = false; }
  function alTeclear(e){
    if(!p.isConnected){ document.removeEventListener("keydown", alTeclear); document.removeEventListener("pointerdown", alApuntar, true); return; }
    if(e.key === "Tab"){ porTab = true; return; }
    if((e.key !== "Escape" && e.key !== "Enter") || e.repeat || e.isComposing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var a = document.activeElement;
    if(!K.doc.classList.contains("en-inicio") || K.$("dialog[open]") || (a && a.matches("input,textarea,select,[contenteditable]"))) return;
    if(e.key === "Escape"){ e.preventDefault(); K.cerrarPanel(); K.aviso("Easter Egg Desactivado"); return; }
    if(porTab && a && a !== mover && a.matches("a,button,summary,[tabindex]")) return;
    e.preventDefault(); ok.click();
  }
  document.addEventListener("keydown", alTeclear); document.addEventListener("pointerdown", alApuntar, true);
  ok.addEventListener("click", function(){
    // deja aplicado lo elegido: tema, clima, viento, luna y luz se quedan como están
    window.PRUEBA_FIJADA = true;
    try{ localStorage.removeItem("mark-pruebas"); }catch(x){}
    p.remove(); K.panelEl = null; K.cuentaRayo(); K.mostrarCuenta("hora", null);
  });
  // Transparencia: con el mouse fuera del menú (o al tocar fuera, en celular) queda semitransparente; encima, completo.
  // El pincho lo deja siempre visible y se recuerda en localStorage mark-panel-fijo.
  var fijo = false, tenueT = 0, pincho = K.$(".pruebas__fijar", p); try{ fijo = localStorage.getItem("mark-panel-fijo") === "1"; }catch(x){}
  // Con el menú transparente, el submenú abierto se esconde (clase "plegado") y al volver al menú reaparece como estaba.
  // Los contadores solo recuperan la opacidad: si el submenú volviera al pasar por ellos, se correrían justo antes de apretar Lanzar.
  // Recién abierto queda visible siempre; la transparencia empieza cuando se elige la primera opción ("usado").
  var usado = false, reabrio = "", conMouse = window.matchMedia("(hover:hover)");
  function tenue(si, ms, enMenu){
    clearTimeout(tenueT);
    function ya(){
      if(si && (!usado || arrastre || (conMouse.matches && p.matches(":hover")))) return;
      [p, K.cuentas].forEach(function(n){ if(n) n.classList.toggle("tenue", si); });
      if(si) p.classList.add("plegado"); else if(enMenu) p.classList.remove("plegado");
    }
    if(ms) tenueT = setTimeout(ya, ms); else ya();
  }
  function dentro(e){ return !!(e.target && e.target.closest && e.target.closest(".pruebas,.cuentas")); }
  function atento(e){
    if(!p.isConnected){ clearTimeout(tenueT); ["pointerover", "pointerdown", "focusin"].forEach(function(t){ document.removeEventListener(t, atento); }); K.doc.removeEventListener("mouseleave", atento); return; }
    if(fijo || (e.type === "pointerover" && e.pointerType !== "mouse") || (e.type === "focusin" && !e.target.matches(":focus-visible"))) return;
    if(e.type === "pointerdown"){ // en celular, el mismo toque que devuelve el submenú no debe cerrarlo
      var ab = K.$("[aria-expanded=\"true\"]", p); reabrio = p.classList.contains("plegado") && ab && p.contains(e.target) ? ab.getAttribute("data-grupo") : "";
    }
    if(e.type !== "mouseleave" && dentro(e)) tenue(false, 0, p.contains(e.target)); else if(e.type !== "focusin" && !p.classList.contains("tenue")) tenue(true, 350);
    if(e.type === "pointerdown" && e.pointerType !== "mouse" && dentro(e)) tenue(true, 5000); // en celular, 5 s después del último toque
  }
  ["pointerover", "pointerdown", "focusin"].forEach(function(t){ document.addEventListener(t, atento); }); K.doc.addEventListener("mouseleave", atento);
  // Un clic o toque fuera del menú cierra el submenú, también con el menú fijo. En los contadores, recién con el clic: están encima del submenú y se correrían bajo el dedo antes de apretarlos
  function afuera(e){
    if(!p.isConnected){ document.removeEventListener("pointerdown", afuera); document.removeEventListener("click", afuera); return; }
    if(p.contains(e.target) || (e.type === "pointerdown" && K.cuentas && K.cuentas.contains(e.target))) return;
    if(K.$("[aria-expanded=\"true\"]", p)) abrirGrupo("");
  }
  document.addEventListener("pointerdown", afuera); document.addEventListener("click", afuera);
  function pintarPincho(){ var t = fijo ? "Menú fijo. Toca para soltarlo o arrástralo para moverlo" : "Fijar el menú. Arrástralo para moverlo"; pincho.setAttribute("aria-pressed", fijo ? "true" : "false"); pincho.setAttribute("aria-label", t); pincho.dataset.tip = t; }
  pincho.addEventListener("click", function(){
    if(arrastro){ arrastro = false; return; } // se arrastró: solo se movió
    fijo = !fijo; usado = true; try{ if(fijo) localStorage.setItem("mark-panel-fijo", "1"); else localStorage.removeItem("mark-panel-fijo"); }catch(x){}
    pintarPincho(); tenue(false, 0, true); if(!fijo) tenue(true, 5000); K.aviso(fijo ? "Menú fijo" : "Menú con transparencia");
  });
  pintarPincho();
  // El menú se abre respetando el tema que tenía la persona. Con Claro u Oscuro fijos, el clima, la hora y las festividades recién aparecen
  // al elegir una opción: MODO_PRUEBA activa Tema real mientras se prueba, con el mismo tema a la vista, sin borrar la elección (mark-tema).
  window.MODO_PRUEBA = !!(window.MODO_PRUEBA || K.aMano || K.eventoMano); K.temaSegunSol(); K.cuentaRayo();
  function temaFijo(){ return K.doc.getAttribute("data-modo") !== "real"; }
  function probarReal(){
    if(!temaFijo()) return; var t = K.doc.getAttribute("data-theme");
    window.MODO_PRUEBA = true; window.TEMA_PRUEBA = t === window.TEMA_SOL(Date.now()).tema ? null : t; K.doc.setAttribute("data-modo", "real");
  }
  if(!K.aMano) p.dataset.real = "1";
  function marcar(){
    if(!p.isConnected) return; K.revisarSimulado();
    var sim = K.doc.hasAttribute("data-simulado"), c = K.esc.getAttribute("data-clima") || "despejado", fijoT = temaFijo(), real = !!p.dataset.real && !fijoT, h = K.esc.closest(".hero") || K.esc;
    // Con Navidad o Año nuevo encendidos (con su botón o por la fecha), Hora y Clima quedan bloqueados y muestran lo que fijan.
    // Fiestas Patrias y San Valentín funcionan de día, de noche y con cualquier clima: no bloquean nada
    var traba = K.evento !== "patrias" && K.evento !== "valentin" && (!!K.eventoMano || (real && !!K.evento && K.fiesta > 0 && !window.TEMA_PRUEBA && K.luzMano === null));
    K.$$("button[data-p]", p).forEach(function(b){
      var v = b.getAttribute("data-p"), on = v === "real" ? true : (!real && !fijoT && v === c), esReal = false;
      if(VIENTOS[v]) on = !fijoT && nivelViento() === v; if(v === "estrellas" || v === "fugaz"){ on = !!K.fugazProx && K.hayLluvia() === (v === "estrellas"); b.setAttribute("aria-disabled", fijoT || K.puedeFugaz() ? "false" : "true"); } if(SATS[v]){ on = K.satOn && (K.satMano || "ambos") === SATS[v]; b.setAttribute("aria-disabled", fijoT || K.puedeSatelite() ? "false" : "true"); } if(v === "amanecer" || v === "atardecer") on = K.luzMano === v; if(v === "luna"){ var fz = b.getAttribute("data-fase"); on = K.faseMano === null ? fz === "" : fz === String(K.faseMano); }
      if(v === "dia" || v === "noche") on = K.luzMano === null && !(real && K.esc.dataset.luz) && K.doc.getAttribute("data-theme") === (v === "dia" ? "light" : "dark");
      if(ESTACIONES[v]) on = K.estacionMano === v;
      if(FIESTAS[v]) on = K.evento === v && K.fiesta > 0;
      if((v === "pocas" || v === "nieve") && K.esc.dataset.nieveEvento) on = true;
      if(real){
        if(K.TIPOS.indexOf(v) >= 0) esReal = !!K.climaListo && v === c;
        if(v === "amanecer" || v === "atardecer") esReal = K.luzMano === null && K.esc.dataset.luz === v;
      }
      b.setAttribute("aria-pressed", (on || esReal) ? "true" : "false");
    });
    K.$$("[data-ver]", p).forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-ver") === K.cieloVista ? "true" : "false"); });
    var osc = K.doc.getAttribute("data-theme") === "dark"; dn.setAttribute("aria-checked", osc ? "true" : "false"); dn.dataset.tip = osc ? "Pasar a día" : "Pasar a noche"; dn.disabled = traba;
    // El primer botón de la barra dice qué se está viendo: Real, Simulado, Claro u Oscuro. Tocarlo alterna entre Real y lo último que había puesto
    if(fijoT) memoria = { fijo: K.doc.getAttribute("data-theme") };
    var bR = K.$('[data-p="real"]', p), tR = sim ? "Simulado" : !fijoT ? "Real" : K.doc.getAttribute("data-theme") === "light" ? "Claro" : "Oscuro"; if(bR.textContent !== tR) bR.textContent = tR;
    bR.dataset.tip = sim || fijoT ? "Volver a lo real" : !memoria ? "Real: la hora y el clima de ahora" : !memoria.fijo ? "Volver a lo simulado" : memoria.fijo === "light" ? "Volver al tema claro" : "Volver al tema oscuro";
    // La barra muestra lo que está puesto, sin abrir el grupo
    var luz = K.luzMano || (real && K.esc.dataset.luz) || (K.doc.getAttribute("data-theme") === "light" ? "dia" : "noche"), fie = K.evento && K.fiesta > 0 ? K.evento : "";
    var valor = { hora: HORAS[luz], clima: fijoT ? "Sin clima" : real && !K.climaListo && !fie ? "Actual" : c === "constelaciones" && K.cieloVista !== "todo" ? VISTAS[K.cieloVista] : NOMBRES[c], fiestas: FIESTAS[fie] || "Ninguna" };
    var titulo = { hora: "Hora y estación", clima: "Clima", fiestas: "Festividades" }, icono = { hora: luz === "amanecer" || luz === "atardecer" ? luz : "hora", clima: c === "despejado" ? "pocas" : c, fiestas: fie || "fiestas" };
    K.$$("[data-grupo]", p).forEach(function(b){
      var g = b.getAttribute("data-grupo"); ponerIcono(b, icono[g], titulo[g] + ": " + valor[g]);
      b.disabled = traba && g !== "fiestas"; b.toggleAttribute("data-activo", !b.disabled && (g === "fiestas" ? !!fie : g === "hora" ? !!(K.luzMano || K.faseMano !== null || K.estacionMano) /* solo lo elegido dentro de Hora; día o noche tiene su propio botón */ : !!(K.aMano || K.vientoMano || K.lluviaMano !== null || K.satMano !== null)));
      if(b.disabled && b.getAttribute("aria-expanded") === "true") abrirGrupo("");
    });
    pintarCeldas();
    K.$(".pruebas__fuegos", p).hidden = !(K.evento === "nuevo" && K.fiesta > 0); K.$$("[data-fuegos]", p).forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-fuegos") === K.cualesFuegos() ? "true" : "false"); });
    if(tipDe && tipDe.isConnected && tipDe.offsetWidth && tip.classList.contains("si") && tip.textContent !== tipDe.dataset.tip) verTip(tipDe); // la descripción a la vista sigue al cambio
  }
  p._marcar = marcar; var marcaT = setInterval(function(){ if(!p.isConnected) clearInterval(marcaT); else { marcar(); recordar(); } }, 2000);
  // Lo último que no era real: lo simulado, o el tema claro u oscuro fijo ({ fijo: "light" | "dark" }, lo anota marcar()). El primer botón lo vuelve a poner. Dura mientras el menú esté abierto.
  var memoria = null;
  function simulando(){ return K.doc.hasAttribute("data-simulado"); }
  function recordar(){
    var t = null; try{ t = localStorage.getItem("mark-tema"); }catch(x){}
    if(simulando()) memoria = { guardado: t, real: p.dataset.real, clima: K.aMano, vista: K.cieloVista, viento: K.vientoMano, luna: K.faseMano, luz: K.luzMano, tema: window.TEMA_PRUEBA, evento: K.eventoMano, fugazNo: K.fugazNo, lluvia: K.lluviaMano, sat: K.satMano, estacion: K.estacionMano };
  }
  function volverSimulado(){
    var m = memoria; p.dataset.real = m.real;
    if(m.guardado){ window.MODO_PRUEBA = true; try{ localStorage.setItem("mark-tema", m.guardado); }catch(x){} } // al cerrar con la X vuelve el tema fijo que había antes de simular
    K.vientoMano = m.viento; if(m.viento) K.viento(VIENTOS[m.viento] || 0);
    K.faseMano = m.luna; K.dibujarLuna(m.luna === null ? K.faseReal() : m.luna);
    K.cieloVista = m.vista; K.aMano = m.clima; if(m.clima) K.poner(m.clima);
    K.elegirEstacion(m.estacion); K.eventoMano = m.evento; K.demoFin = m.evento === "nuevo" ? Date.now() + 20000 : 0;
    if(m.tema && !m.luz){ if(m.evento && K.doc.getAttribute("data-theme") !== m.tema){ window.TEMA_PRUEBA = m.tema; K.temaLento(m.tema); } else K.temaPrueba(m.tema); }
    K.revisarEvento(); K.actualizarFiesta(); K.contar();
    if(m.luz) K.reproducirHora(m.luz, marcar);
    K.fugazNo = m.fugazNo; K.lluviaMano = m.lluvia; K.satMano = m.sat; K.revisarFugaz(); if(m.lluvia !== null && K.fugazProx) K.programarFugaz();
    marcar();
  }
  // La estrella fugaz viene activada mientras sea de noche y esté despejado, hasta que se apague
  function estrellasPorDefecto(){
    var lluvia = K.lluviaMano !== null; K.fugazNo = K.lluviaMano = K.satMano = null;
    setTimeout(function(){ K.revisarFugaz(); if(lluvia && K.fugazProx) K.programarFugaz(); if(p.isConnected) marcar(); }, 0);
  }
  // ev: null = evento según la fecha; "" = sin evento
  // conHora: conserva si se está viendo día o noche; el clima y la luna vuelven a lo real
  function sinHoy(){ return K.eventoPorFecha() ? "" : null; } // al apagar una festividad: en su fecha, quitarla es simular; en otra fecha, es volver a lo real
  function volverReal(ev, conHora){
    var vista = K.doc.getAttribute("data-theme"), sol = window.TEMA_SOL ? window.TEMA_SOL(Date.now()).tema : vista;
    var tema = conHora && vista !== sol ? vista : null;
    var habia = !!K.evento || !!ev; // al quitar una festividad, el paso a la hora real también es gradual
    p.dataset.real = tema ? "" : "1"; K.aMano = ""; K.climaListo = false; K.eventoMano = ev; K.demoFin = 0; K.revisarEvento(); K.contar();
    window.TEMA_PRUEBA = tema; K.pararHora(); if(!tema) K.temaSegunSol(habia);
    K.vientoMano = false; K.viento(null); estrellasPorDefecto();
    K.faseMano = null; K.dibujarLuna(K.faseReal()); K.elegirEstacion(null);
    K.poner("despejado");
    K.pedir(); marcar(); setTimeout(marcar, 1500); setTimeout(marcar, 6000);
  }
  p.addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b || b.disabled) return;
    if(b.classList.contains("pruebas__cerrar")){ K.cerrarPanel(); K.aviso("Easter Egg Desactivado"); return; }
    if(b.hasAttribute("data-celda")){ tocarCelda(b); return; }
    if(b.hasAttribute("data-fuegos")){
      var fu = b.getAttribute("data-fuegos"), otro = fu !== K.cualesFuegos(); usado = true; K.elegirFuegos(fu); marcar();
      if(otro) K.aviso(fu === "antes" ? "Fuegos anteriores guardados" : "Fuegos actuales guardados"); return;
    }
    if(b === dn || b === txt || b === ok || b === pincho || b === mover || b === volver) return;
    if(b.hasAttribute("data-grupo") && reabrio === b.getAttribute("data-grupo")){ reabrio = ""; return; }
    if(b.hasAttribute("data-grupo")){ abrirGrupo(b.getAttribute("aria-expanded") === "true" ? "" : b.getAttribute("data-grupo")); return; }
    if(b.hasAttribute("data-ver")){ // qué ver en Constelaciones
      usado = true; K.cieloVista = b.getAttribute("data-ver"); var gr = K.$("[aria-expanded=\"true\"]", p); abrirGrupo(""); if(e.detail === 0 && gr) gr.focus(); if(simulando()) recordar(); marcar(); return;
    }
    var v = b.getAttribute("data-p"), abierto = K.$("[aria-expanded=\"true\"]", p);
    if(v === "real"){ // alterna entre Real y lo último que había: Simulado (con lo mismo elegido), Claro u Oscuro
      usado = true; abrirGrupo("");
      if(!simulando() && !temaFijo()){
        if(!memoria) K.aviso("Elige una hora, un clima o una festividad para simular"); else if(memoria.fijo) K.fijarTema(memoria.fijo); else volverSimulado();
        return;
      }
      recordar(); try{ localStorage.removeItem("mark-tema"); }catch(x){} window.MODO_PRUEBA = false; volverReal(null); return;
    }
    // Al elegir una opción (o Real) el submenú se cierra. Los vientos y las estrellas se suman a lo elegido: lo dejan abierto.
    // Las estrellas solo se ven de noche y con el cielo despejado: si no, un aviso breve
    var esEstrella = v === "estrellas" || v === "fugaz", esSat = !!SATS[v], esCielo = esEstrella || esSat;
    var eraFijo = temaFijo(), prendido = b.getAttribute("aria-pressed") === "true"; if(v && v !== "real") probarReal();
    if(esCielo && !(esSat ? K.puedeSatelite() : K.puedeFugaz())){ if(eraFijo){ window.MODO_PRUEBA = false; window.TEMA_PRUEBA = null; K.temaSegunSol(); } K.aviso(K.doc.classList.contains("pausa") ? "Animaciones en pausa" : esSat && K.aMano === "constelaciones" ? "Espacio ya trae sus propios satélites" : "Solo de noche, despejado o con pocas nubes"); return; }
    if(ESTACIONES[v]){ // solo cambia los árboles; otro toque en la que está puesta la apaga
      if(K.esc.getAttribute("data-clima") === "constelaciones"){ K.aviso("En Espacio no hay árboles"); return; }
      usado = true; p.dataset.real = ""; K.elegirEstacion(prendido ? null : v); marcar(); return;
    }
    if(v) usado = true;
    var sigue = nocturno(K.aMano) && (v === "noche" || v === "luna"); // con aurora o constelaciones, cambiar la luna no quita las estrellas elegidas
    if(v && !esCielo && !VIENTOS[v] && !FIESTAS[v] && !sigue) estrellasPorDefecto(); // al elegir hora o clima vuelve la estrella fugaz, si se dan las condiciones
    if(v && !VIENTOS[v] && !esCielo && v !== "constelaciones"){ /* Constelaciones lo deja abierto: aparece la fila Ver */ abrirGrupo(""); if(e.detail === 0 && abierto && v !== "real") abierto.focus(); }
    if((v === "dia" || v === "noche" || v === "luna" || v === "real") && K.luzMano){ K.pararHora(); marcar(); }
    if(v === "dia" || v === "noche"){
      p.dataset.real = ""; K.temaPrueba(v === "dia" ? "light" : "dark");
      if(v === "dia" && nocturno(K.aMano)){ K.aMano = "despejado"; K.poner(K.aMano); } /* la aurora y las constelaciones también */
      if(v === "dia" && K.faseMano !== null){ K.faseMano = null; K.dibujarLuna(K.faseReal()); } /* la luna solo de noche */
      marcar(); return;
    }
    if(v === "patrias" || v === "valentin"){
      // Funciona de día y de noche: sigue en lo que se estaba viendo. El clima parte limpio, con el real: nada de lo que se probaba
      // (aurora, lluvia, etc.) se mezcla con la festividad. Después se pueden cambiar la hora y el clima.
      if(b.getAttribute("aria-pressed") === "true"){ if(p.dataset.real) volverReal(sinHoy()); else { K.eventoMano = sinHoy(); K.revisarEvento(); marcar(); } return; }
      volverReal(v, true);
      return;
    }
    if(v === "navidad" || v === "nuevo"){
      // Encendido: noche con nieve (Navidad) o despejada (Año nuevo, con una muestra del contador de 20 s) y el resto de los botones bloqueado.
      // Otro toque: todo vuelve a Real, sin la festividad.
      if(b.getAttribute("aria-pressed") === "true"){ volverReal(sinHoy()); return; }
      if(K.luzMano) K.pararHora(); p.dataset.real = ""; K.vientoMano = false; K.viento(null); K.faseMano = null; K.dibujarLuna(K.faseReal());
      estrellasPorDefecto(); K.eventoMano = v; K.elegirEstacion(null); K.demoFin = v === "nuevo" ? Date.now() + 20000 : 0; K.aMano = v === "navidad" ? "nieve" : "despejado"; K.poner(K.aMano);
      window.TEMA_PRUEBA = "dark"; if(K.doc.getAttribute("data-theme") !== "dark") K.temaLento("dark"); K.revisarEvento(); K.actualizarFiesta(); K.contar(); marcar(); return;
    }
    // Aurora boreal, Constelaciones y Lluvia de estrellas nunca van junto a una festividad: al elegirlas, la festividad se quita
    function sinFiesta(){ if(K.evento){ K.eventoMano = ""; K.revisarEvento(); } }
    if(esSat){ p.dataset.real = ""; K.elegirSatelite(prendido ? "no" : SATS[v]); marcar(); return; }
    if(esEstrella){ // una u otra; otro toque la apaga
      var estaba = b.getAttribute("aria-pressed") === "true"; if(v === "estrellas") sinFiesta(); p.dataset.real = "";
      if(estaba) K.apagarFugaz(); else { K.fugazNo = null; K.lluviaMano = v === "estrellas"; K.rafagaProx = 0; K.revisarFugaz(); if(K.fugazProx) K.programarFugaz(); }
      marcar(); return;
    }
    if(VIENTOS[v]){ p.dataset.real = ""; K.vientoMano = prendido ? "nada" : v; K.viento(VIENTOS[K.vientoMano] || 0); marcar(); return; } // otro toque: sin viento; Real devuelve el del momento
    if(v === "amanecer" || v === "atardecer"){
      if(K.luzMano === v){ K.pararHora(); marcar(); return; }
      p.dataset.real = ""; K.reproducirHora(v, marcar); marcar(); return;
    }
    if(v === "luna"){
      if(K.esc.getAttribute("data-clima") === "aurora"){ K.aviso("Con aurora boreal no hay luna"); return; }
      var fz = b.getAttribute("data-fase"); K.faseMano = fz === "" ? null : +fz; K.dibujarLuna(K.faseMano === null ? K.faseReal() : K.faseMano); if(K.faseMano !== null) p.dataset.real = "";
      if(K.faseMano !== null && K.doc.getAttribute("data-theme") !== "dark") K.temaPrueba("dark");
      marcar(); return;
    }
    if(nocturno(v)) sinFiesta();
    if(v === "constelaciones" && K.esc.getAttribute("data-clima") !== v) K.cieloVista = "todo"; // Espacio siempre parte mostrando de todo, no la última vista usada
    if(v === "aurora" && K.faseMano !== null){ K.faseMano = null; K.dibujarLuna(K.faseReal()); } // con aurora nunca hay luna
    p.dataset.real = ""; K.aMano = v; K.poner(v);
    if(nocturno(v) && !K.luzMano){ // solo se ven de noche. Al anochecer o al amanecer, la luz del cielo las tapa: pasa a noche cerrada
      if(K.esc.dataset.luz) K.temaPrueba("dark"); else if(K.doc.getAttribute("data-theme") !== "dark"){ window.TEMA_PRUEBA = "dark"; K.temaLento("dark"); }
    }
    marcar();
  });
  // Cada opción elegida queda en la memoria; deshacer lo elegido a mano la borra
  p.addEventListener("click", function(e){
    var b = e.target.closest("[data-p]"); if(!b || b.disabled || b.getAttribute("data-p") === "real" || b.getAttribute("aria-disabled") === "true") return;
    if(simulando()) recordar(); else memoria = null; marcar();
  });
  // Los enlaces internos conservan ?pruebas=1, para seguir probando en otras páginas del sitio
  if(K.PORPARAM) document.addEventListener("click", function(e){
    var a = e.target.closest("a[href]"); if(!a || a.target === "_blank" || !K.PORPARAM) return;
    try{
      var u = new URL(a.href, location.href);
      if(u.origin !== location.origin || (u.hash && u.pathname === location.pathname)) return;
      if(!u.searchParams.has("pruebas")){ u.searchParams.set("pruebas", "1"); a.href = u.toString(); }
    }catch(x){}
  }, true);
  // Descripción al instante: el recuadro del navegador (title) tarda cerca de un segundo, por eso va uno propio con data-tip. Solo con mouse o al llegar con Tab
  var tip = document.createElement("div"), tipDe = null; tip.className = "pruebas-tip"; tip.setAttribute("aria-hidden", "true"); document.body.appendChild(tip);
  function verTip(b){
    tipDe = b; var t = b && b.isConnected && !arrastre ? b.dataset.tip : ""; tip.classList.toggle("si", !!t); if(!t) return;
    if(tip.textContent !== t) tip.textContent = t;
    var q = b.getBoundingClientRect(), m = p.contains(b) ? p.getBoundingClientRect() : q, w = tip.offsetWidth / 2 + 6, h = tip.offsetHeight + 6, arriba = m.top - h > 4 && !p.classList.contains("abajo"); // por fuera del menú, para no tapar otros íconos
    tip.style.left = Math.round(entre(w, q.left + q.width / 2, K.doc.clientWidth - w)) + "px"; tip.style.top = Math.round(arriba ? m.top - h : m.bottom + 6) + "px";
  }
  function alPasar(e){
    if(!p.isConnected){ tip.remove(); ["pointerover", "pointerdown", "focusin", "focusout"].forEach(function(t){ document.removeEventListener(t, alPasar); }); return; }
    if(e.type === "focusout"){ if(!conMouse.matches || !tipDe || !tipDe.matches(":hover")) verTip(null); return; } // con el mouse encima, el clic no la esconde
    if(e.type === "focusin" ? !e.target.matches(":focus-visible") || e.target === tipDe : e.pointerType !== "mouse"){ if(e.type === "pointerdown") verTip(null); return; }
    var b = e.target.closest && e.target.closest(".pruebas [data-tip],.cuentas [data-tip]"); if(e.type === "pointerdown" || b !== tipDe) verTip(b);
  }
  ["pointerover", "pointerdown", "focusin", "focusout"].forEach(function(t){ document.addEventListener(t, alPasar); });
  // al elegir algo cambia la descripción o se esconde el botón: se actualiza sin mover el mouse
  p.addEventListener("click", function(e){ var b = tipDe; if(b && e.isTrusted) setTimeout(function(){ if(tipDe === b) verTip(b.offsetWidth ? b : null); if(!p.isConnected) tip.remove(); }, 0); });
  pintarTextos(); setTimeout(marcar, 50);
};
