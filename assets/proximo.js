/*!
(c) 2026 Todos los derechos reservados. Prohibida su copia o uso sin autorización escrita.
All rights reserved. Do not copy or reuse without written permission.
Diseño y desarrollo: Leonardo Muñoz (GestixPro) https://gestixpro.cl/
Marca, fotos y videos: Mark Travels https://marktravels.cl/ Detalle: /LICENSE
*/
/* Mark Travels · Fotos del próximo destino delante de la van (pedido de Leonardo, 29 dic 2026). Solo computador; lo carga index.html.
   Dos fotos solapadas que se alternan cada 7 s, siempre del destino final que muestra el letrero (DESTINOS[k].inicio).
   De día, siempre, las lleva un dron con fotos de día; de noche, siempre, las muestra un proyector con fotos de noche. Los dos salen del mismo lugar del techo.
   El equipo nunca se ve sin fotos: se guardan juntos con el botón o con un clic en el equipo. También aparecen en las festividades (pedido de Leonardo, 31 dic 2026); solo en Espacio se guardan. Al cambiar este archivo o el .css, subir VP en index.html. */
window.PROXIMO = function(K){
  "use strict";
  var SEMILLA = "584186849c42b4ba0d8a84495d5b305c7381fd48219fa1468fe03c69a06d652e";
  var $ = K.$, esc = K.esc, doc = K.doc, T = K.T, hero = esc.closest(".hero"), van = $(".van", esc), caja = $(".van__caja", esc);
  var SUAVE = "cubic-bezier(.45,0,.25,1)", SALE = "cubic-bezier(.16,1,.3,1)";
  var est = { eq: "", on: false, clave: "" }, ocupado = false, M = null, frente = 0, reloj = 0, quiere = true; // al entrar o recargar, siempre parte afuera, con sus fotos (pedido de Leonardo, 29 dic 2026)
  function nodo(html){ var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function fondo(n){ return ' style="background-image:url(' + K.raiz + "img/proximo/" + n + '.webp)"'; }
  function pieza(c, n){ return '<b class="' + c + '"' + fondo(n) + "></b>"; }
  // De atrás hacia adelante: brazo derecho, cuerpo con patas y gancho, y brazo izquierdo. Cada brazo lleva su motor y sus hélices, y se pliega (.plegado) para caber por la abertura
  var DRON = pieza("bd", "dron-brazos") + '<u class="ud">' + pieza("hd", "dron-aspas") + pieza("md", "dron-brazos") + "<s></s></u>" + pieza("", "dron-cuerpo") + pieza("bi", "dron-brazos") + '<u class="ui">' + pieza("hi", "dron-aspas") + pieza("mi", "dron-brazos") + "<s></s></u>";

  var px = nodo('<div class="px"><div class="px-luz"><svg><defs><linearGradient id="px-g" gradientUnits="userSpaceOnUse"></linearGradient><linearGradient id="px-g2" gradientUnits="userSpaceOnUse"></linearGradient></defs><polygon fill="url(#px-g)"/><polygon fill="url(#px-g2)"/></svg><canvas></canvas></div>'
    + '<div class="px-sube"><div class="px-cuelga"><div class="px-fotos"><svg class="px-hilos"><path/></svg><svg class="px-hilos"><path/></svg><figure class="px-f"><img alt=""><figcaption></figcaption></figure><figure class="px-f"><img alt=""><figcaption></figcaption></figure></div></div>'
    + '<div class="px-x"><div class="px-y"><div class="px-dron" style="visibility:hidden">' + DRON + "</div></div></div></div></div>");
  var techo = nodo('<div class="px-techo"><i class="px-proy plegado">' + pieza("lente", "proyector") + pieza("caja", "proyector") + '</i><div class="px-dron plegado" style="position:absolute">' + DRON + '</div><i class="px-base"></i></div>');
  esc.insertBefore(px, $(".calzada", esc).nextSibling); caja.insertBefore(techo, caja.firstChild); esc.classList.add("con-px");
  var luz = $(".px-luz", px), haces = [].slice.call(luz.querySelectorAll("polygon")), hilos = px.querySelectorAll(".px-hilos"), fotos = $(".px-fotos", px), cuelga = $(".px-cuelga", px), F = px.querySelectorAll(".px-f"),
      ejeX = $(".px-x", px), ejeY = $(".px-y", px), vuelo = $(".px-dron", ejeY), parque = $(".px-dron", techo), proy = $(".px-proy", techo);
  ejeX.style.cssText = ejeY.style.cssText = "left:0;top:0"; fotos.style.opacity = 0;

  // Enlace a la página del destino (la escena es solo dibujo: el enlace va aparte, para mouse y teclado) y botón para mostrar u ocultar
  var va = nodo('<a class="px-va" href="#"></a>'); hero.appendChild(va);
  // Leyenda al pasar el mouse por las fotos: aparece al instante, junto al puntero (pedido de Leonardo, 29 dic 2026)
  var ley = nodo('<div class="px-ley" aria-hidden="true"><b></b><span></span></div>'); document.body.appendChild(ley);
  function leyenda(e){ var q = va.getBoundingClientRect(), x = e && e.clientX ? e.clientX + 16 : q.left + q.width / 2 - ley.offsetWidth / 2, y = e && e.clientX ? e.clientY + 20 : q.top + 14; ley.classList.add("ve"); ley.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - ley.offsetWidth - 8, x)).toFixed(0) + "px"; ley.style.top = Math.max(8, Math.min(window.innerHeight - ley.offsetHeight - 8, y)).toFixed(0) + "px"; }
  function sinLeyenda(){ ley.classList.remove("ve"); }
  va.addEventListener("pointerenter", leyenda); va.addEventListener("pointermove", leyenda, { passive: true }); va.addEventListener("pointerleave", sinLeyenda); va.addEventListener("focus", function(){ if(va.matches(":focus-visible")) leyenda(); }); va.addEventListener("blur", sinLeyenda);
  var ap = nodo('<div class="px-ap" aria-hidden="true"></div>'); hero.appendChild(ap); // el equipo: con un clic se guarda, junto con sus fotos
  var bot = nodo('<button type="button" class="flota-pausa flota-fotos" id="ver-fotos"><svg class="ic" aria-hidden="true"><use href="#i-dron"/></svg></button>'); $("#pausa").after(bot); if(getComputedStyle($("#pausa")).display === "none") bot.style.left = "clamp(12px,2vw,24px)"; // sin botón de pausa a la vista, toma su lugar
  var tipo = "dron"; // el equipo que toca a esta hora: el botón muestra su dibujo
  function rotular(){ var c = tipo === "cine", t = quiere ? c ? T.px_cine_no : T.px_dron_no : c ? T.px_cine_si : T.px_dron_si; $("use", bot).setAttribute("href", c ? "#i-camara" : "#i-dron"); ap.dataset.tip = c ? T.px_cine_clic : T.px_dron_clic; bot.setAttribute("aria-label", t); bot.dataset.tip = t; bot.setAttribute("aria-pressed", quiere); bot.classList.toggle("llama", !quiere); } // guardado: el botón late suave para mostrar por dónde vuelve
  function cambiar(){ quiere = !quiere; rotular(); revisar(); }
  bot.addEventListener("click", cambiar); ap.addEventListener("click", function(){ if(quiere) cambiar(); }); rotular();

  function espera(ms){ return new Promise(function(r){ setTimeout(r, K.quieto.matches ? 0 : ms); }); }
  // Anima y deja puesto el último estado, para poder partir desde ahí la próxima vez
  function mover(el, cuadros, ms, curva, atras){
    var fin = cuadros[cuadros.length - 1]; function dejar(){ for(var p in fin) if(p !== "offset" && p !== "easing") el.style[p] = fin[p]; }
    if(K.quieto.matches || !ms){ dejar(); return Promise.resolve(); }
    var a = el.animate(cuadros, { duration: ms, easing: curva || SUAVE, delay: atras || 0, fill: "both" });
    return new Promise(function(r){ a.onfinish = a.oncancel = function(){ dejar(); a.onfinish = a.oncancel = null; a.cancel(); r(); }; });
  }
  function en(x, y, s, g){ return "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + (s || 1) + ") rotate(" + (g || 0) + "deg)"; }

  // Silueta de la van por delante (alto y largo, de 0 a 1): capó y parabrisas van en diagonal. Con ella las fotos nunca la tocan (pedido de Leonardo, 29 dic 2026)
  var SIL = [[0, .62], [.07, .702], [.2, .77], [.32, .823], [.38, .848], [.44, .88], [.51, .948], [.57, .985], [.63, .996], [1, 1]], AIRE = 23; // AIRE: separación en px; incluye el vaivén de las fotos y el rebote de la van
  function frenteVan(v, y){ // desde qué x puede partir algo que termina en y
    var f = (y + AIRE * .6 - v.y) / (v.w / 2.413), i = 1; if(f <= 0) return v.x + v.w * .62;
    while(i < SIL.length - 1 && SIL[i][0] < f) i++;
    var a = SIL[i - 1], b = SIL[i]; return v.x + v.w * (a[1] + (b[1] - a[1]) * Math.min(1, (f - a[0]) / (b[0] - a[0]))) + AIRE;
  }

  // Dónde cabe todo: entre la van y el borde derecho, bajo el logo y sobre el camino, sin tapar el logo
  // La van y las fotos, juntas, quedan al centro de la pantalla: la van se corre a la izquierda (corre) y vuelve al centro cuando no hay fotos (pedido de Leonardo, 29 dic 2026)
  function medir(){
    var sello = document.querySelector(".flota-gx"), senal = $(".letrero", esc).offsetWidth, izq = Math.max(sello ? sello.getBoundingClientRect().right : 0, K.quieto.matches ? 70 + senal : 0) + 12; // hasta dónde puede llegar por la izquierda
    var h = hero.getBoundingClientRect(), e = $(".hero__logo .emblema", hero).getBoundingClientRect(), c = $(".calzada", esc).getBoundingClientRect();
    var W = h.width, v0 = van.offsetLeft, vy = van.offsetTop, vw = van.offsetWidth, vx, V, B = c.top - h.top + 9, cx = e.left - h.left + e.width / 2, cy = e.top - h.top + e.height / 2, r = e.width / 2 * .985 + 9;
    var tope = W - (B > window.innerHeight - 96 ? 98 : 26); // en pantallas bajas, lugar para el botón de WhatsApp
    function techoEn(a, b){ var d = a > cx ? a - cx : b < cx ? cx - b : 0; return d >= r ? 84 : cy + Math.sqrt(r * r - d * d); } // hasta dónde se puede subir entre a y b
    // primero, bien centrado (diferencia de hasta 60 px entre los dos lados); si así quedarían muy chicas, lo más centrado que se pueda
    for(var tol = 60; tol < 2e4; tol *= 200) for(var w = Math.min(360, W * .2); w >= (tol > 60 ? 150 : 185); w -= 3) for(var k = 1.62; k > 1.36; k -= .08) for(var sube = 0; sube <= 72; sube += 12){ // lo más grande que quepa: si falta espacio, más solapadas o un poco más arriba, donde el capó se aleja
      var alto = Math.round((w - 12) * .75 + 6 + 24), s = .82, D = B - sube, largo = frenteVan({ x: 0, y: vy, w: vw }, D - alto * .07) + w * k; vx = Math.min(v0, Math.max(izq, Math.round((W - largo) / 2))); V = { x: vx, y: vy, w: vw }; var R = vx + largo, L = R - w * k, a = { x: R - w, y: D - alto, s: 1 }, b = { x: R - w * k, y: D - alto * s - alto * .07, s: s };
      if(R > tope || Math.abs(vx - (W - R)) > tol || a.y < techoEn(a.x, a.x + w) || b.y < techoEn(b.x, b.x + w * s)) continue;
      var dw = Math.min(vw * .195, w * .66), dh = dw * 156 / 556, dy = a.y - dh * .8 - 14;
      for(var n = 0, x0 = a.x - dw * .3, dx = x0; n < 60; n++, dx = x0 + (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 5) if(dx >= b.x && dx <= R - dw) if(dy >= techoEn(dx, dx + dw)) return { V: V, corre: vx - v0, sx: Math.max(70, Math.min(W * .1, (vx - senal) / 2 + 20)), w: w, h: alto, a: a, b: b, R: R, tope: tope, B: D, dw: dw, dh: dh, dx: dx, dy: dy, px0: vx + vw * .57 - dw * .491, py0: vy + vw / 2.413 * .011 - 2 - dh, lx: vx + vw * (.57 + .12 * .616), ly: vy - 2 - vw * .12 * 140 / 257 * .64 + vw / 2.413 * .011, cx: cx };
    }
    return null;
  }
  function ubicar(){
    M = medir(); if(!M) return;
    px.style.setProperty("--w", M.w + "px"); px.style.setProperty("--h", M.h + "px"); esc.style.setProperty("--dw", M.dw.toFixed(1) + "px");
    var gx = M.dx + M.dw * .479, gy = M.dy + M.dh * .8, m = M.w * M.b.s;
    px.style.setProperty("--gx", gx.toFixed(1) + "px"); px.style.setProperty("--gy", gy.toFixed(1) + "px");
    gancho = [gx, gy]; ejeY.style.transformOrigin = (M.dw / 2).toFixed(1) + "px " + (M.dh / 2).toFixed(1) + "px";
    px.style.transformOrigin = (M.V.x + M.V.w / 2).toFixed(1) + "px " + (M.V.y + M.V.w / 4.826).toFixed(1) + "px"; // el centro de la van: con el proyector, luz y fotos suben y bajan con ella
    // haz: del lente a las esquinas de la foto de adelante (arriba) y de la primera que toca (abajo); el segundo, a la foto de atrás
    var ab = M.h - 24, la = Math.max(3, M.V.w * .0095), Lx = M.lx, sup = [M.a.x, M.a.y], inf = [M.b.x, M.b.y + ab * M.b.s], P = [[[Lx, M.ly - la], sup, [M.a.x, inf[1]], inf, [Lx, M.ly + la]], [[Lx, M.ly - la], [M.b.x, M.b.y], inf, [Lx, M.ly + la]]];
    haces.forEach(function(n, i){ n.setAttribute("points", P[i].map(function(p){ return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ")); });
    cono = { x: Lx, y: M.ly, la: la, sup: sup, inf: inf }; medirPolvo();
    // la luz se apaga de a poco y llega en cero a cada foto: nunca se corta en una línea recta (pedido de Leonardo, 29 dic 2026)
    var fb = (M.b.x - Lx) / (M.a.x - Lx);
    difuminar(0, M.a.x, [[0, .78], [.14 * fb, .5], [.3 * fb, .31], [.5 * fb, .17], [.68 * fb, .085], [.84 * fb, .032], [fb, .008], [1, 0]]);
    difuminar(1, M.b.x, [[0, .35], [.25, .14], [.5, .06], [.75, .018], [1, 0]]);
    va.style.cssText = "left:" + M.b.x + "px;top:" + M.a.y + "px;width:" + (M.R - M.b.x) + "px;height:" + (M.B - M.a.y) + "px";
    if(est.on) correr(M.corre, 0);
    aparato(); puestos(); if(est.on && est.eq === "dron" && !ocupado){ ejeX.style.transform = en(M.dx, M.dy); }
  }
  function difuminar(i, x2, E){ var g = luz.querySelectorAll("linearGradient")[i]; g.setAttribute("x1", M.lx); g.setAttribute("x2", x2); g.setAttribute("y1", M.ly); g.setAttribute("y2", M.ly); g.innerHTML = E.map(function(e){ return '<stop offset="' + e[0].toFixed(3) + '" stop-color="#fff3cf" stop-opacity="' + e[1] + '"/>'; }).join(""); }
  function puestos(){ [0, 1].forEach(function(i){ var p = i === frente ? M.a : M.b; F[i].style.transform = en(p.x, p.y, p.s, est.cine ? 0 : i === frente ? .6 : -2.2); F[i].classList.toggle("atras", i !== frente); F[i].style.zIndex = hilos[i].style.zIndex = i === frente ? 2 : 1; }); colgar(); }

  function aparato(){ // la zona que recibe el clic
    if(!M) return; var c = est.eq === "cine", w = c ? M.V.w * .12 : M.dw, h = c ? w * 140 / 257 : M.dh, x = c ? M.lx - w * .99 : M.dx, y = c ? M.ly - h * .37 : M.dy;
    ap.style.cssText = "left:" + (x - 10).toFixed(0) + "px;top:" + (y - 10).toFixed(0) + "px;width:" + (w + 20).toFixed(0) + "px;height:" + (h + 20).toFixed(0) + "px";
  }

  // Polvo en la luz del proyector, como en el cine: motas que flotan y brillan dentro del haz, y vetas suaves que salen del lente
  var lz = $("canvas", luz), cx2 = lz.getContext("2d"), cono = null, caj = null, motas = [], corre = 0, antes = 0, hora = 0;
  for(var i = 0; i < 150; i++) motas.push({ t: Math.random(), u: Math.random(), r: .45 + Math.pow(Math.random(), 3) * 1.5, f: Math.random() * 6.3, v: .5 + Math.random(), d: Math.random() < .5 ? -1 : 1 });
  function medirPolvo(){
    var y = Math.min(cono.sup[1], cono.y) - 8, b = Math.max(cono.inf[1], cono.y) + 8, D = Math.min(1.5, window.devicePixelRatio || 1); caj = { y: y, w: cono.sup[0] - cono.x, h: b - y, D: D };
    lz.width = Math.max(1, Math.round(caj.w * D)); lz.height = Math.max(1, Math.round(caj.h * D)); lz.style.cssText = "left:" + cono.x.toFixed(1) + "px;top:" + y.toFixed(1) + "px;width:" + caj.w.toFixed(1) + "px;height:" + caj.h.toFixed(1) + "px"; pintarPolvo();
  }
  // punto dentro del haz: u de 0 (borde de arriba) a 1 (borde de abajo), t de 0 (lente) a 1 (fotos)
  function dentro(t, u){ var S = cono.sup, I = cono.inf, y = cono.y - caj.y, ax = (S[0] - cono.x) * t, ay = y - cono.la + (S[1] - cono.y + cono.la) * t, bx = (I[0] - cono.x) * t, by = y + cono.la + (I[1] - cono.y - cono.la) * t; return [ax + (bx - ax) * u, ay + (by - ay) * u]; }
  function pintarPolvo(){
    if(!cono || est.eq !== "cine") return; var c = cx2, k; c.setTransform(caj.D, 0, 0, caj.D, 0, 0); c.clearRect(0, 0, caj.w, caj.h); c.globalCompositeOperation = "lighter";
    var g = c.createLinearGradient(0, 0, caj.w, 0); g.addColorStop(0, "rgba(255,243,207,.5)"); var fin = Math.max(.01, Math.min(1, (cono.inf[0] - cono.x) / caj.w)); g.addColorStop(.35 * fin, "rgba(255,243,207,.2)"); g.addColorStop(.7 * fin, "rgba(255,243,207,.06)"); g.addColorStop(fin, "rgba(255,243,207,0)"); c.fillStyle = g;
    for(k = 0; k < 8; k++){
      var u = (k + .5) / 8 + Math.sin(hora * .23 + k * 2.1) * .05, an = .035 + .03 * Math.sin(hora * .31 + k * 1.7), p = dentro(0, u), q = dentro(1, Math.max(0, u - an)), r = dentro(1, Math.min(1, u + an));
      c.globalAlpha = .3 + .3 * Math.sin(hora * .7 + k * 2.6); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(r[0], r[1]); c.fill();
    }
    c.fillStyle = "#fff6de";
    motas.forEach(function(m){
      var t = .05 + .95 * m.t, u = m.u + Math.sin(hora * .35 * m.v + m.f) * .03, o = dentro(t, u), borde = Math.min(1, u * 9, (1 - u) * 9, (1 - m.t) * 9, m.t * 9); if(borde <= 0) return;
      c.globalAlpha = borde * (.95 - t * .45) * (.28 + .72 * Math.pow(.5 + .5 * Math.sin(hora * 1.3 * m.v + m.f * 3), 2)); c.beginPath(); c.arc(o[0], o[1], m.r, 0, 6.3); c.fill();
    });
    c.globalAlpha = 1;
  }
  function polvo(ms){
    corre = est.eq === "cine" && !K.quieto.matches ? requestAnimationFrame(polvo) : 0; if(ms - antes < 40) return; var dt = Math.min(.1, (ms - antes) / 1000); antes = ms;
    if(K.parado() || hero.classList.contains("quieta") || luz.style.opacity === "0") return; hora += dt;
    motas.forEach(function(m){ m.t += dt * .012 * m.v; m.u += dt * .014 * m.v * m.d; if(m.t > 1) m.t = 0; if(m.u > 1) m.u = 0; else if(m.u < 0) m.u = 1; }); pintarPolvo();
  }

  // Lo que corresponde mostrar ahora
  function toca(){
    var cl = doc.getAttribute("data-modo") === "real" ? esc.dataset.clima : "", noche = doc.getAttribute("data-theme") !== "light", k = K.destino();
    if(!K.ancho.matches || !M || !k || !K.destinos[k] || cl === "constelaciones") return { eq: "", on: false, clave: "", puede: false };
    return { eq: !quiere ? "" : noche ? "cine" : "dron", on: quiere, tipo: noche ? "cine" : "dron", clave: k + (noche ? "|noche" : "|dia"), puede: true };
  }
  // Siempre se ven dos fotos. Si hay más de dos para esa hora, en cada cambio la que pasa atrás se reemplaza por la que sigue, hasta mostrarlas todas (pedido de Leonardo, 29 dic 2026)
  var lista = [], sig = 0;
  function bajar(f){ var im = new Image(); im.alt = ""; im.src = K.raiz + "img/viajes/" + f.f + "-800.webp"; return im.decode().then(function(){ return im; }); }
  function colocar(i, f, im){ $("img", F[i]).replaceWith(im); $("figcaption", F[i]).textContent = f[K.idioma] + (f.ref ? ". " + T.px_ref : ""); }
  function proxima(){ // la foto que viene, ya descargada; null si no hay más de dos o no cargó
    if(lista.length < 3) return Promise.resolve(null); var f = lista[sig]; sig = (sig + 1) % lista.length;
    return bajar(f).then(function(im){ return { f: f, im: im }; }, function(){ return null; });
  }
  function cargar(clave){
    var k = clave.split("|"), d = K.destinos[k[0]], t = d[K.idioma], L = d.inicio && d.inicio[k[1]];
    if(!L) L = (d.fotos || []).filter(function(f){ return !f.video && f.w > f.h; }).slice(0, 2).map(function(f){ var o = { f: f.f }; o[K.idioma] = t.nombre; return o; });
    if(L.length < 2) return Promise.reject();
    va.href = K.carpeta + k[0] + ".html"; va.setAttribute("aria-label", T.px_va.replace("{d}", t.nombre) + ". " + (d.hechos && d.hechos.length ? T.px_ley_ver : T.px_ley_sin)); frente = 0; lista = L; sig = 2 % L.length;
    ley.firstChild.textContent = T.px_ley.replace("{d}", t.nombre); ley.lastChild.textContent = d.hechos && d.hechos.length ? T.px_ley_ver : T.px_ley_sin;
    return Promise.all(L.slice(0, 2).map(function(f, i){ return bajar(f).then(function(im){ colocar(i, f, im); }); }));
  }

  // La van retrocede para dar espacio a las fotos, o vuelve al centro
  var corrida = 0, paso = Promise.resolve();
  function correr(x, ms){
    if(x === corrida) return paso; var a = corrida; corrida = x; esc.classList.toggle("px-fuera", !!x); esc.style.setProperty("--corre", x + "px"); /* los pétalos de San Valentín caen donde quedó la van */ esc.style.setProperty("--sx", x && M ? M.sx + "px" : "10vw");
    compas(); return paso = mover(van, [{ translate: a + "px 0px" }, { translate: x + "px 0px" }], ms === undefined ? 600 + Math.min(900, Math.abs(x - a) * 4) : ms);
  }

  // El haz y las fotos del proyector llevan el mismo rebote que la van (animación "rebote" en .px, con el mismo centro), y aquí quedan al mismo compás
  function rebote(n){ return (n.getAnimations ? n.getAnimations() : []).filter(function(a){ return a.animationName === "rebote"; })[0]; }
  function compas(){ var a = rebote(caja), b = rebote(px); if(a && b && a.currentTime !== null && Math.abs((a.currentTime - (b.currentTime || 0))) > 3) b.currentTime = a.currentTime; }

  // Un vuelo de un solo trazo: se eleva, se inclina hacia donde va, frena inclinándose al revés y queda quieto
  function volar(d, h, ms, vel){ // vel: velocidad que trae al despegar (px por ms), que se pierde en el primer tramo
    function suave(t){ t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); }
    var N = 48, P = [], G = [], i, t, sube = h[0] > d[0] ? 1 : 0, alza = 30;
    for(i = 0; i <= N; i++){ t = i / N;
      var u = sube ? (t - .12) / .88 : t / .88, w = sube ? t / .8 : (t - .2) / .8, e = sube ? t : 1 - t;
      P.push([d[0] + (h[0] - d[0]) * suave(u) + (vel || 0) * ms * t * (1 - suave(t / .45)), d[1] + (h[1] - d[1]) * suave(w) - alza * Math.pow(Math.sin(Math.PI * Math.min(1, e / .75)), 2)]);
    }
    for(i = 0; i <= N; i++){ var q = P[Math.max(0, i - 2)], r = P[i], z = P[Math.min(N, i + 2)], ac = i < 2 || i > N - 2 ? 0 : (q[0] - 2 * r[0] + z[0]) * .85; G.push(Math.max(-13, Math.min(13, ac))); }
    mover(vuelo, G.map(function(g){ return { transform: "rotate(" + g.toFixed(2) + "deg)" }; }), ms, "linear");
    return mover(ejeX, P.map(function(p){ return { transform: en(p[0], p[1]) }; }), ms, "linear");
  }

  // En vuelo quieto, el dron se mece solo cada cierto rato, nunca igual; el viento no lo afecta. Las fotos cuelgan: lo siguen menos y un poco después
  var onda = 0, ult = 0, rel = 0, prox = 0, plan = [], ultima = -1, D = { x: 0, y: 0, vx: 0, vy: 0, g: 0 }, C = { x: 0, y: 0, vx: 0, vy: 0 }, meta = [0, 0], gancho;
  // Cuatro hilos: uno a cada esquina de arriba de cada foto, y los cuatro se juntan en el gancho del dron. Siguen a las fotos también mientras se cruzan
  function colgar(){
    if(!M || est.cine) return; var a = D.g * Math.PI / 180, ox = -.021 * M.dw, oy = .3 * M.dh, x = (gancho[0] + D.x - C.x + ox * Math.cos(a) - oy * Math.sin(a) - ox).toFixed(1), y = (gancho[1] + D.y - C.y + ox * Math.sin(a) + oy * Math.cos(a) - oy).toFixed(1);
    [0, 1].forEach(function(i){
      var m = new DOMMatrix(getComputedStyle(F[i]).transform);
      hilos[i].firstChild.setAttribute("d", [2, M.w - 2].map(function(l){ return "M" + x + " " + y + "L" + (m.a * l + m.c * 2 + m.e).toFixed(1) + " " + (m.b * l + m.d * 2 + m.f).toFixed(1); }).join(""));
    });
  }
  function idea(){ // [x, y, segundos hasta el paso que sigue]
    var k; do k = Math.floor(Math.random() * 6); while(k === ultima); ultima = k;
    var s = Math.random() < .5 ? -1 : 1, a = (6 + Math.random() * 4) * s, b = 3 + Math.random() * 2.5, t = .75 + Math.random() * .4, fin = [0, 0, 2.2 + Math.random() * 3.6];
    return [[[a, 0, t], [-a * .55, 0, t], fin], [[0, -b, t], [0, b * .7, t], fin], [[a, -b, t * 1.2], fin], [[a, 0, t * .7], [0, b, t * .7], [-a, 0, t * .7], [0, -b, t * .7], fin], [[a * .8, b * .5, 1.8 + Math.random()], fin], [[a * .5, -b * .6, t], [-a * .7, b * .4, t], [a * .35, 0, t], fin]][k];
  }
  function resorte(o, x, y, w, z, dt){ var ax = w * w * (x - o.x) - 2 * z * w * o.vx, ay = w * w * (y - o.y) - 2 * z * w * o.vy; o.vx += ax * dt; o.vy += ay * dt; o.x += o.vx * dt; o.y += o.vy * dt; return ax; }
  function ondear(ms){
    onda = requestAnimationFrame(ondear); var dt = Math.min(.04, (ms - ult) / 1000); ult = ms; if(dt <= 0 || K.parado() || hero.classList.contains("quieta")) return; rel += dt;
    if(rel >= prox){ if(!plan.length) plan = idea(); var p = plan.shift(); meta = [p[0], p[1]]; prox = rel + p[2]; }
    var ax = resorte(D, meta[0] + Math.sin(rel * 1.1) * .8, meta[1] + Math.sin(rel * 1.7 + 1) * .9, 3.4, .78, dt); D.g += (Math.max(-5, Math.min(5, ax * .055)) - D.g) * Math.min(1, dt * 7);
    resorte(C, D.x * .45, D.y * .45, 2.7, .42, dt);
    ejeY.style.transform = en(D.x, D.y, 1, D.g); cuelga.style.transform = en(C.x, C.y, 1, (D.x - C.x) * .07); colgar();
  }
  function posar(){ // vuelve al centro para doblar las fotos y aterrizar
    cancelAnimationFrame(onda); onda = 0; plan = []; meta = [0, 0];
    mover(ejeY, [{ transform: en(D.x, D.y, 1, D.g) }, { transform: en(0, 0) }], 300); mover(cuelga, [{ transform: en(C.x, C.y, 1, (D.x - C.x) * .07) }, { transform: en(0, 0) }], 300);
    D = { x: 0, y: 0, vx: 0, vy: 0, g: 0 }; C = { x: 0, y: 0, vx: 0, vy: 0 }; colgar();
  }

  // El dron o el proyector sube desde adentro del techo, o se guarda ahí
  // Los dos pasan por la abertura recogidos: el dron con brazos y hélices plegados, y el proyector con el lente adentro. Se abren apenas asoman y se recogen antes de bajar (pedido de Leonardo, 29 dic 2026)
  function sacar(eq){
    var c = eq === "cine", e = c ? proy : parque; techo.dataset.eq = eq; px.dataset.eq = eq; compas(); e.classList.add("plegado"); e.style.visibility = "visible";
    espera(c ? 380 : 230).then(function(){ e.classList.remove("plegado"); });
    return Promise.all([mover(e, [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }], c ? 700 : 520, SALE), espera(c ? 820 : 700)]);
  }
  function meter(eq){
    var e = eq === "cine" ? proy : parque; e.classList.add("plegado");
    return espera(eq === "cine" ? 460 : 520).then(function(){ return mover(e, [{ transform: "translateY(0)" }, { transform: "translateY(115%)" }], 450); }).then(function(){ e.style.visibility = "hidden"; delete techo.dataset.eq; delete px.dataset.eq; });
  }

  function prender(eq, clave){
    est.cine = eq === "cine";
    return Promise.all([cargar(clave), eq === "cine" ? paso : 0]).then(function(){
      puestos();
      if(eq === "cine"){
        pintarPolvo(); if(!corre) corre = requestAnimationFrame(polvo);
        mover(luz, [{ opacity: 0 }, { opacity: .7, offset: .16 }, { opacity: .12, offset: .28 }, { opacity: 1 }], 900, "linear");
        return espera(520).then(function(){ return mover(fotos, [{ opacity: 0, transform: "none" }, { opacity: .55, offset: .2 }, { opacity: .2, offset: .34 }, { opacity: 1, transform: "none" }], 800, "linear"); });
      }
      parque.classList.add("gira"); vuelo.classList.add("gira");
      var x0 = parque.getBoundingClientRect().left, t0 = performance.now();
      return espera(160).then(function(){ // despega mientras la van retrocede, desde donde va en ese momento y con su misma velocidad
        var h = hero.getBoundingClientRect(), r = parque.getBoundingClientRect();
        vuelo.style.visibility = "visible"; parque.style.visibility = "hidden"; volar([r.left - h.left, r.top - h.top], [M.dx, M.dy], 1500, (r.left - x0) / Math.max(1, performance.now() - t0));
        return Promise.all([espera(1310), paso]);
      }).then(function(){ // las fotos se descuelgan al llegar
        fotos.style.transformOrigin = "var(--gx) var(--gy)";
        return mover(fotos, [{ opacity: 0, transform: "scale(.3,.12)" }, { opacity: 1, offset: .35 }, { opacity: 1, transform: "scale(1)" }], 600, SALE);
      });
    }).then(function(){ px.classList.add("vuela"); va.classList.add("ve"); ap.classList.add("ve"); reloj = 0; if(eq === "dron" && !K.quieto.matches && !onda){ ult = performance.now(); prox = rel + 1.2; onda = requestAnimationFrame(ondear); } });
  }
  function apagar(eq){
    va.classList.remove("ve"); sinLeyenda(); ap.classList.remove("ve"); px.classList.remove("vuela");
    if(eq === "cine"){ mover(fotos, [{ opacity: 1 }, { opacity: 0 }], 420, "linear"); return mover(luz, [{ opacity: 1 }, { opacity: 0 }], 520, "linear", 180); }
    posar();
    return mover(fotos, [{ opacity: 1, transform: "scale(1)" }, { opacity: 1, offset: .7 }, { opacity: 0, transform: "scale(.3,.12)" }], 380).then(function(){ if(M) return volar([M.dx, M.dy], [M.px0, M.py0], 1450);
    }).then(function(){ vuelo.style.visibility = "hidden"; parque.style.visibility = "visible"; parque.classList.remove("gira"); vuelo.classList.remove("gira"); });
  }

  // Lleva la escena a lo que corresponde, paso a paso; si algo cambia mientras tanto, sigue con lo nuevo al terminar el paso
  function revisar(){
    var q = toca(); bot.classList.toggle("ve", q.puede); if(q.tipo && q.tipo !== tipo){ tipo = q.tipo; rotular(); } if(ocupado) return;
    var p = null; if(!est.on && !(q.on && !est.eq)) correr(q.on && M ? M.corre : 0);
    if(est.on && (!q.on || q.eq !== est.eq || q.clave !== est.clave)) p = apagar(est.eq).then(function(){ est.on = false; });
    else if(est.eq && q.eq !== est.eq) p = meter(est.eq).then(function(){ est.eq = ""; });
    else if(!est.eq && q.eq) p = cargar(q.clave).then(function(){ correr(M ? M.corre : 0, q.eq === "dron" ? 1800 : undefined); return sacar(q.eq); }).then(function(){ est.eq = q.eq; aparato(); }); // primero las fotos: el equipo nunca sale sin ellas
    else if(!est.on && q.on) p = prender(q.eq, q.clave).then(function(){ est.on = true; est.clave = q.clave; });
    if(!p) return;
    ocupado = true;
    p.then(function(){ ocupado = false; if(M) ubicar(); revisar(); }, function(){ (est.eq && !est.on ? meter(est.eq).then(function(){ est.eq = ""; }) : Promise.resolve()).then(function(){ ocupado = false; setTimeout(revisar, 15000); }); }); // si una foto no carga, se intenta de nuevo más tarde
  }

  // El cruce se mueve cuadro a cuadro aquí, y no con mover(), para que fotos e hilos vayan en el mismo paso
  function poner(el, p, q, r, u){ var t = u < .43 ? u / .43 : (u - .43) / .57, d = u < .43 ? p : q, h = u < .43 ? q : r; function v(i){ return d[i] + (h[i] - d[i]) * t; } el.style.transform = en(v(0), v(1), v(2), v(3)); }
  function cruzar(ms, f){ return new Promise(function(listo){
    var va = 0, ant = performance.now(); (function paso(){ var ya = performance.now(); if(!K.parado()) va += Math.min(50, ya - ant); ant = ya; var t = Math.min(1, va / ms), u = t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; f(u, u >= .43); if(t < 1) requestAnimationFrame(paso); else listo(); })();
  }); }

  // Cada 7 s cambian de lugar: colgadas del dron se cruzan; en el proyector, como una diapositiva, se va una y entra la otra
  function alternar(){
    if(ocupado || !est.on) return; ocupado = true; var a = frente, b = 1 - frente, A = M.a, Z = M.b, p;
    if(est.eq === "cine") p = proxima().then(function(n){ return mover(fotos, [{ opacity: 1 }, { opacity: 0 }], 260, "linear").then(function(){ if(n) colocar(a, n.f, n.im); }); }).then(function(){ frente = b; puestos(); return mover(fotos, [{ opacity: 0 }, { opacity: .6, offset: .3 }, { opacity: .35, offset: .42 }, { opacity: 1 }], 620, "linear"); });
    else {
      var abre = Math.max(10, Math.min(M.w * .44, M.tope - M.R)), lado = M.w * .24, alza = Math.max(0, Math.min(lado, Z.y - gancho[1] - 12 - M.w * Z.s * .073)); // la de adelante se abre a la derecha; la otra, un poco a la izquierda y sin pasar sobre el gancho, para que siempre se vean sus hilos
      while(lado > 0 && Z.x - lado < frenteVan(M.V, Z.y - alza + M.h * Z.s * 1.04)) lado -= 2;
      lado = Math.max(0, lado);
p = cruzar(1250, function(u, paso2){
        if(paso2 && F[b].style.zIndex !== "2"){ F[b].style.zIndex = hilos[b].style.zIndex = 2; F[a].style.zIndex = hilos[a].style.zIndex = 1; F[a].classList.add("atras"); F[b].classList.remove("atras"); }
        poner(F[a], [A.x, A.y, 1, .6], [A.x + abre, A.y + 3, .94, 2.2], [Z.x, Z.y, Z.s, -2.2], u); poner(F[b], [Z.x, Z.y, Z.s, -2.2], [Z.x - lado, Z.y - alza, Z.s * 1.04, -4], [A.x, A.y, 1, .6], u); colgar();
      }).then(function(){ frente = b; return proxima(); }).then(function(n){ // ya atrás, la foto se funde con la que sigue
        if(!n) return; var v = $("img", F[a]); v.after(n.im); return mover(n.im, [{ opacity: 0 }, { opacity: 1 }], 700, "linear").then(function(){ n.im.remove(); colocar(a, n.f, n.im); });
      });
    }
    p.then(function(){ ocupado = false; puestos(); revisar(); });
  }
  var encima = false; va.addEventListener("pointerenter", function(){ encima = true; }); va.addEventListener("pointerleave", function(){ encima = false; });
  setInterval(function(){
    if(est.eq === "cine") compas();
    if(!est.on || ocupado || encima || document.hidden || K.parado() || K.quieto.matches || hero.classList.contains("quieta")) return;
    if((reloj += .5) >= 7){ reloj = 0; alternar(); }
  }, 500);

  var t = 0; function luego(){ clearTimeout(t); t = setTimeout(function(){ if(!ocupado) ubicar(); revisar(); }, 180); }
  var o = new MutationObserver(luego); o.observe(doc, { attributes: true, attributeFilter: ["data-theme", "data-modo"] }); o.observe(esc, { attributes: true, attributeFilter: ["data-clima", "data-viento", "data-evento"] });
  document.addEventListener("mt-destino", luego); K.ancho.addEventListener("change", luego); if(window.ResizeObserver) new ResizeObserver(luego).observe(hero); else window.addEventListener("resize", luego);
  ubicar(); revisar();
};
