/* Mark Travels · Fotos del próximo destino delante de la van (pedido de Leonardo, 29 dic 2026). Solo computador; lo carga index.html.
   Dos fotos solapadas que se alternan cada 7 s, siempre del destino final que muestra el letrero (DESTINOS[k].inicio).
   De día, siempre, las lleva un dron con fotos de día; de noche, siempre, las muestra un proyector con fotos de noche. Los dos salen del mismo lugar del techo.
   El equipo nunca se ve sin fotos: se guardan juntos con el botón o con doble clic en el equipo. En las festividades no aparecen. Al cambiar este archivo o el .css, subir VP en index.html. */
window.PROXIMO = function(K){
  "use strict";
  var $ = K.$, esc = K.esc, doc = K.doc, T = K.T, hero = esc.closest(".hero"), van = $(".van", esc), caja = $(".van__caja", esc);
  var SUAVE = "cubic-bezier(.45,0,.25,1)", SALE = "cubic-bezier(.16,1,.3,1)";
  var est = { eq: "", on: false, clave: "" }, ocupado = false, M = null, frente = 0, reloj = 0, quiere = K.leer("mark-fotos") !== "no";
  function nodo(html){ var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function fondo(n){ return ' style="background-image:url(' + K.raiz + "img/proximo/" + n + '.webp)"'; }
  var DRON = "<b" + fondo("dron") + '></b><b class="h"' + fondo("dron-helices") + "></b><s></s><s></s>";

  var px = nodo('<div class="px"><div class="px-luz"><svg><defs><linearGradient id="px-g" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3cf" stop-opacity=".78"/><stop offset=".3" stop-color="#fff3cf" stop-opacity=".3"/><stop offset="1" stop-color="#fff3cf" stop-opacity=".13"/></linearGradient></defs><polygon fill="url(#px-g)"/><polygon fill="url(#px-g)" opacity=".45"/></svg><canvas></canvas></div>'
    + '<div class="px-sube"><div class="px-cuelga"><div class="px-fotos"><svg class="px-hilos"><path/></svg><figure class="px-f"><img alt=""><figcaption></figcaption></figure><figure class="px-f"><img alt=""><figcaption></figcaption></figure></div></div>'
    + '<div class="px-x"><div class="px-y"><div class="px-dron" style="visibility:hidden">' + DRON + "</div></div></div></div></div>");
  var techo = nodo('<div class="px-techo"><i class="px-proy"' + fondo("proyector") + '></i><div class="px-dron" style="position:absolute">' + DRON + '</div><i class="px-base"></i></div>');
  esc.insertBefore(px, $(".calzada", esc).nextSibling); caja.insertBefore(techo, caja.firstChild); esc.classList.add("con-px");
  var luz = $(".px-luz", px), haces = [].slice.call(luz.querySelectorAll("polygon")), hilos = $(".px-hilos path", px), fotos = $(".px-fotos", px), F = px.querySelectorAll(".px-f"),
      ejeX = $(".px-x", px), ejeY = $(".px-y", px), vuelo = $(".px-dron", ejeY), parque = $(".px-dron", techo), proy = $(".px-proy", techo);
  ejeX.style.cssText = ejeY.style.cssText = "left:0;top:0"; fotos.style.opacity = 0;

  // Enlace a la página del destino (la escena es solo dibujo: el enlace va aparte, para mouse y teclado) y botón para mostrar u ocultar
  var va = nodo('<a class="px-va" href="#"></a>'); hero.appendChild(va);
  var ap = nodo('<div class="px-ap" aria-hidden="true"></div>'); hero.appendChild(ap); // el equipo: con doble clic se guarda, junto con sus fotos
  var bot = nodo('<button type="button" class="flota-pausa flota-fotos" id="ver-fotos"><svg class="ic" aria-hidden="true"><use href="#i-dron"/></svg></button>'); $("#pausa").after(bot); if(getComputedStyle($("#pausa")).display === "none") bot.style.left = "clamp(12px,2vw,24px)"; // sin botón de pausa a la vista, toma su lugar
  var tipo = "dron"; // el equipo que toca a esta hora: el botón muestra su dibujo
  function rotular(){ var c = tipo === "cine", t = quiere ? c ? T.px_cine_no : T.px_dron_no : c ? T.px_cine_si : T.px_dron_si; $("use", bot).setAttribute("href", c ? "#i-camara" : "#i-dron"); ap.dataset.tip = c ? T.px_cine_doble : T.px_dron_doble; bot.setAttribute("aria-label", t); bot.dataset.tip = t; bot.setAttribute("aria-pressed", quiere); }
  function cambiar(){ quiere = !quiere; K.guardar("mark-fotos", quiere ? "si" : "no"); rotular(); revisar(); }
  bot.addEventListener("click", cambiar); ap.addEventListener("dblclick", function(e){ e.preventDefault(); if(quiere) cambiar(); }); rotular();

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
      var dw = Math.max(104, Math.min(vw * .25, w * .66)), dh = dw * 156 / 556, dy = a.y - dh * .8 - 14;
      for(var n = 0, x0 = a.x - dw * .3, dx = x0; n < 60; n++, dx = x0 + (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 5) if(dx >= b.x && dx <= R - dw) if(dy >= techoEn(dx, dx + dw)) return { V: V, corre: vx - v0, sx: Math.max(70, Math.min(W * .1, (vx - senal) / 2 + 20)), w: w, h: alto, a: a, b: b, R: R, B: D, dw: dw, dh: dh, dx: dx, dy: dy, px0: vx + vw * .57 - dw / 2, py0: vy + vw / 2.413 * .011 - 2 - dh, lx: vx + vw * (.57 + .12 * .56), ly: vy - 2 - vw * .12 * 140 / 257 * .64 + vw / 2.413 * .011, cx: cx };
    }
    return null;
  }
  function ubicar(){
    M = medir(); if(!M) return;
    px.style.setProperty("--w", M.w + "px"); px.style.setProperty("--h", M.h + "px"); esc.style.setProperty("--dw", M.dw.toFixed(1) + "px");
    var gx = M.dx + M.dw * .479, gy = M.dy + M.dh * .8, m = M.w * M.b.s;
    px.style.setProperty("--gx", gx.toFixed(1) + "px"); px.style.setProperty("--gy", gy.toFixed(1) + "px");
    hilos.setAttribute("d", [[M.a.x + M.w * .16, M.a.y + 3], [M.a.x + M.w * .84, M.a.y + 3], [M.b.x + m * .16, M.b.y + 3]].map(function(p){ return "M" + gx + " " + gy + "L" + p.join(" "); }).join(""));
    // haz: del lente a las esquinas de la foto de adelante (arriba) y de la primera que toca (abajo); el segundo, a la foto de atrás
    var ab = M.h - 24, la = Math.max(3, M.V.w * .0095), Lx = M.lx, sup = [M.a.x, M.a.y], inf = [M.b.x, M.b.y + ab * M.b.s], P = [[[Lx, M.ly - la], sup, [M.a.x, inf[1]], inf, [Lx, M.ly + la]], [[Lx, M.ly - la], [M.b.x, M.b.y], inf, [Lx, M.ly + la]]];
    haces.forEach(function(n, i){ n.setAttribute("points", P[i].map(function(p){ return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ")); });
    cono = { x: Lx, y: M.ly, la: la, sup: sup, inf: inf }; medirPolvo();
    var g = $("linearGradient", luz); g.setAttribute("x1", M.lx); g.setAttribute("x2", M.a.x); g.setAttribute("y1", M.ly); g.setAttribute("y2", M.ly + 60);
    va.style.cssText = "left:" + M.b.x + "px;top:" + M.a.y + "px;width:" + (M.R - M.b.x) + "px;height:" + (M.B - M.a.y) + "px";
    if(est.on) correr(M.corre, 0);
    aparato(); puestos(); if(est.on && est.eq === "dron" && !ocupado){ ejeX.style.transform = en(M.dx, 0); ejeY.style.transform = en(0, M.dy); }
  }
  function puestos(){ [0, 1].forEach(function(i){ var p = i === frente ? M.a : M.b; F[i].style.transform = en(p.x, p.y, p.s, est.cine ? 0 : i === frente ? .6 : -2.2); F[i].classList.toggle("atras", i !== frente); F[i].style.zIndex = i === frente ? 2 : 1; }); }

  function aparato(){ // la zona que recibe el doble clic
    if(!M) return; var c = est.eq === "cine", w = c ? M.V.w * .12 : M.dw, h = c ? w * 140 / 257 : M.dh, x = c ? M.lx - w * .99 : M.dx, y = c ? M.ly - h * .37 : M.dy;
    ap.style.cssText = "left:" + (x - 7).toFixed(0) + "px;top:" + (y - 7).toFixed(0) + "px;width:" + (w + 14).toFixed(0) + "px;height:" + (h + 14).toFixed(0) + "px";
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
    var g = c.createLinearGradient(0, 0, caj.w, 0); g.addColorStop(0, "rgba(255,243,207,.5)"); g.addColorStop(.35, "rgba(255,243,207,.2)"); g.addColorStop(1, "rgba(255,243,207,.05)"); c.fillStyle = g;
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
    if(!K.ancho.matches || !M || !k || !K.destinos[k] || esc.dataset.evento || cl === "constelaciones") return { eq: "", on: false, clave: "", puede: false };
    return { eq: !quiere ? "" : noche ? "cine" : "dron", on: quiere, tipo: noche ? "cine" : "dron", clave: k + (noche ? "|noche" : "|dia"), puede: true };
  }
  function cargar(clave){
    var k = clave.split("|"), d = K.destinos[k[0]], t = d[K.idioma], L = d.inicio && d.inicio[k[1]];
    if(!L) L = (d.fotos || []).filter(function(f){ return !f.video && f.w > f.h; }).slice(0, 2).map(function(f){ var o = { f: f.f }; o[K.idioma] = t.nombre; return o; });
    if(L.length < 2) return Promise.reject();
    va.href = K.carpeta + k[0] + ".html"; va.setAttribute("aria-label", T.px_va.replace("{d}", t.nombre)); frente = 0;
    return Promise.all(L.slice(0, 2).map(function(f, i){
      var im = $("img", F[i]); $("figcaption", F[i]).textContent = f[K.idioma] + (f.ref ? ". " + T.px_ref : ""); im.src = K.raiz + "img/viajes/" + f.f + "-800.webp"; return im.decode();
    }));
  }

  // La van retrocede para dar espacio a las fotos, o vuelve al centro
  var corrida = 0, paso = Promise.resolve();
  function correr(x, ms){
    if(x === corrida) return paso; var a = corrida; corrida = x; esc.style.setProperty("--sx", x && M ? M.sx + "px" : "10vw");
    return paso = mover(van, [{ translate: a + "px 0px" }, { translate: x + "px 0px" }], ms === undefined ? 700 + Math.min(1700, Math.abs(x - a) * 6) : ms);
  }

  // El dron o el proyector sube desde adentro del techo, o se guarda ahí
  function sacar(eq){ var e = eq === "cine" ? proy : parque; techo.dataset.eq = eq; px.dataset.eq = eq; e.style.visibility = "visible"; return mover(e, [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }], 900, SALE); }
  function meter(eq){ var e = eq === "cine" ? proy : parque; return mover(e, [{ transform: "translateY(0)" }, { transform: "translateY(115%)" }], 650).then(function(){ e.style.visibility = "hidden"; delete techo.dataset.eq; }); }

  function prender(eq, clave){
    est.cine = eq === "cine";
    return Promise.all([cargar(clave), paso]).then(function(){
      puestos();
      if(eq === "cine"){
        pintarPolvo(); if(!corre) corre = requestAnimationFrame(polvo);
        mover(luz, [{ opacity: 0 }, { opacity: .7, offset: .16 }, { opacity: .12, offset: .28 }, { opacity: 1 }], 900, "linear");
        return espera(520).then(function(){ return mover(fotos, [{ opacity: 0, transform: "none" }, { opacity: .55, offset: .2 }, { opacity: .2, offset: .34 }, { opacity: 1, transform: "none" }], 800, "linear"); });
      }
      parque.classList.add("gira"); vuelo.classList.add("gira");
      return espera(650).then(function(){
        ejeX.style.transform = en(M.px0, 0); ejeY.style.transform = en(0, M.py0); vuelo.style.visibility = "visible"; parque.style.visibility = "hidden";
        var alza = M.py0 - 16;
        return mover(ejeY, [{ transform: en(0, M.py0) }, { transform: en(0, alza) }], 520, "ease-out").then(function(){
          mover(vuelo, [{ transform: "rotate(0deg)" }, { transform: "rotate(6deg)", offset: .3 }, { transform: "rotate(4deg)", offset: .7 }, { transform: "rotate(0deg)" }], 2200, "ease-in-out");
          mover(ejeX, [{ transform: en(M.px0, 0) }, { transform: en(M.dx, 0) }], 2100);
          return mover(ejeY, [{ transform: en(0, alza) }, { transform: en(0, M.dy) }], 1150, SUAVE, 1050);
        });
      }).then(function(){ // las fotos se descuelgan
        fotos.style.transformOrigin = "var(--gx) var(--gy)";
        return mover(fotos, [{ opacity: 0, transform: "scale(.3,.12)" }, { opacity: 1, offset: .35 }, { opacity: 1, transform: "scale(1)" }], 720, SALE);
      });
    }).then(function(){ px.classList.add("vuela"); va.classList.add("ve"); ap.classList.add("ve"); reloj = 0; });
  }
  function apagar(eq){
    va.classList.remove("ve"); ap.classList.remove("ve"); px.classList.remove("vuela");
    if(eq === "cine"){ mover(fotos, [{ opacity: 1 }, { opacity: 0 }], 420, "linear"); return mover(luz, [{ opacity: 1 }, { opacity: 0 }], 520, "linear", 180); }
    return mover(fotos, [{ opacity: 1, transform: "scale(1)" }, { opacity: 1, offset: .7 }, { opacity: 0, transform: "scale(.3,.12)" }], 480).then(function(){
      if(!M) return; var alza = M.py0 - 16;
      mover(vuelo, [{ transform: "rotate(0deg)" }, { transform: "rotate(-6deg)", offset: .35 }, { transform: "rotate(0deg)" }], 1900, "ease-in-out");
      mover(ejeY, [{ transform: en(0, M.dy) }, { transform: en(0, alza) }], 950);
      return mover(ejeX, [{ transform: en(M.dx, 0) }, { transform: en(M.px0, 0) }], 1800).then(function(){ return mover(ejeY, [{ transform: en(0, alza) }, { transform: en(0, M.py0) }], 520, "ease-in-out"); });
    }).then(function(){ vuelo.style.visibility = "hidden"; parque.style.visibility = "visible"; parque.classList.remove("gira"); vuelo.classList.remove("gira"); });
  }

  // Lleva la escena a lo que corresponde, paso a paso; si algo cambia mientras tanto, sigue con lo nuevo al terminar el paso
  function revisar(){
    var q = toca(); bot.classList.toggle("ve", q.puede); if(q.tipo && q.tipo !== tipo){ tipo = q.tipo; rotular(); } if(ocupado) return;
    var p = null; if(!est.on && !(q.on && !est.eq)) correr(q.on && M ? M.corre : 0);
    if(est.on && (!q.on || q.eq !== est.eq || q.clave !== est.clave)) p = apagar(est.eq).then(function(){ est.on = false; });
    else if(est.eq && q.eq !== est.eq) p = meter(est.eq).then(function(){ est.eq = ""; });
    else if(!est.eq && q.eq) p = cargar(q.clave).then(function(){ correr(M ? M.corre : 0); return sacar(q.eq); }).then(function(){ est.eq = q.eq; aparato(); }); // primero las fotos: el equipo nunca sale sin ellas
    else if(!est.on && q.on) p = prender(q.eq, q.clave).then(function(){ est.on = true; est.clave = q.clave; });
    if(!p) return;
    ocupado = true;
    p.then(function(){ ocupado = false; if(M) ubicar(); revisar(); }, function(){ (est.eq && !est.on ? meter(est.eq).then(function(){ est.eq = ""; }) : Promise.resolve()).then(function(){ ocupado = false; setTimeout(revisar, 15000); }); }); // si una foto no carga, se intenta de nuevo más tarde
  }

  // Cada 7 s cambian de lugar: colgadas del dron se cruzan; en el proyector, como una diapositiva, se va una y entra la otra
  function alternar(){
    if(ocupado || !est.on) return; ocupado = true; var a = frente, b = 1 - frente, A = M.a, Z = M.b, p;
    if(est.eq === "cine") p = mover(fotos, [{ opacity: 1 }, { opacity: 0 }], 260, "linear").then(function(){ frente = b; puestos(); return mover(fotos, [{ opacity: 0 }, { opacity: .6, offset: .3 }, { opacity: .35, offset: .42 }, { opacity: 1 }], 620, "linear"); });
    else {
      var lado = M.w * .24, alza = lado; // sube a la vez que se abre, siguiendo la diagonal del capó
      while(lado > 0 && Z.x - lado < frenteVan(M.V, Z.y - alza + M.h * Z.s * 1.04)) lado -= 2;
      lado = Math.max(0, lado);
      setTimeout(function(){ F[b].style.zIndex = 2; F[a].style.zIndex = 1; F[a].classList.add("atras"); F[b].classList.remove("atras"); }, 430);
      mover(F[a], [{ transform: en(A.x, A.y, 1, .6) }, { transform: en(A.x + 10, A.y - 2, .94, 1.4), offset: .43 }, { transform: en(Z.x, Z.y, Z.s, -2.2) }], 1000, SUAVE);
      p = mover(F[b], [{ transform: en(Z.x, Z.y, Z.s, -2.2) }, { transform: en(Z.x - lado, Z.y - alza, Z.s * 1.04, -4), offset: .43 }, { transform: en(A.x, A.y, 1, .6) }], 1000, SUAVE).then(function(){ frente = b; });
    }
    p.then(function(){ ocupado = false; puestos(); revisar(); });
  }
  var encima = false; va.addEventListener("pointerenter", function(){ encima = true; }); va.addEventListener("pointerleave", function(){ encima = false; });
  setInterval(function(){
    if(!est.on || ocupado || encima || document.hidden || K.parado() || K.quieto.matches || hero.classList.contains("quieta")) return;
    if((reloj += .5) >= 7){ reloj = 0; alternar(); }
  }, 500);

  var t = 0; function luego(){ clearTimeout(t); t = setTimeout(function(){ if(!ocupado) ubicar(); revisar(); }, 180); }
  var o = new MutationObserver(luego); o.observe(doc, { attributes: true, attributeFilter: ["data-theme", "data-modo"] }); o.observe(esc, { attributes: true, attributeFilter: ["data-clima", "data-viento", "data-evento"] });
  document.addEventListener("mt-destino", luego); K.ancho.addEventListener("change", luego); if(window.ResizeObserver) new ResizeObserver(luego).observe(hero); else window.addEventListener("resize", luego);
  ubicar(); revisar();
};
