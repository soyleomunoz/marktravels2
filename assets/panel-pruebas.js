/* Mark Travels · menú de prueba (Hora, Clima y Festividades). Se descarga solo al abrirlo: 5 toques en el logo o ?pruebas=1.
   K trae las variables y funciones del clima que viven en index.html (ver abrirPanel): leer y escribir K.algo cambia el valor allá. */
window.PANEL_PRUEBAS = function(K){
  var NOMBRES = { despejado: "Despejado", pocas: "Pocas nubes", nubes: "Nubes", nublado: "Nublado", llovizna: "Llovizna", lluvia: "Lluvia", nieve: "Nieve", tormenta: "Tormenta", aurora: "Aurora boreal", constelaciones: "Constelaciones" };
  function nocturno(v){ return v === "aurora" || v === "constelaciones"; } // climas que solo existen de noche y solo en este menú
  // Con Constelaciones puesto, la fila "Ver" elige qué mostrar en el cielo (pedido de Leonardo, 28 dic 2026)
  var VISTAS = { todo: "Todo", constelaciones: "Constelaciones", planetas: "Planetas", via: "Vía Láctea", andromeda: "Andrómeda" };
  var FASES = [["", "La de hoy"], [.5, "Llena"], [.1, "Creciente"], [.25, "Cuarto creciente"], [.75, "Cuarto menguante"]];
  var p = document.createElement("div"); p.className = "pruebas"; p.setAttribute("role", "group"); p.setAttribute("aria-label", "Easter Egg");
  // Cuatro botones fijos (pedido de Leonardo, 27 dic 2026): Real, Hora, Clima y Festividades. Los tres últimos abren su grupo encima, uno a la vez.
  // Festividad nueva: agregarla en FECHAS (mes y día en que parte, clave, nombre) y en ponerEvento(). Los botones se ordenan solos por fecha.
  var FECHAS = [[213, "valentin", "San Valentín"], [917, "patrias", "Fiestas Patrias"], [1224, "navidad", "Navidad"], [1231, "nuevo", "Año nuevo"]], FIESTAS = {};
  FECHAS.sort(function(a, b){ return a[0] - b[0]; }).forEach(function(f){ FIESTAS[f[1]] = f[2]; });
  // km/h de cada botón. Marcado: el que está soplando, real o elegido (suave desde 9 km/h, cuando se empieza a ver; fuerte desde 20).
  var VIENTOS = { suave: 14, fuerte: 45 };
  function nivelViento(){ var x = (parseFloat(K.esc.style.getPropertyValue("--viento")) - 1) * 12 + 5; return x >= 19.9 ? "fuerte" : x >= 8.6 ? "suave" : ""; }
  var HORAS = { dia: "Día", noche: "Noche", amanecer: "Amanecer", atardecer: "Anochecer" };
  function boton(v, txt, extra){ return '<button type="button" data-p="' + v + '"' + (extra || "") + '>' + txt + '</button>'; }
  function fila(o){ return '<div class="pruebas__fila">' + Object.keys(o).map(function(k){ return boton(k, o[k]); }).join("") + '</div>'; }
  function grupo(id, dentro){ return '<div class="pruebas__grupo" id="pr-' + id + '" hidden>' + dentro + '</div>'; }
  function abre(id, txt){ return '<button type="button" data-grupo="' + id + '" aria-expanded="false" aria-controls="pr-' + id + '"><small>' + txt + '</small><b></b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button>'; }
  var html = grupo("hora", fila(HORAS) + '<div class="pruebas__fila"><span class="pruebas__t">Luna</span>' + FASES.map(function(f){ return boton("luna", f[1], ' data-fase="' + f[0] + '"'); }).join("") + '</div>')
    + grupo("clima", fila({ despejado: NOMBRES.despejado, pocas: NOMBRES.pocas, nubes: NOMBRES.nubes, nublado: NOMBRES.nublado, llovizna: NOMBRES.llovizna, lluvia: NOMBRES.lluvia, tormenta: NOMBRES.tormenta, nieve: NOMBRES.nieve, aurora: NOMBRES.aurora, constelaciones: NOMBRES.constelaciones })
      + '<div class="pruebas__fila" data-vistas hidden><span class="pruebas__t">Ver</span>' + Object.keys(VISTAS).map(function(k){ return '<button type="button" data-ver="' + k + '">' + VISTAS[k] + '</button>'; }).join("") + '</div>'
      + '<div class="pruebas__fila"><span class="pruebas__t">Sumar</span>' + boton("suave", "Viento suave", ' class="es-suma"') + boton("fuerte", "Viento fuerte", ' class="es-suma"') + boton("fugaz", "Estrella fugaz", ' class="es-suma"') + boton("estrellas", "Lluvia de estrellas", ' class="es-suma"') + '</div>')
    + grupo("fiestas", fila(FIESTAS))
    // Tres secciones (pedido de Leonardo, 27 dic 2026): pincho y mover | opciones | cerrar y aplicar
    + '<div class="pruebas__barra"><div class="pruebas__lado"><button type="button" class="pruebas__fijar" aria-label="Fijar el menú, siempre visible"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M238.15,78.54,177.46,17.86a20,20,0,0,0-28.3,0L97.2,70c-12.43-3.33-36.68-5.72-61.74,14.5a20,20,0,0,0-1.6,29.73l45.46,45.47-39.8,39.8a12,12,0,0,0,17,17l39.8-39.81,45.47,45.46A20,20,0,0,0,155.91,228c.46,0,.93,0,1.4-.05A20,20,0,0,0,171.87,220c4.69-6.23,11-16.13,14.44-28s3.45-22.88.16-33.4l51.7-51.87A20,20,0,0,0,238.15,78.54Zm-74.26,68.79a12,12,0,0,0-2.23,13.84c3.43,6.86,6.9,21-6.28,40.65L54.08,100.53c21.09-14.59,39.53-6.64,41-6a11.67,11.67,0,0,0,13.81-2.29l54.43-54.61,55,55Z"/></svg><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M235.33,104l-53.47,53.65c4.56,12.67,6.45,33.89-13.19,60A15.93,15.93,0,0,1,157,224c-.38,0-.75,0-1.13,0a16,16,0,0,1-11.32-4.69L96.29,171,53.66,213.66a8,8,0,0,1-11.32-11.32L85,159.71l-48.3-48.3A16,16,0,0,1,38,87.63c25.42-20.51,49.75-16.48,60.4-13.14L152,20.7a16,16,0,0,1,22.63,0l60.69,60.68A16,16,0,0,1,235.33,104Z"/></svg></button>'
    + '<button type="button" class="pruebas__mover" aria-label="Mover el menú: arrástralo o usa las flechas del teclado" title="Mover"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M87.51,64.49a12,12,0,0,1,0-17l32-32a12,12,0,0,1,17,0l32,32a12,12,0,0,1-17,17L140,53V96a12,12,0,0,1-24,0V53L104.49,64.49A12,12,0,0,1,87.51,64.49Zm64,127L140,203V160a12,12,0,0,0-24,0v43l-11.51-11.52a12,12,0,0,0-17,17l32,32a12,12,0,0,0,17,0l32-32a12,12,0,0,0-17-17Zm89-72-32-32a12,12,0,0,0-17,17L203,116H160a12,12,0,0,0,0,24h43l-11.52,11.51a12,12,0,0,0,17,17l32-32A12,12,0,0,0,240.49,119.51ZM53,140H96a12,12,0,0,0,0-24H53l11.52-11.51a12,12,0,1,0-17-17l-32,32a12,12,0,0,0,0,17l32,32a12,12,0,1,0,17-17Z"/></svg></button>'
    + '<button type="button" class="pruebas__volver" aria-label="Volver el menú a su lugar" title="Volver a su lugar" hidden><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z"/></svg></button></div>'
    // Accesos rápidos (pedido de Leonardo, 28 dic 2026): día o noche de un toque, y despejar la pantalla (logo grande, textos y botones del inicio) o devolver todo
    + '<i class="pruebas__sep"></i><div class="pruebas__lado pruebas__rapido"><button type="button" class="pruebas__dn" role="switch" aria-label="Noche" aria-checked="false"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm8,24a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"/></svg><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M235.54,150.21a104.84,104.84,0,0,1-37,52.91A104,104,0,0,1,32,120,103.09,103.09,0,0,1,52.88,57.48a104.84,104.84,0,0,1,52.91-37,8,8,0,0,1,10,10,88.08,88.08,0,0,0,109.8,109.8,8,8,0,0,1,10,10Z"/></svg></button>'
    + '<button type="button" class="pruebas__txt" aria-pressed="false"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M237.24,213.21C216.12,203,204,180.64,204,152V134.73a19.94,19.94,0,0,0-12.62-18.59l-24.86-9.81a4,4,0,0,1-2.26-5.14l21.33-53A32,32,0,0,0,167.17,6,32.13,32.13,0,0,0,126.25,24.2l-.07.18-21,53.09a3.94,3.94,0,0,1-2.14,2.2,3.89,3.89,0,0,1-3,.06L74.6,69.43A19.89,19.89,0,0,0,52.87,74C31.06,96.43,20,122.68,20,152a115.46,115.46,0,0,0,32.29,80.3A12,12,0,0,0,61,236H232a12,12,0,0,0,5.24-22.79ZM68.19,92.73,91.06,102A28,28,0,0,0,127.5,86.31l20.95-53a8.32,8.32,0,0,1,10.33-4.81,8,8,0,0,1,4.61,10.57,1.17,1.17,0,0,0,0,.11L142,92.29a28.05,28.05,0,0,0,15.68,36.33L180,137.45V152c0,1,0,2.07.05,3.1l-122.44-49A101.91,101.91,0,0,1,68.19,92.73ZM116.74,212a83.73,83.73,0,0,1-22.09-39,12,12,0,0,0-23.25,6,110.27,110.27,0,0,0,14.49,33H66.25A91.53,91.53,0,0,1,44,152a84,84,0,0,1,3.41-24.11l136.67,54.66A86.58,86.58,0,0,0,198.66,212Z"/></svg></button></div>'
    + '<i class="pruebas__sep"></i><div class="pruebas__medio">' + boton("real", "Real") + abre("hora", "Hora") + abre("clima", "Clima") + abre("fiestas", "Festividades") + '</div>'
    + '<i class="pruebas__sep"></i><div class="pruebas__lado"><button type="button" class="pruebas__cerrar" aria-label="Cerrar el Easter Egg" title="Cerrar (Esc)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
    + '<button type="button" class="pruebas__ok" aria-label="Aplicar: dejar puesto lo elegido y ocultar el menú" title="Aplicar (Enter)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div></div>';
  function abrirGrupo(id){
    K.$$("[data-grupo]", p).forEach(function(b){ var si = b.getAttribute("data-grupo") === id; b.setAttribute("aria-expanded", si ? "true" : "false"); K.$("#pr-" + b.getAttribute("data-grupo"), p).hidden = !si; });
  }
  p.innerHTML = html; document.body.appendChild(p); K.panelEl = p; window.PRUEBA_FIJADA = false;
  var ok = K.$(".pruebas__ok", p), dn = K.$(".pruebas__dn", p), txt = K.$(".pruebas__txt", p), cieloDeNoche = "";
  // Despejar: solo esconde el logo grande, los textos y los botones (clase sin-textos en <html>), sin mover nada. Vuelven con otro toque, al cerrar el menú o al recargar; con el visto verde quedan como estén
  function pintarTextos(){ var no = K.doc.classList.contains("sin-textos"), t = no ? "Volver a poner el logo, los textos y los botones" : "Despejar la pantalla: sin logo, textos ni botones"; txt.setAttribute("aria-pressed", no ? "true" : "false"); txt.setAttribute("aria-label", t); txt.title = t; }
  txt.addEventListener("click", function(){ K.doc.classList.toggle("sin-textos"); usado = true; pintarTextos(); });
  // Día o noche: hace lo mismo que Hora > Día o Noche. La aurora y las constelaciones no existen de día: al volver a la noche, vuelven
  dn.addEventListener("click", function(){
    var noche = K.doc.getAttribute("data-theme") === "dark", antes = nocturno(K.aMano) ? K.aMano : "";
    K.$('[data-p="' + (noche ? "dia" : "noche") + '"]', p).click();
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
  var barra = K.$(".pruebas__barra", p), mover = K.$(".pruebas__mover", p), volver = K.$(".pruebas__volver", p), pos = null, arrastre = null;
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
    if(e.button) return; var c = centro(); arrastre = { dx: e.clientX - c.x, dy: e.clientY - c.y, antes: !!pos, x: e.clientX, y: e.clientY, ya: false };
    try{ mover.setPointerCapture(e.pointerId); }catch(x){}
  });
  mover.addEventListener("pointermove", function(e){
    if(!arrastre) return;
    if(!arrastre.ya){ if(Math.abs(e.clientX - arrastre.x) + Math.abs(e.clientY - arrastre.y) < 5) return; arrastre.ya = true; p.classList.add("moviendo"); }
    ponerEn(e.clientX - arrastre.dx, e.clientY - arrastre.dy);
  });
  ["pointerup", "pointercancel"].forEach(function(t){ mover.addEventListener(t, function(){ if(!arrastre) return; var ya = arrastre.ya; arrastre = null; p.classList.remove("moviendo"); if(ya) soltar(); }); });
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
  function pintarPincho(){ var t = fijo ? "Menú fijo: tocar para activar la transparencia" : "Fijar el menú, siempre visible"; pincho.setAttribute("aria-pressed", fijo ? "true" : "false"); pincho.setAttribute("aria-label", t); pincho.title = t; }
  pincho.addEventListener("click", function(){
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
      if(VIENTOS[v]) on = !fijoT && nivelViento() === v; if(v === "estrellas" || v === "fugaz"){ on = !!K.fugazProx && K.hayLluvia() === (v === "estrellas"); b.setAttribute("aria-disabled", fijoT || K.puedeFugaz() ? "false" : "true"); } if(v === "amanecer" || v === "atardecer") on = K.luzMano === v; if(v === "luna"){ var fz = b.getAttribute("data-fase"); on = K.faseMano === null ? fz === "" : fz === String(K.faseMano); }
      if(v === "dia" || v === "noche") on = K.luzMano === null && !(real && K.esc.dataset.luz) && K.doc.getAttribute("data-theme") === (v === "dia" ? "light" : "dark");
      if(FIESTAS[v]) on = K.evento === v && K.fiesta > 0;
      if((v === "pocas" || v === "nieve") && K.esc.dataset.nieveEvento) on = true;
      if(real){
        if(K.TIPOS.indexOf(v) >= 0) esReal = !!K.climaListo && v === c;
        if(v === "amanecer" || v === "atardecer") esReal = K.luzMano === null && K.esc.dataset.luz === v;
      }
      b.setAttribute("aria-pressed", (on || esReal) ? "true" : "false");
    });
    K.$("[data-vistas]", p).hidden = fijoT || c !== "constelaciones"; K.$$("[data-ver]", p).forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-ver") === K.cieloVista ? "true" : "false"); });
    var osc = K.doc.getAttribute("data-theme") === "dark"; dn.setAttribute("aria-checked", osc ? "true" : "false"); dn.title = osc ? "Pasar a día" : "Pasar a noche"; dn.disabled = traba;
    // El primer botón de la barra dice qué se está viendo: Real, Simulado, Claro u Oscuro. Tocarlo alterna entre Real y lo último que había puesto
    if(fijoT) memoria = { fijo: K.doc.getAttribute("data-theme") };
    var bR = K.$('[data-p="real"]', p), tR = sim ? "Simulado" : !fijoT ? "Real" : K.doc.getAttribute("data-theme") === "light" ? "Claro" : "Oscuro"; if(bR.textContent !== tR) bR.textContent = tR;
    bR.title = sim || fijoT ? "Volver a lo real" : !memoria ? "" : !memoria.fijo ? "Volver a lo simulado" : memoria.fijo === "light" ? "Volver al tema claro" : "Volver al tema oscuro";
    // La barra muestra lo que está puesto, sin abrir el grupo
    var luz = K.luzMano || (real && K.esc.dataset.luz) || (K.doc.getAttribute("data-theme") === "light" ? "dia" : "noche"), fie = K.evento && K.fiesta > 0 ? K.evento : "";
    var valor = { hora: HORAS[luz], clima: fijoT ? "Sin clima" : real && !K.climaListo && !fie ? "Actual" : c === "constelaciones" && K.cieloVista !== "todo" ? VISTAS[K.cieloVista] : NOMBRES[c], fiestas: FIESTAS[fie] || "Ninguna" };
    K.$$("[data-grupo]", p).forEach(function(b){
      var g = b.getAttribute("data-grupo"); K.$("b", b).textContent = valor[g];
      b.disabled = traba && g !== "fiestas"; b.toggleAttribute("data-activo", !b.disabled && (g === "fiestas" ? !!fie : g === "hora" ? !!(window.TEMA_PRUEBA || K.luzMano || K.faseMano !== null) : !!(K.aMano || K.vientoMano || K.lluviaMano)));
      if(b.disabled && b.getAttribute("aria-expanded") === "true") abrirGrupo("");
    });
  }
  p._marcar = marcar; var marcaT = setInterval(function(){ if(!p.isConnected) clearInterval(marcaT); else { marcar(); recordar(); } }, 2000);
  // Lo último que no era real: lo simulado, o el tema claro u oscuro fijo ({ fijo: "light" | "dark" }, lo anota marcar()). El primer botón lo vuelve a poner. Dura mientras el menú esté abierto.
  var memoria = null;
  function simulando(){ return K.doc.hasAttribute("data-simulado"); }
  function recordar(){
    var t = null; try{ t = localStorage.getItem("mark-tema"); }catch(x){}
    if(simulando()) memoria = { guardado: t, real: p.dataset.real, clima: K.aMano, vista: K.cieloVista, viento: K.vientoMano, luna: K.faseMano, luz: K.luzMano, tema: window.TEMA_PRUEBA, evento: K.eventoMano, fugazNo: K.fugazNo, lluvia: K.lluviaMano };
  }
  function volverSimulado(){
    var m = memoria; p.dataset.real = m.real;
    if(m.guardado){ window.MODO_PRUEBA = true; try{ localStorage.setItem("mark-tema", m.guardado); }catch(x){} } // al cerrar con la X vuelve el tema fijo que había antes de simular
    K.vientoMano = m.viento; if(m.viento) K.viento(VIENTOS[m.viento] || 0);
    K.faseMano = m.luna; K.dibujarLuna(m.luna === null ? K.faseReal() : m.luna);
    K.cieloVista = m.vista; K.aMano = m.clima; if(m.clima) K.poner(m.clima);
    K.eventoMano = m.evento; K.demoFin = m.evento === "nuevo" ? Date.now() + 20000 : 0;
    if(m.tema && !m.luz){ if(m.evento && K.doc.getAttribute("data-theme") !== m.tema){ window.TEMA_PRUEBA = m.tema; K.temaLento(m.tema); } else K.temaPrueba(m.tema); }
    K.revisarEvento(); K.actualizarFiesta(); K.contar();
    if(m.luz) K.reproducirHora(m.luz, marcar);
    K.fugazNo = m.fugazNo; K.lluviaMano = m.lluvia; K.revisarFugaz(); if(m.lluvia !== null && K.fugazProx) K.programarFugaz();
    marcar();
  }
  // La estrella fugaz viene activada mientras sea de noche y esté despejado, hasta que se apague
  function estrellasPorDefecto(){
    var lluvia = K.lluviaMano !== null; K.fugazNo = K.lluviaMano = null;
    setTimeout(function(){ K.revisarFugaz(); if(lluvia && K.fugazProx) K.programarFugaz(); if(p.isConnected) marcar(); }, 0);
  }
  // ev: null = evento según la fecha; "" = sin evento
  // conHora: conserva lo que se está viendo, día o noche y la luna; solo el clima vuelve a lo real
  function sinHoy(){ return K.eventoPorFecha() ? "" : null; } // al apagar una festividad: en su fecha, quitarla es simular; en otra fecha, es volver a lo real
  function volverReal(ev, conHora){
    var vista = K.doc.getAttribute("data-theme"), fase = conHora ? K.faseMano : null, sol = window.TEMA_SOL ? window.TEMA_SOL(Date.now()).tema : vista;
    var tema = conHora && (vista !== sol || fase !== null) ? vista : null;
    var habia = !!K.evento || !!ev; // al quitar una festividad, el paso a la hora real también es gradual
    p.dataset.real = tema ? "" : "1"; K.aMano = ""; K.climaListo = false; K.eventoMano = ev; K.demoFin = 0; K.revisarEvento(); K.contar();
    window.TEMA_PRUEBA = tema; K.pararHora(); if(!tema) K.temaSegunSol(habia);
    K.vientoMano = false; K.viento(null); estrellasPorDefecto();
    K.faseMano = fase; K.dibujarLuna(fase === null ? K.faseReal() : fase);
    K.poner("despejado");
    K.pedir(); marcar(); setTimeout(marcar, 1500); setTimeout(marcar, 6000);
  }
  p.addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b || b.disabled) return;
    if(b.classList.contains("pruebas__cerrar")){ K.cerrarPanel(); K.aviso("Easter Egg Desactivado"); return; }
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
    var esEstrella = v === "estrellas" || v === "fugaz";
    var eraFijo = temaFijo(), prendido = b.getAttribute("aria-pressed") === "true"; if(v && v !== "real") probarReal();
    if(esEstrella && !K.puedeFugaz()){ if(eraFijo){ window.MODO_PRUEBA = false; window.TEMA_PRUEBA = null; K.temaSegunSol(); } K.aviso(K.doc.classList.contains("pausa") ? "Animaciones en pausa" : "Solo de noche y despejado"); return; }
    if(v) usado = true;
    var sigue = nocturno(K.aMano) && (v === "noche" || v === "luna"); // con aurora o constelaciones, cambiar la luna no quita las estrellas elegidas
    if(v && !esEstrella && !VIENTOS[v] && !FIESTAS[v] && !sigue) estrellasPorDefecto(); // al elegir hora o clima vuelve la estrella fugaz, si se dan las condiciones
    if(v && !VIENTOS[v] && !esEstrella && v !== "constelaciones"){ /* Constelaciones lo deja abierto: aparece la fila Ver */ abrirGrupo(""); if(e.detail === 0 && abierto && v !== "real") abierto.focus(); }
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
      estrellasPorDefecto(); K.eventoMano = v; K.demoFin = v === "nuevo" ? Date.now() + 20000 : 0; K.aMano = v === "navidad" ? "nieve" : "despejado"; K.poner(K.aMano);
      window.TEMA_PRUEBA = "dark"; if(K.doc.getAttribute("data-theme") !== "dark") K.temaLento("dark"); K.revisarEvento(); K.actualizarFiesta(); K.contar(); marcar(); return;
    }
    // Aurora boreal, Constelaciones y Lluvia de estrellas nunca van junto a una festividad: al elegirlas, la festividad se quita
    function sinFiesta(){ if(K.evento){ K.eventoMano = ""; K.revisarEvento(); } }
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
      var fz = b.getAttribute("data-fase"); K.faseMano = fz === "" ? null : +fz; K.dibujarLuna(K.faseMano === null ? K.faseReal() : K.faseMano); if(K.faseMano !== null) p.dataset.real = "";
      if(K.faseMano !== null && K.doc.getAttribute("data-theme") !== "dark") K.temaPrueba("dark");
      marcar(); return;
    }
    if(nocturno(v)) sinFiesta();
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
  pintarTextos(); setTimeout(marcar, 50);
};
