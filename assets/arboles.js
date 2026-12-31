/*!
(c) 2026 Todos los derechos reservados. Prohibida su copia o uso sin autorización escrita.
All rights reserved. Do not copy or reuse without written permission.
Diseño y desarrollo: Leonardo Muñoz (GestixPro) https://gestixpro.cl/
Marca, fotos y videos: Mark Travels https://marktravels.cl/ Detalle: /LICENSE
*/
/* Mark Travels · árboles del camino, según la estación del año (pedido de Leonardo, 31 dic 2026). Lo descarga index.html cuando la página ya cargó; al cambiarlo, subir VA.
   Van detrás de los letreros, la van y las fotos, y delante de las montañas. Avanzan más lento que los letreros porque están más lejos. K trae lo que vive en index.html. */
window.ARBOLES = function(K){
  var esc = K.esc, quieto = K.quieto, caja = document.createElement("div"), pone = "", ve = false, fijo = null, turno = 0, alto = 0, oculto = 0;
  caja.className = "arboles"; esc.insertBefore(caja, K.$(".letrero", esc));
  var matas = document.createElement("div"); matas.className = "matas"; esc.insertBefore(matas, K.$(".letrero", esc)); // pastos y arbustos detrás de la cerca: siempre, en todos los temas, climas y festividades
  // Dos filas: la de cerca y la de lejos. v: px por segundo (los letreros van a 240); hueco: tramo vacío entre un grupo y el que sigue, en anchos de pantalla
  var FILAS = [{ v: 150, hueco: [.32, .66] }, { v: 95, hueco: [.35, .75], lejos: true }];
  // Cada estación tiene sus árboles, su protagonista y su cantidad (pedido de Leonardo, 31 dic 2026). h: tramos vacíos (más de 1 = más despejado); hojas: lo que cae o flota, cuántas por árbol.
  // Grupos: tipo y tamaño. 1 = el alto máximo, justo bajo los botones y el logo. El primer grupo es el que se ve a la izquierda en pantalla fija, y el segundo a la derecha
  var NOMBRE = { a: "alamo", s: "sauce", r: "roble", c: "copa", j: "jacaranda", u: "ciruelo", p: "palma", l: "liquidambar", m: "aromo", n: "pino" }, bolsa = [], medida = {};
  var ESTACIONES = {
    primavera: { h: 1, hojas: 4, g: [[["j", .84]], [["u", .68], ["u", .54]], [["a", 1], ["u", .6]], [["j", .78], ["u", .52]], [["s", .74]], [["u", .7]], [["j", .88]], [["u", .58], ["a", .9]]],
      cae: { u: ["#ee9dbf", "#f7c6d8"], j: ["#a48be0", "#c3b0ee"] } },
    verano: { h: .62, hojas: 1, g: [[["r", .84]], [["p", .9], ["p", .72]], [["a", .93], ["a", 1], ["a", .8]], [["s", .8], ["c", .58]], [["p", .94]], [["r", .8], ["a", 1], ["a", .88]], [["c", .6], ["a", .96]], [["p", .8], ["c", .56]]] },
    otono: { h: .9, hojas: 6, g: [[["l", .96]], [["r", .8]], [["a", 1], ["a", .88]], [["c", .66], ["l", .84]], [["s", .78]], [["c", .7], ["a", .94]], [["l", 1], ["r", .7]], [["c", .64]]],
      cae: { a: ["#e0a21e", "#f0bd3c"], s: ["#d8a72c", "#e6bf55"], r: ["#b5541f", "#cf6a26"], c: ["#ee7a20", "#d95f14"], l: ["#b3161c", "#d3302a"] } },
    invierno: { h: 1.35, hojas: 0, g: [[["r", .84]], [["m", .74]], [["n", .84], ["n", 1]], [["c", .74]], [["s", .8]], [["n", .96]], [["a", .9], ["c", .66]], [["m", .78]]] }
  };
  function azar(a, b){ return a + Math.random() * (b - a); }
  function grupo(celular){
    if(!bolsa.length) bolsa = ESTACIONES[pone].g.slice().sort(function(){ return Math.random() - .5; });
    var g = bolsa.pop(); return celular ? g.slice(0, 2) : g; // en celular, uno o dos
  }
  function src(t){ return K.raiz + "img/arboles/" + NOMBRE[t] + "-" + pone + ".webp"; }
  // Alto disponible: entre los botones (o el logo) y el camino. Nunca llegan a los textos
  function medir(){
    var suelo = K.$(".calzada", esc).getBoundingClientRect().top, tope = 0, H = esc.closest(".hero").clientHeight;
    [".hero__cta", ".ev-venta", ".emblema"].forEach(function(s){ var n = K.$(s, esc.parentNode), r = n && n.getBoundingClientRect(); if(r && r.height) tope = Math.max(tope, r.bottom - new DOMMatrix(getComputedStyle(n).transform).m42); }); // sin contar la animación de entrada de los textos
    var libre = suelo - tope - 14, h = Math.min(libre, esc.clientWidth > 860 ? 440 : Math.max(118, Math.min(H * .238, 236))); // en computador, hasta el máximo
    alto = Math.round(h); return h;
  }
  function plantar(f, x){ // x: dónde parte el grupo, en px; sin x, entra por la derecha
    var W = esc.clientWidth, cel = W <= 860, d = document.createElement("div"), h = f.lejos ? .66 : 1;
    d.className = "arb" + (f.lejos ? " arb--lejos" : ""); d._h = alto; d.style.setProperty("--ah", alto + "px"); // cada grupo conserva su alto hasta salir: los que ya se ven nunca cambian de tamaño
    grupo(cel).forEach(function(t, i){
      var s = document.createElement("span"), m = new Image(); m.alt = ""; m.src = src(t[0]); m.dataset.t = t[0]; s.className = "arb__" + t[0]; s.style.setProperty("--k", (t[1] * h * azar(.95, 1)).toFixed(3)); if(medida[m.src]) s.style.aspectRatio = medida[m.src];
      if(i) s.style.marginLeft = "calc(var(--ah) * " + azar(-.06, .1).toFixed(3) + ")"; if(Math.random() < .5) m.style.transform = "scaleX(-1)";
      s.appendChild(m); var E = ESTACIONES[pone], col = E.cae && E.cae[t[0]]; if(!f.lejos && (col || pone === "verano")) for(var n = 0; n < E.hojas; n++){ // hojas en otoño, pétalos en primavera y semillas que flotan en verano. Solo en Tema real
        var e = document.createElement("i"); if(col) e.style.background = col[n % 2]; e.style.cssText += ";--x:" + Math.round(azar(8, 88)) + "%;--y:" + azar(.4, .8).toFixed(2) + ";--t:" + azar(col ? 4 : 9, col ? 7 : 13).toFixed(1) + "s;--d:-" + azar(0, 9).toFixed(1) + "s;--g:" + Math.round(azar(0, 360)) + "deg"; s.appendChild(e);
      }
      d.appendChild(s);
    });
    caja.appendChild(d); f.ult = d; var w = d.offsetWidth, largo = W + w + 120, seg = largo / f.v;
    if(quieto.matches) d.style.transform = "translate3d(" + Math.round(x) + "px,0,0)";
    else { d.style.animation = "al-paso " + seg.toFixed(2) + "s linear " + (x === undefined ? 0 : -(W + 60 - x) / f.v).toFixed(2) + "s both"; d.addEventListener("animationend", function(e){ if(e.target === d) d.remove(); }); }
    f.sig = azar(f.hueco[0], f.hueco[1]) * Math.max(W, 520) * ESTACIONES[pone].h * (K.fiesta() ? 1.8 : 1);
    return w;
  }
  function llenar(){ // al partir, el camino ya tiene árboles
    caja.textContent = ""; fijo = quieto.matches; var W = esc.clientWidth; FILAS.forEach(function(f){ f.ult = null; });
    if(fijo){ var g = ESTACIONES[pone].g; bolsa = [g[1], g[0]]; plantar(FILAS[0], W <= 860 ? 6 : W * .015); if(W > 860) plantar(FILAS[0], W * .84); return; }
    FILAS.forEach(function(f, i){ if(!toca(f)) return; for(var x = W * (i ? .3 : .02), n = 0; x < W && n < 6; n++) x += plantar(f, x) + f.sig; });
  }
  function toca(f){ return !f.lejos || !K.fiesta() && esc.clientWidth > 860; } // en festividades y en celular, solo la fila de cerca
  function mostrar(si){ ve = si; caja.classList.toggle("ve", si); }
  function ponerMatas(e){
    if(matas.dataset.pide === e) return; matas.dataset.pide = e;
    var m = new Image(); m.onload = function(){ if(matas.dataset.pide !== e) return; var vieja = matas.firstChild, d = document.createElement("i"); d.style.backgroundImage = "url(" + m.src + ")"; matas.appendChild(d); void d.offsetWidth; d.className = "ve"; if(vieja) setTimeout(function(){ vieja.remove(); }, 1300); };
    m.src = K.raiz + "img/arboles/matas-" + e + ".webp";
  }
  function revisar(){
    ponerMatas(K.estacion());
    var e = K.estacion(), hay = K.hay() && medir() >= 74;
    if(!hay || quieto.matches && K.fiesta()){ if(ve) mostrar(false); return; }
    if(e !== pone || fijo !== quieto.matches || !ve && !caja.firstChild){ // cambia la estación: se funden, cambian y vuelven
      var yo = ++turno, espera = ve ? 620 : 0; pone = e; fijo = quieto.matches; mostrar(false); bolsa = [];
      var T = Object.keys(ESTACIONES[e].g.reduce(function(o, g){ g.forEach(function(t){ o[t[0]] = 1; }); return o; }, {})), faltan = T.length; function lista(){ if(--faltan || yo !== turno) return; setTimeout(function(){ if(yo !== turno) return; caja.dataset.estacion = e; llenar(); void caja.offsetWidth; caja.dataset.lista = e; mostrar(K.hay()); }, espera); }
      T.forEach(function(t){ var m = new Image(); m.onload = function(){ medida[m.src] = m.naturalWidth + "/" + m.naturalHeight; lista(); }; m.onerror = lista; m.src = src(t); }); return;
    }
    if(ve && [].some.call(caja.children, function(n){ return n._h > alto + 3; })){ pone = ""; revisar(); return; } // ahora caben menos altos: se funden y vuelven a su medida
    if(!ve && caja.dataset.lista === e) mostrar(true);
  }
  // Cada 400 ms mira si ya hay espacio para el grupo que sigue
  setInterval(function(){
    if(!ve || fijo || K.parado() || document.hidden || esc.closest(".hero").classList.contains("quieta")) return;
    var der = esc.getBoundingClientRect().right;
    FILAS.forEach(function(f){ if(toca(f) && (!f.ult || !f.ult.isConnected || der - f.ult.getBoundingClientRect().right > f.sig)) plantar(f); });
  }, 400);
  var t = 0; function luego(){ clearTimeout(t); t = setTimeout(revisar, 120); }
  new MutationObserver(luego).observe(esc, { attributes: true, attributeFilter: ["data-clima", "data-evento", "data-fiesta"] });
  document.addEventListener("mt-fija", function(){ fijo = null; luego(); }); window.addEventListener("resize", function(){ if(fijo) fijo = null; luego(); });
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ oculto = Date.now(); return; } if(ve && !fijo && !K.parado() && Date.now() - oculto > 5000) llenar(); }); // al volver a la pestaña, el camino ya tiene árboles
  setInterval(function(){ if(!document.hidden) revisar(); }, 60000); // por si cambia la estación con la página abierta
  revisar(); return { revisar: revisar };
};
