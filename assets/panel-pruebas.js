/* Mark Travels · menú de prueba (Hora, Clima y Festividades). Se descarga solo al abrirlo: 5 toques en el logo o ?pruebas=1.
   K trae las variables y funciones del clima que viven en index.html (ver abrirPanel): leer y escribir K.algo cambia el valor allá. */
window.PANEL_PRUEBAS = function(K){
  var NOMBRES = { despejado: "Despejado", pocas: "Pocas nubes", nubes: "Nubes", nublado: "Nublado", llovizna: "Llovizna", lluvia: "Lluvia", nieve: "Nieve", tormenta: "Tormenta", aurora: "Aurora boreal" };
  var FASES = [["", "La de hoy"], [.5, "Llena"], [.1, "Creciente"], [.25, "Cuarto creciente"], [.75, "Cuarto menguante"]];
  var p = document.createElement("div"); p.className = "pruebas"; p.setAttribute("role", "group"); p.setAttribute("aria-label", "Panel de pruebas");
  // Cuatro botones fijos (pedido de Leonardo, 27 dic 2026): Real, Hora, Clima y Festividades. Los tres últimos abren su grupo encima, uno a la vez.
  // Festividad nueva: agregarla en FECHAS (mes y día en que parte, clave, nombre) y en ponerEvento(). Los botones se ordenan solos por fecha.
  var FECHAS = [[917, "patrias", "Fiestas Patrias"], [1224, "navidad", "Navidad"], [1231, "nuevo", "Año nuevo"]], FIESTAS = {};
  FECHAS.sort(function(a, b){ return a[0] - b[0]; }).forEach(function(f){ FIESTAS[f[1]] = f[2]; });
  var HORAS = { dia: "Día", noche: "Noche", amanecer: "Amanecer", atardecer: "Anochecer" };
  function boton(v, txt, extra){ return '<button type="button" data-p="' + v + '"' + (extra || "") + '>' + txt + '</button>'; }
  function fila(o){ return '<div class="pruebas__fila">' + Object.keys(o).map(function(k){ return boton(k, o[k]); }).join("") + '</div>'; }
  function grupo(id, dentro){ return '<div class="pruebas__grupo" id="pr-' + id + '" hidden>' + dentro + '</div>'; }
  function abre(id, txt){ return '<button type="button" data-grupo="' + id + '" aria-expanded="false" aria-controls="pr-' + id + '"><small>' + txt + '</small><b></b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button>'; }
  var html = grupo("hora", fila(HORAS) + '<div class="pruebas__fila"><span class="pruebas__t">Luna</span>' + FASES.map(function(f){ return boton("luna", f[1], ' data-fase="' + f[0] + '"'); }).join("") + '</div>')
    + grupo("clima", fila({ despejado: NOMBRES.despejado, pocas: NOMBRES.pocas, nubes: NOMBRES.nubes, nublado: NOMBRES.nublado, llovizna: NOMBRES.llovizna, lluvia: NOMBRES.lluvia, tormenta: NOMBRES.tormenta, nieve: NOMBRES.nieve, aurora: NOMBRES.aurora })
      + '<div class="pruebas__fila"><span class="pruebas__t">Sumar</span>' + boton("viento", "Viento", ' class="es-suma"') + boton("estrellas", "Lluvia de estrellas", ' class="es-suma" title="Solo de noche y despejado"') + '</div>')
    + grupo("fiestas", fila(FIESTAS))
    + '<div class="pruebas__barra">' + boton("real", "Real") + abre("hora", "Hora") + abre("clima", "Clima") + abre("fiestas", "Festividades")
    + '<button type="button" class="pruebas__fijar" aria-label="Fijar el menú, siempre visible"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M238.15,78.54,177.46,17.86a20,20,0,0,0-28.3,0L97.2,70c-12.43-3.33-36.68-5.72-61.74,14.5a20,20,0,0,0-1.6,29.73l45.46,45.47-39.8,39.8a12,12,0,0,0,17,17l39.8-39.81,45.47,45.46A20,20,0,0,0,155.91,228c.46,0,.93,0,1.4-.05A20,20,0,0,0,171.87,220c4.69-6.23,11-16.13,14.44-28s3.45-22.88.16-33.4l51.7-51.87A20,20,0,0,0,238.15,78.54Zm-74.26,68.79a12,12,0,0,0-2.23,13.84c3.43,6.86,6.9,21-6.28,40.65L54.08,100.53c21.09-14.59,39.53-6.64,41-6a11.67,11.67,0,0,0,13.81-2.29l54.43-54.61,55,55Z"/></svg><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M235.33,104l-53.47,53.65c4.56,12.67,6.45,33.89-13.19,60A15.93,15.93,0,0,1,157,224c-.38,0-.75,0-1.13,0a16,16,0,0,1-11.32-4.69L96.29,171,53.66,213.66a8,8,0,0,1-11.32-11.32L85,159.71l-48.3-48.3A16,16,0,0,1,38,87.63c25.42-20.51,49.75-16.48,60.4-13.14L152,20.7a16,16,0,0,1,22.63,0l60.69,60.68A16,16,0,0,1,235.33,104Z"/></svg></button>'
    + '<button type="button" class="pruebas__cerrar" aria-label="Cerrar el panel de pruebas" title="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
    + '<button type="button" class="pruebas__ok" aria-label="Aplicar: dejar puesto lo elegido y ocultar el menú" title="Aplicar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div>';
  function abrirGrupo(id){
    K.$$("[data-grupo]", p).forEach(function(b){ var si = b.getAttribute("data-grupo") === id; b.setAttribute("aria-expanded", si ? "true" : "false"); K.$("#pr-" + b.getAttribute("data-grupo"), p).hidden = !si; });
  }
  p.innerHTML = html; document.body.appendChild(p); K.panelEl = p; window.PRUEBA_FIJADA = false;
  var ok = K.$(".pruebas__ok", p);
  // al abrir o cerrar un grupo cambia el alto: los contadores suben o bajan con el panel
  if(window.ResizeObserver) new ResizeObserver(function(){ if(!p.isConnected) return; if(K.cuentas) K.cuentas.style.bottom = Math.round(window.innerHeight - p.getBoundingClientRect().top + 8) + "px"; }).observe(p);
  p.addEventListener("keydown", function(e){ if(e.key === "Escape"){ var a = K.$("[aria-expanded=\"true\"]", p); if(a){ abrirGrupo(""); a.focus(); } } });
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
  // Los contadores solo recuperan la opacidad: si el submenú volviera al pasar por ellos, se correrían justo antes de apretar Lanzar ahora.
  var reabrio = "", conMouse = window.matchMedia("(hover:hover)");
  function tenue(si, ms, enMenu){
    clearTimeout(tenueT);
    function ya(){
      if(si && conMouse.matches && p.matches(":hover")) return;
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
    fijo = !fijo; try{ if(fijo) localStorage.setItem("mark-panel-fijo", "1"); else localStorage.removeItem("mark-panel-fijo"); }catch(x){}
    pintarPincho(); tenue(false, 0, true); if(!fijo) tenue(true, 5000); K.aviso(fijo ? "Menú fijo" : "Menú con transparencia");
  });
  pintarPincho(); if(!fijo) tenue(true, 3000);
  window.MODO_PRUEBA = true; K.temaSegunSol(); K.cuentaRayo();
  if(!K.aMano) p.dataset.real = "1";
  function marcar(){
    if(!p.isConnected) return;
    var c = K.esc.getAttribute("data-clima") || "despejado", real = !!p.dataset.real, h = K.esc.closest(".hero") || K.esc;
    // Con Navidad o Año nuevo encendidos (con su botón o por la fecha), Hora y Clima quedan bloqueados y muestran lo que fijan.
    // Fiestas Patrias funciona de día, de noche y con cualquier clima: no bloquea nada
    var traba = K.evento !== "patrias" && (!!K.eventoMano || (real && !!K.evento && K.fiesta > 0 && !window.TEMA_PRUEBA && K.luzMano === null));
    K.$$("button[data-p]", p).forEach(function(b){
      var v = b.getAttribute("data-p"), on = v === "real" ? real && !(K.evento && K.fiesta > 0) : (!real && v === c), esReal = false;
      if(v === "viento") on = K.vientoMano; if(v === "estrellas"){ on = K.hayLluvia() && !!K.fugazProx; b.disabled = !K.fugazProx; } if(v === "amanecer" || v === "atardecer") on = K.luzMano === v; if(v === "luna"){ var fz = b.getAttribute("data-fase"); on = K.faseMano === null ? fz === "" : fz === String(K.faseMano); }
      if(v === "dia" || v === "noche") on = K.luzMano === null && !(real && K.esc.dataset.luz) && K.doc.getAttribute("data-theme") === (v === "dia" ? "light" : "dark");
      if(FIESTAS[v]) on = K.evento === v && K.fiesta > 0;
      if((v === "pocas" || v === "nieve") && K.esc.dataset.nieveEvento) on = true;
      if(real){
        if(K.TIPOS.indexOf(v) >= 0) esReal = !!K.climaListo && v === c;
        if(v === "viento") esReal = !K.vientoMano && h.hasAttribute("data-rafaga");
        if(v === "amanecer" || v === "atardecer") esReal = K.luzMano === null && K.esc.dataset.luz === v;
      }
      b.setAttribute("aria-pressed", (on || esReal) ? "true" : "false");
    });
    // La barra muestra lo que está puesto, sin abrir el grupo
    var luz = K.luzMano || (real && K.esc.dataset.luz) || (K.doc.getAttribute("data-theme") === "light" ? "dia" : "noche"), fie = K.evento && K.fiesta > 0 ? K.evento : "";
    var valor = { hora: HORAS[luz], clima: real && !K.climaListo && !fie ? "Actual" : NOMBRES[c], fiestas: FIESTAS[fie] || "Ninguna" };
    K.$$("[data-grupo]", p).forEach(function(b){
      var g = b.getAttribute("data-grupo"); K.$("b", b).textContent = valor[g];
      b.disabled = traba && g !== "fiestas"; b.toggleAttribute("data-activo", !b.disabled && (g === "fiestas" ? !!fie : g === "hora" ? !!(window.TEMA_PRUEBA || K.luzMano || K.faseMano !== null) : !!(K.aMano || K.vientoMano || K.lluviaMano)));
      if(b.disabled && b.getAttribute("aria-expanded") === "true") abrirGrupo("");
    });
  }
  p._marcar = marcar; var marcaT = setInterval(function(){ if(!p.isConnected) clearInterval(marcaT); else marcar(); }, 2000);
  // ev: null = evento según la fecha; "" = sin evento
  function volverReal(ev){
    var habia = !!K.evento || !!ev; // al quitar una festividad, el paso a la hora real también es gradual
    p.dataset.real = "1"; K.aMano = ""; K.climaListo = false; K.eventoMano = ev; K.demoFin = 0; K.revisarEvento(); K.contar();
    K.pararHora(); window.TEMA_PRUEBA = null; K.temaSegunSol(habia);
    K.vientoMano = false; K.viento(null); if(K.lluviaMano){ K.lluviaMano = false; if(K.fugazProx) K.programarFugaz(); }
    K.faseMano = null; K.dibujarLuna(K.faseReal());
    K.poner("despejado");
    K.pedir(); marcar(); setTimeout(marcar, 1500); setTimeout(marcar, 6000);
  }
  p.addEventListener("click", function(e){
    var b = e.target.closest("button"); if(!b || b.disabled) return;
    if(b.classList.contains("pruebas__cerrar")){ K.cerrarPanel(); K.aviso("Modo clima desactivado"); return; }
    if(b === ok) return;
    if(b.hasAttribute("data-grupo") && reabrio === b.getAttribute("data-grupo")){ reabrio = ""; return; }
    if(b.hasAttribute("data-grupo")){ abrirGrupo(b.getAttribute("aria-expanded") === "true" ? "" : b.getAttribute("data-grupo")); return; }
    var v = b.getAttribute("data-p"), abierto = K.$("[aria-expanded=\"true\"]", p);
    // Al elegir una opción (o Real) el submenú se cierra. Viento y Lluvia de estrellas se suman a lo elegido: lo dejan abierto.
    if(v && v !== "viento" && v !== "estrellas"){ abrirGrupo(""); if(e.detail === 0 && abierto && v !== "real") abierto.focus(); }
    if((v === "dia" || v === "noche" || v === "luna" || v === "real") && K.luzMano){ K.pararHora(); marcar(); }
    if(v === "dia" || v === "noche"){
      p.dataset.real = ""; K.temaPrueba(v === "dia" ? "light" : "dark");
      if(v === "dia" && K.aMano === "aurora"){ K.aMano = "despejado"; K.poner(K.aMano); } /* la aurora también */
      if(v === "dia" && K.faseMano !== null){ K.faseMano = null; K.dibujarLuna(K.faseReal()); } /* la luna solo de noche */
      marcar(); return;
    }
    if(v === "patrias"){
      // Parte limpia, con la hora y el clima reales: nada de lo que se estaba viendo (aurora, lluvia, etc.) se mezcla con la festividad.
      // Como funciona de día y de noche, después se puede cambiar la hora o el clima.
      if(b.getAttribute("aria-pressed") === "true"){ if(p.dataset.real) volverReal(""); else { K.eventoMano = ""; K.revisarEvento(); marcar(); } return; }
      volverReal(v);
      return;
    }
    if(v === "navidad" || v === "nuevo"){
      // Encendido: noche con nieve (Navidad) o despejada (Año nuevo, con una muestra del contador de 20 s) y el resto de los botones bloqueado.
      // Otro toque: todo vuelve a Real, sin la festividad.
      if(b.getAttribute("aria-pressed") === "true"){ volverReal(""); return; }
      if(K.luzMano) K.pararHora(); p.dataset.real = ""; K.vientoMano = false; K.viento(null); K.faseMano = null; K.dibujarLuna(K.faseReal());
      K.lluviaMano = false; K.eventoMano = v; K.demoFin = v === "nuevo" ? Date.now() + 20000 : 0; K.aMano = v === "navidad" ? "nieve" : "despejado"; K.poner(K.aMano);
      window.TEMA_PRUEBA = "dark"; if(K.doc.getAttribute("data-theme") !== "dark") K.temaLento("dark"); K.revisarEvento(); K.actualizarFiesta(); K.contar(); marcar(); return;
    }
    // Aurora boreal y Lluvia de estrellas nunca van junto a una festividad: al elegirlas, la festividad se quita
    function sinFiesta(){ if(K.evento){ K.eventoMano = ""; K.revisarEvento(); } }
    if(v === "estrellas"){ sinFiesta(); p.dataset.real = ""; K.lluviaMano = !K.lluviaMano; K.rafagaProx = 0; K.programarFugaz(); marcar(); return; }
    if(v === "viento"){ p.dataset.real = ""; K.vientoMano = !K.vientoMano; K.viento(K.vientoMano ? 45 : null); marcar(); return; }
    if(v === "amanecer" || v === "atardecer"){
      if(K.luzMano === v){ K.pararHora(); marcar(); return; }
      p.dataset.real = ""; K.reproducirHora(v, marcar); marcar(); return;
    }
    if(v === "luna"){
      var fz = b.getAttribute("data-fase"); K.faseMano = fz === "" ? null : +fz; K.dibujarLuna(K.faseMano === null ? K.faseReal() : K.faseMano); if(K.faseMano !== null) p.dataset.real = "";
      if(K.faseMano !== null && K.doc.getAttribute("data-theme") !== "dark") K.temaPrueba("dark");
      marcar(); return;
    }
    if(v === "real"){ volverReal(""); return; } // clima y hora del momento, sin la festividad
    if(v === "aurora") sinFiesta();
    p.dataset.real = ""; K.aMano = v; K.poner(v);
    if(v === "aurora" && !K.luzMano && K.doc.getAttribute("data-theme") !== "dark"){ window.TEMA_PRUEBA = "dark"; K.temaLento("dark"); } // solo se ve de noche
    marcar();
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
  setTimeout(marcar, 50);
};
