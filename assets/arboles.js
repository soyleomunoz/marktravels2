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
  var NOMBRE = { a: "alamo", s: "sauce", r: "roble", c: "copa", j: "jacaranda", u: "ciruelo", p: "palma", l: "liquidambar", m: "aromo", n: "pino" }, bolsa = [], medida = {}, fotos = {};
  var ESTACIONES = {
    primavera: { h: 1, hojas: 4, g: [[["j", .84]], [["u", .68], ["u", .54]], [["a", 1], ["u", .6]], [["j", .78], ["u", .52]], [["s", .74]], [["u", .7]], [["j", .88]], [["u", .58], ["a", .9]]],
      cae: { u: ["#ee9dbf", "#f7c6d8"], j: ["#a48be0", "#c3b0ee"] } },
    verano: { h: .62, hojas: 1, g: [[["r", .84]], [["p", .9], ["p", .72]], [["a", .93], ["a", 1], ["a", .8]], [["s", .8], ["c", .58]], [["p", .94]], [["r", .8], ["a", 1], ["a", .88]], [["c", .6], ["a", .96]], [["p", .8], ["c", .56]]] },
    otono: { h: .9, hojas: 6, g: [[["l", .96]], [["r", .8]], [["a", 1], ["a", .88]], [["c", .66], ["l", .84]], [["s", .78]], [["c", .7], ["a", .94]], [["l", 1], ["r", .7]], [["c", .64]]],
      cae: { a: ["#e0a21e", "#f0bd3c"], s: ["#d8a72c", "#e6bf55"], r: ["#b5541f", "#cf6a26"], c: ["#ee7a20", "#d95f14"], l: ["#b3161c", "#d3302a"] } },
    invierno: { h: 1.35, hojas: 0, g: [[["r", .84]], [["m", .74]], [["n", .84], ["n", 1]], [["c", .74]], [["s", .8]], [["n", .96]], [["a", .9], ["c", .66]], [["m", .78]]] }
  };
  // iPhone y Safari sueltan de la memoria las fotos en movimiento y las vuelven a cargar cuando entra algo nuevo al camino: por un instante desaparecía toda la vegetación (captura de Leonardo, 31 dic 2026).
  // Ahí árboles y arbustos se pintan en dos lienzos quietos, con las imágenes ya listas. En los demás navegadores siguen como elementos animados. Para revisar en otro navegador: ?lienzo=1 (0 lo apaga)
  var pide = /[?&]lienzo=(0|1)/.exec(location.search), LZ = pide ? pide[1] === "1" : /apple/i.test(navigator.vendor || ""), grupos = [], listas = {}, reloj = 0, antes = 0, pasto = null, viejo = null, firma = "", oscuro = null;
  var DPR = Math.min(window.devicePixelRatio || 1, 3), cA = LZ && lienzo(caja), cM = LZ && lienzo(matas);
  function lienzo(donde){ var c = document.createElement("canvas"); c.className = "lz"; donde.appendChild(c); return c; }
  function lista(m, w, h, negro){ // copia de la imagen al tamaño exacto en que se ve, una sola vez
    var k = m.src + "|" + w + "|" + h + "|" + (negro || 0); if(listas[k]) return listas[k];
    var c = document.createElement("canvas"), x = c.getContext("2d"); c.width = Math.max(1, w); c.height = Math.max(1, h); x.imageSmoothingQuality = "high"; x.drawImage(m, 0, 0, c.width, c.height);
    if(negro){ x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(8,12,18," + negro + ")"; x.fillRect(0, 0, c.width, c.height); }
    return listas[k] = c;
  }
  function lugar(g){ return g.x - g.v * (reloj - g.t0); } // dónde va el grupo, en px
  function ajustar(c, w, h){ w = Math.round(w * DPR); h = Math.round(h * DPR); if(c.width !== w || c.height !== h){ c.width = w; c.height = h; return true; } }
  function hoja(x, s, h, real){ // el mismo recorrido que hoja-cae y semilla en index.html
    var p = ((reloj + s.d) / s.t) % 1, dy, dx, op, g = 0, y0 = -h * s.y;
    if(s.col){ dx = -52 * p; dy = y0 * (1 - p); op = p < .1 ? p * 10 : p > .88 ? (1 - p) / .12 : 1; g = s.g + p * 400; }
    else { dx = -104 * p; dy = y0 * .5 - Math.sin(p * 3.14) * 26; op = (p < .15 ? p / .15 : p > .85 ? (1 - p) / .15 : 1) * .9; }
    x.save(); x.globalAlpha = op; x.translate(s.x + dx, dy); x.fillStyle = s.col || "#fff"; x.beginPath();
    if(s.col){ x.rotate(g * Math.PI / 180); x.ellipse(0, 0, 3.8, 2.1, 0, 0, 7); } else x.arc(0, 0, 1.2, 0, 7);
    x.fill(); if(!s.col){ x.globalAlpha = op * .35; x.beginPath(); x.arc(0, 0, 2.7, 0, 7); x.fill(); } x.restore();
  }
  function pintar(){
    var W = esc.clientWidth, H = matas.clientHeight, noche = document.documentElement.getAttribute("data-theme") === "dark" ? 1 : 0, real = document.documentElement.getAttribute("data-modo") === "real", x, w, m;
    oscuro = oscuro === null ? noche : oscuro + Math.max(-.02, Math.min(.02, noche - oscuro));
    // Arbustos: se repiten a lo ancho; al cambiar la estación, la franja vieja y la nueva se funden
    ajustar(cM, W, H); x = cM.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cM.width, cM.height);
    [viejo, pasto].forEach(function(f){
      if(!f) return; w = Math.round(H * 18.1034 * DPR); m = lista(f.m, w, cM.height);
      x.globalAlpha = f === pasto ? Math.min(1, f.a) : 1; for(var p = -Math.round((reloj * H * 18.1034 / 7.8 * DPR) % w); p < cM.width; p += w) x.drawImage(m, p, 0);
    }); x.globalAlpha = 1;
    // Árboles: primero la fila de lejos
    var alt = Math.max(alto, 1); grupos.forEach(function(g){ alt = Math.max(alt, g._h); }); alt += 14; ajustar(cA, W, alt); cA.style.height = alt + "px"; x = cA.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cA.width, cA.height);
    grupos.slice().sort(function(a, b){ return (b.lejos ? 1 : 0) - (a.lejos ? 1 : 0); }).forEach(function(g){
      var gx = lugar(g); if(gx > W + 60 || gx + g.w < -120) return;
      g.arb.forEach(function(s){
        var aw = Math.round(s.w * DPR), ah = Math.round(s.h * DPR), px = Math.round((gx + s.x) * DPR), py = cA.height - ah - (g.lejos ? Math.round(9 * DPR) : 0);
        x.setTransform(s.gira ? -1 : 1, 0, 0, 1, s.gira ? px + aw : px, py); x.globalAlpha = g.lejos ? .8 : 1; x.drawImage(lista(s.m, aw, ah), 0, 0);
        if(g.lejos && oscuro > 0){ x.globalAlpha = .8 * oscuro; x.drawImage(lista(s.m, aw, ah, .34), 0, 0); }
        x.globalAlpha = 1; if(real) s.hojas.forEach(function(e){ x.setTransform(DPR, 0, 0, DPR, (gx + s.x) * DPR, cA.height); hoja(x, e, g._h, real); });
      });
    });
  }
  function cuadro(t){
    requestAnimationFrame(cuadro); var dt = Math.min(.1, (t - antes) / 1000); antes = t; if(document.hidden) return;
    var quieta = quieto.matches || K.parado() || esc.closest(".hero").classList.contains("quieta"); if(!quieta) reloj += dt;
    if(pasto && pasto.a < 1){ pasto.a += dt / 1.2; if(pasto.a >= 1) viejo = null; }
    var f = [reloj, esc.clientWidth, matas.clientHeight, grupos.length, pasto && pasto.a, oscuro, document.documentElement.getAttribute("data-theme"), document.documentElement.getAttribute("data-modo")].join(); if(f === firma) return; firma = f;
    grupos = grupos.filter(function(g){ return lugar(g) + g.w > -120; }); pintar();
  }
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
    if(LZ && !quieto.matches){
      var g = { v: f.v, t0: reloj, x: x === undefined ? W + 60 : x, lejos: f.lejos, _h: alto, arb: [], w: 0, isConnected: true };
      d.childNodes.forEach(function(s, i){
        var m = fotos[s.firstChild.src], sh = Math.round(alto * parseFloat(s.style.getPropertyValue("--k"))); if(!m) return;
        var sw = sh * m.naturalWidth / m.naturalHeight; if(i) g.w += alto * azar(-.06, .1);
        g.arb.push({ m: m, x: g.w, w: sw, h: sh, gira: !!s.firstChild.style.transform, hojas: [].map.call(s.querySelectorAll("i"), function(e){ var q = function(n){ return parseFloat(e.style.getPropertyValue(n)); }; return { x: q("--x") / 100 * sw, y: q("--y"), t: q("--t"), d: -q("--d"), g: q("--g"), col: e.style.backgroundColor }; }) }); g.w += sw;
      });
      grupos.push(g); f.ult = g; f.sig = hueco(f, W); return g.w;
    }
    caja.appendChild(d); f.ult = d; var w = d.offsetWidth, largo = W + w + 120, seg = largo / f.v;
    if(quieto.matches) d.style.transform = "translate3d(" + Math.round(x) + "px,0,0)";
    else { d.style.animation = "al-paso " + seg.toFixed(2) + "s linear " + (x === undefined ? 0 : -(W + 60 - x) / f.v).toFixed(2) + "s both"; d.addEventListener("animationend", function(e){ if(e.target === d) d.remove(); }); }
    f.sig = hueco(f, W); return w;
  }
  function hueco(f, W){ return azar(f.hueco[0], f.hueco[1]) * Math.max(W, 520) * ESTACIONES[pone].h * (K.fiesta() ? 1.8 : 1); }
  function vacia(){ return LZ && !quieto.matches ? !grupos.length : !caja.querySelector(".arb"); }
  function llenar(){ // al partir, el camino ya tiene árboles
    [].forEach.call(caja.querySelectorAll(".arb"), function(n){ n.remove(); }); grupos = []; firma = ""; fijo = quieto.matches; if(LZ){ cA.hidden = fijo; listas = {}; } var W = esc.clientWidth; FILAS.forEach(function(f){ f.ult = null; });
    if(fijo){ var g = ESTACIONES[pone].g; bolsa = [g[1], g[0]]; plantar(FILAS[0], W <= 860 ? 6 : W * .015); if(W > 860) plantar(FILAS[0], W * .84); return; }
    FILAS.forEach(function(f, i){ if(!toca(f)) return; for(var x = W * (i ? .3 : .02), n = 0; x < W && n < 6; n++) x += plantar(f, x) + f.sig; });
  }
  function toca(f){ return !f.lejos || !K.fiesta() && esc.clientWidth > 860; } // en festividades y en celular, solo la fila de cerca
  function mostrar(si){ ve = si; caja.classList.toggle("ve", si); }
  function ponerMatas(e){
    if(matas.dataset.pide === e) return; matas.dataset.pide = e;
    var m = new Image(); m.onload = function(){ if(matas.dataset.pide !== e) return; if(LZ){ viejo = pasto; pasto = { m: m, a: viejo ? 0 : .01 }; return; } var vieja = matas.querySelector("i"), d = document.createElement("i"); d.style.backgroundImage = "url(" + m.src + ")"; matas.appendChild(d); void d.offsetWidth; d.className = "ve"; if(vieja) setTimeout(function(){ vieja.remove(); }, 1300); };
    m.src = K.raiz + "img/arboles/matas-" + e + ".webp";
  }
  function revisar(){
    ponerMatas(K.estacion());
    var e = K.estacion(), hay = K.hay() && medir() >= 74;
    if(!hay || quieto.matches && K.fiesta()){ if(ve) mostrar(false); return; }
    if(e !== pone || fijo !== quieto.matches || !ve && vacia()){ // cambia la estación: se funden, cambian y vuelven
      var yo = ++turno, espera = ve ? 620 : 0; pone = e; fijo = quieto.matches; mostrar(false); bolsa = [];
      var T = Object.keys(ESTACIONES[e].g.reduce(function(o, g){ g.forEach(function(t){ o[t[0]] = 1; }); return o; }, {})), faltan = T.length; function lista(){ if(--faltan || yo !== turno) return; setTimeout(function(){ if(yo !== turno) return; caja.dataset.estacion = e; llenar(); void caja.offsetWidth; caja.dataset.lista = e; mostrar(K.hay()); }, espera); }
      T.forEach(function(t){ var m = new Image(); m.onload = function(){ fotos[m.src] = m; medida[m.src] = m.naturalWidth + "/" + m.naturalHeight; lista(); }; m.onerror = lista; m.src = src(t); }); return;
    }
    if(ve && (LZ && !fijo ? grupos : [].slice.call(caja.querySelectorAll(".arb"))).some(function(n){ return n._h > alto + 14; })){ pone = ""; revisar(); return; } // ya tocarían los botones: se funden y vuelven a su medida
    if(!ve && caja.dataset.lista === e) mostrar(true);
  }
  // Cada 400 ms mira si ya hay espacio para el grupo que sigue
  setInterval(function(){
    if(!ve || fijo || K.parado() || document.hidden || esc.closest(".hero").classList.contains("quieta")) return;
    var der = esc.getBoundingClientRect().right;
    FILAS.forEach(function(f){ if(toca(f) && (!f.ult || !f.ult.isConnected || der - (f.ult.arb ? lugar(f.ult) + f.ult.w : f.ult.getBoundingClientRect().right) > f.sig)) plantar(f); });
  }, 400);
  var t = 0; function luego(){ clearTimeout(t); t = setTimeout(revisar, 120); }
  new MutationObserver(luego).observe(esc, { attributes: true, attributeFilter: ["data-clima", "data-evento", "data-fiesta"] });
  document.addEventListener("mt-fija", function(){ fijo = null; luego(); }); window.addEventListener("resize", function(){ if(fijo) fijo = null; luego(); });
  document.addEventListener("visibilitychange", function(){ if(document.hidden){ oculto = Date.now(); return; } if(!LZ && ve && !fijo && !K.parado() && Date.now() - oculto > 5000) llenar(); }); // al volver a la pestaña, el camino ya tiene árboles
  setInterval(function(){ if(!document.hidden) revisar(); }, 60000); // por si cambia la estación con la página abierta
  if(LZ) requestAnimationFrame(cuadro);
  revisar(); return { revisar: revisar };
};
