/* Mark Travels · clima "Constelaciones" del Easter Egg. Se descarga solo al elegirlo (constelaciones() en index.html).
   Las estrellas van en su posición real (ascensión recta en horas, declinación en grados, magnitud), giradas como se ven desde Chile:
   mirando al norte quedan al revés que en los mapas europeos; la Cruz del Sur, mirando al sur, queda derecha.
   Vistas (fila "Ver" del menú): todo, constelaciones, planetas, via (Vía Láctea), andromeda y estacion (Estación Espacial Internacional). ver(v) cambia de una a otra con un fundido.
   K: vista (la inicial), esc (escena), $, doc, quieto, parado(), idioma, lunaFija() (hay una fase de luna elegida a mano), cuenta(seg, texto, siguiente). */
window.CONSTELACIONES = function(K){
  var esc = K.esc, $ = K.$, I = { es: 0, en: 1, pt: 2 }[K.idioma] || 0, FUENTE = 'Overpass,"Helvetica Neue",Arial,sans-serif';
  function tx(a){ return a[I]; }
  // e: estrellas [AR, Dec, magnitud, color (r rojiza, a azulada), nombre]; l: líneas (cadenas de índices); sur: se ve mirando al sur
  var FIG = [
    { n: ["Orión", "Orion", "Órion"], d: ["Las Tres Marías son su cinturón", "The Three Marys are its belt", "As Três Marias são o seu cinturão"], marias: [2, 3, 4], tm: ["Las Tres Marías", "The Three Marys", "As Três Marias"],
      e: [[5.919, 7.41, .5, "r", "Betelgeuse"], [5.419, 6.35, 1.6, "a"], [5.533, -.3, 1.9, "a"], [5.604, -1.2, 1.6, "a"], [5.679, -1.94, 1.7, "a"], [5.796, -9.67, 2.1, "a"], [5.242, -8.2, .1, "a", "Rigel"], [5.585, 9.93, 3.4]], l: [[7, 0, 4, 5, 6, 2, 1, 7], [0, 1], [2, 3, 4]] },
    { n: ["Cruz del Sur", "Southern Cross", "Cruzeiro do Sul"], d: ["Apunta hacia el sur todo el año", "It points south all year round", "Aponta para o sul o ano todo"], sur: 1,
      e: [[12.443, -63.1, .8, "a"], [12.795, -59.69, 1.25, "a"], [12.519, -57.11, 1.6, "r"], [12.252, -58.75, 2.8], [12.356, -60.4, 3.6]], l: [[2, 0], [1, 3]] },
    { n: ["Escorpión", "Scorpius", "Escorpião"], d: ["Antares es su corazón rojo", "Antares is its red heart", "Antares é o seu coração vermelho"],
      e: [[16.091, -19.81, 2.6, "a"], [16.006, -22.62, 2.3, "a"], [15.981, -26.11, 2.9, "a"], [16.353, -25.59, 2.9, "a"], [16.49, -26.43, .9, "r", "Antares"], [16.598, -28.22, 2.8, "a"], [16.836, -34.29, 2.3], [16.864, -38.05, 3], [16.91, -42.36, 3.6], [17.203, -43.24, 3.3], [17.622, -43, 1.9], [17.793, -40.13, 3], [17.708, -39.03, 2.4, "a"], [17.56, -37.1, 1.6, "a"]], l: [[0, 1, 2], [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]] },
    { n: ["Can Mayor", "Canis Major", "Cão Maior"], d: ["Sirio es la estrella más brillante de la noche", "Sirius is the brightest star at night", "Sirius é a estrela mais brilhante da noite"],
      e: [[6.752, -16.72, -1.4, "a", ["Sirio", "Sirius", "Sirius"]], [6.378, -17.96, 2, "a"], [7.05, -23.83, 3, "a"], [7.14, -26.39, 1.8], [6.977, -28.97, 1.5, "a"], [7.402, -29.3, 2.4, "a"], [6.338, -30.06, 3, "a"], [7.063, -15.63, 4]], l: [[1, 0, 2, 3, 4, 6], [3, 5], [0, 7]] },
    { n: ["Tauro", "Taurus", "Touro"], d: ["Con Aldebarán y las Pléyades", "With Aldebaran and the Pleiades", "Com Aldebarã e as Plêiades"],
      e: [[4.599, 16.51, .85, "r", ["Aldebarán", "Aldebaran", "Aldebarã"]], [4.478, 15.87, 3.4], [4.33, 15.63, 3.6], [4.382, 17.54, 3.8], [4.477, 19.18, 3.5], [5.438, 28.61, 1.65, "a"], [5.627, 21.14, 3, "a"], [4.011, 12.49, 3.4], [3.79, 24.1, 2.9, "a", ["Pléyades", "Pleiades", "Plêiades"]], [3.772, 24.46, 4, "a"], [3.763, 23.95, 4, "a"], [3.753, 24.37, 4.2, "a"], [3.82, 24.05, 3.8, "a"], [3.8, 23.7, 4.3, "a"]], l: [[7, 2, 1, 0, 6], [2, 3, 4, 5]] },
    { n: ["Sagitario", "Sagittarius", "Sagitário"], d: ["Mira hacia el centro de la Vía Láctea", "It faces the centre of the Milky Way", "Fica na direção do centro da Via Láctea"],
      e: [[18.403, -34.38, 1.8, "a"], [18.35, -29.83, 2.7, "r"], [18.466, -25.42, 2.8], [18.761, -26.99, 3.2, "a"], [18.921, -26.3, 2, "a"], [19.116, -27.67, 3.3], [19.043, -29.88, 2.6], [18.097, -30.42, 3]], l: [[7, 0, 6, 5, 4, 3, 2, 1, 7], [0, 1, 3, 6]] },
    { n: ["Leo", "Leo", "Leão"], d: ["Régulo marca el corazón del león", "Regulus marks the lion's heart", "Régulo marca o coração do leão"],
      e: [[10.139, 11.97, 1.4, "a", ["Régulo", "Regulus", "Régulo"]], [10.122, 16.76, 3.5], [10.333, 19.84, 2, "r"], [10.278, 23.42, 3.4], [9.879, 26.01, 3.9], [9.764, 23.77, 3], [11.235, 20.52, 2.6], [11.237, 15.43, 3.3], [11.818, 14.57, 2.1]], l: [[0, 1, 2, 3, 4, 5], [2, 6, 8, 7, 0], [6, 7]] },
    { n: ["Géminis", "Gemini", "Gêmeos"], d: ["Cástor y Pólux, los gemelos", "Castor and Pollux, the twins", "Castor e Pólux, os gêmeos"],
      e: [[7.577, 31.89, 1.6, "a", ["Cástor", "Castor", "Castor"]], [7.755, 28.03, 1.1, "r", ["Pólux", "Pollux", "Pólux"]], [7.186, 30.25, 4], [6.732, 25.13, 3], [6.383, 22.51, 2.9, "r"], [6.248, 22.51, 3.3], [7.335, 21.98, 3.5], [7.068, 20.57, 3.8], [6.629, 16.4, 1.9], [7.599, 26.9, 4], [7.741, 24.4, 3.6]], l: [[0, 2, 3, 4, 5], [1, 9, 6, 7, 8], [2, 9, 10]] }
  ];
  var PLA = [
    { k: "saturno", n: ["Saturno", "Saturn", "Saturno"], d: ["Sus anillos son de hielo y roca", "Its rings are ice and rock", "Seus anéis são de gelo e rocha"] },
    { k: "marte", n: ["Marte", "Mars", "Marte"], d: ["El planeta rojo", "The red planet", "O planeta vermelho"] },
    { k: "jupiter", n: ["Júpiter", "Jupiter", "Júpiter"], d: ["Con sus cuatro lunas mayores", "With its four largest moons", "Com suas quatro maiores luas"] },
    { k: "venus", n: ["Venus", "Venus", "Vênus"], d: ["El planeta más brillante", "The brightest planet", "O planeta mais brilhante"] },
    { k: "mercurio", n: ["Mercurio", "Mercury", "Mercúrio"], d: ["El más chico y el más cercano al Sol", "The smallest and the closest to the Sun", "O menor e o mais próximo do Sol"] },
    { k: "urano", n: ["Urano", "Uranus", "Urano"], d: ["Gira acostado", "It spins on its side", "Gira deitado"] },
    { k: "neptuno", n: ["Neptuno", "Neptune", "Netuno"], d: ["El más lejano al Sol", "The farthest from the Sun", "O mais distante do Sol"] }
  ];
  // Galaxias: el nombre queda y los datos se turnan
  var AND = { n: ["Andrómeda", "Andromeda", "Andrômeda"], g: 1, dos: 1, d: ["La galaxia grande más cercana a la nuestra", "The nearest large galaxy to ours", "A grande galáxia mais próxima da nossa"], mas: [["Su luz tardó 2,5 millones de años en llegar", "Its light took 2.5 million years to get here", "Sua luz levou 2,5 milhões de anos para chegar"], ["Se ve a simple vista en un cielo muy oscuro", "Visible to the naked eye under very dark skies", "Visível a olho nu em um céu bem escuro"]] };
  var VIA = { n: ["Vía Láctea", "Milky Way", "Via Láctea"], v: 1, dos: 1, d: ["Nuestra galaxia, vista desde adentro", "Our galaxy, seen from the inside", "Nossa galáxia, vista de dentro"], mas: [["Tiene más de 100 mil millones de estrellas", "It has more than 100 billion stars", "Tem mais de 100 bilhões de estrelas"], ["El Sol tarda unos 230 millones de años en darle la vuelta", "The Sun takes about 230 million years to go around it", "O Sol leva cerca de 230 milhões de anos para dar uma volta nela"]] };
  // Estación Espacial y su astronauta: fotogramas hechos en Blender con los modelos 3D de la NASA (tools/estacion/), no dibujos
  var NASA = 1, // el crédito a la NASA está en la política de privacidad
      EST = { n: ["Estación Espacial Internacional", "International Space Station", "Estação Espacial Internacional"], iss: 1 /* no "e": en las constelaciones son sus estrellas */, dos: 1, cr: NASA, d: ["Da una vuelta a la Tierra cada 90 minutos", "It circles the Earth every 90 minutes", "Dá uma volta na Terra a cada 90 minutos"], mas: [["Es casi tan grande como una cancha de fútbol", "It is nearly as big as a football pitch", "É quase do tamanho de um campo de futebol"], ["Siempre ha tenido personas a bordo desde el año 2000", "It has had people on board ever since 2000", "Sempre teve pessoas a bordo desde o ano 2000"]] },
      AST = { n: ["Astronauta", "Astronaut", "Astronauta"], cr: NASA, d: ["Su mochila a chorro le permite volar sin cable", "The jetpack lets astronauts fly without a tether", "Sua mochila a jato permite voar sem cabo"] };
  function datos(o){ return [o].concat(o.mas.map(function(d){ return { n: o.n, d: d, dos: 1, cr: o.cr }; })); }
  var vista = K.vista || "todo", pedida = vista, cambiando = false, inicio = 0, cambioT = 0, detenido = false;
  function esGalaxia(){ return vista === "via" || vista === "andromeda" || vista === "estacion"; } // lo que se queda en pantalla
  function lienzo(cl, antes){ var c = document.createElement("canvas"); c.className = "constel " + cl; esc.insertBefore(c, antes); return c; }
  var fondo = lienzo("constel--fondo", $(".estrellas", esc).nextSibling), cv = lienzo("constel--frente", $(".cinta", esc)), c = cv.getContext("2d");
  var W = 0, H = 0, R = 1, movil = false, ZONAS = [], van = null, lugar = null, alto = null, gal = null, texto = null, emblema = null, techo = 0, banda = null, fin = false, saliendo = false;
  function azar(s){ return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  // ---- dónde cabe cada cosa, sin tapar el título ni el logo
  function medir(){
    W = cv.clientWidth; H = cv.clientHeight; if(!W || !H) return false; // la escena no tiene alto propio: se mide el lienzo
    movil = W < 900; R = Math.min(window.devicePixelRatio || 1, movil ? 2 : 1.75);
    [fondo, cv].concat(brillante || []).forEach(function(x){ x.width = Math.round(W * R); x.height = Math.round(H * R); });
    var o = cv.getBoundingClientRect();
    function caja(n){ if(!n) return null; var q = n.getBoundingClientRect(); return { x: q.left - o.left, y: q.top - o.top, r: q.right - o.left, b: q.bottom - o.top }; }
    var h = $(".hero__txt h1"), rg = document.createRange(); rg.selectNodeContents(h); var T = caja(rg), E = caja($(".hero__logo .emblema")), V = caja($(".van", esc)), N = caja($(".nav")) || { b: 70 };
    var arriba = T.y; [].forEach.call($(".hero__txt").children, function(n){ var q = caja(n); if(q.b > q.y) arriba = Math.min(arriba, q.y); });
    texto = { x: T.x, y: arriba, r: T.r, b: caja($(".hero__cta")).b }; emblema = E; techo = N.b; van = V; var luna = K.lunaFija();
    esc.classList.toggle("con-luna", luna); ZONAS = [];
    lugar = buscarLugar(h, E, V, N.b, luna && caja($(".luna", esc)), caja);
    // los planetas van a la altura de la luna; si hay una luna elegida a mano y no caben a su lado, al lugar de las galaxias
    var Q = caja($(".luna", esc)); alto = Q && Q.r > Q.x ? buscarLugar(h, E, V, N.b, luna && Q, caja, (Q.y + Q.b) / 2) : null; if(!alto || alto.r < 45) alto = lugar;
    gal = { x: alto.x, y: Math.min(alto.y, lugar.y), r: lugar.r }; // las galaxias, también arriba, a la altura de la luna
    if(movil){
      ZONAS.push({ x: E.r + 16, y: N.b + (luna ? 96 : 26), r: W - 10, b: arriba - 6 });
    } else {
      // todas arriba, partiendo a la misma altura: al lado del título completo o, las más anchas, al lado de su primera línea. Cada constelación usa el lugar que la deja más grande
      var LU = luna && caja($(".luna", esc)), y0 = LU ? LU.b + 6 : N.b + 16, ls = [], o1 = cv.getBoundingClientRect(); [].forEach.call(rg.getClientRects(), function(q){ var u = ls[ls.length - 1]; if(u && Math.abs(u.y - (q.top - o1.top)) < 8) u.r = Math.max(u.r, q.right - o1.left); else ls.push({ y: q.top - o1.top, h: q.height, r: q.right - o1.left }); });
      ZONAS.push({ x: T.r + 8, y: y0, r: E.x + 12, b: V.y - 70 });
      if(ls.length > 1 && ls[0].r < T.r - 30){ var b1 = ls[1].y + ls[1].h * .1, er = (E.r - E.x) / 2 + 8, dy = Math.max(0, (E.y + E.b) / 2 - b1); ZONAS.push({ x: ls[0].r + 14, y: y0, r: (E.x + E.r) / 2 - Math.sqrt(Math.max(0, er * er - dy * dy)), b: b1 }); }
    }
    pintarFondo(); if(K.quieto.matches) abrir();
  }
  // ---- el lugar de los planetas y las galaxias: el círculo más grande que cabe entre el texto y el logo, con el valle de las montañas abierto ahí
  var MONTE = null; // perfil del símbolo #monte (0 = base, 1 = alto igual al ancho) y v, el centro de su valle más ancho
  function perfil(){
    if(MONTE) return MONTE; var n = ($("#monte path").getAttribute("d").match(/-?\d+\.?\d*/g) || []).map(Number), p = [], i; for(i = 0; i + 1 < n.length; i += 2) p.push([n[i], n[i + 1]]); p = p.slice(0, -2);
    function alto(x){ for(var k = 1; k < p.length; k++) if(x >= p[k - 1][0] && x <= p[k][0]) return (474 - p[k - 1][1] - (p[k][1] - p[k - 1][1]) * (x - p[k - 1][0]) / (p[k][0] - p[k - 1][0] || 1)) / 1200; return 0; }
    var h = []; for(i = 0; i < 925; i++) h.push(Math.max(alto(i * 1.2), alto((i + 925) * 1.2), 0)); // una vuelta: los dibujos se repiten cada 92,5 % de su ancho
    var v = 0, mejor = 1e9; for(i = 0; i < 925; i += 3){ var su = 0; for(var j = -90; j <= 90; j += 6) su += Math.max(0, h[(i + j + 925) % 925]) * (1 + (90 - Math.abs(j)) / 90); if(su < mejor){ mejor = su; v = i; } }
    return MONTE = { h: h, v: v / 1000 };
  }
  function sierras(){ return [].map.call(esc.querySelectorAll(".sierra:not(.sierra--sale)"), function(n){ var w = n.firstElementChild.getBoundingClientRect().width, cs = getComputedStyle(n); return { n: n, w: w, ml: parseFloat(cs.marginLeft) || 0, base: H - (parseFloat(cs.bottom) || 0) }; }); }
  function cresta(){ return Math.min.apply(0, sierras().map(function(q){ return q.base - q.w * .4; })); }
  function buscarLugar(h, E, V, nav, L, caja, fijo){ // fijo: altura del centro
    var o = [], S = sierras(), M = perfil(), ex = (E.x + E.r) / 2, ey = (E.y + E.b) / 2, er = (E.r - E.x) / 2 + 12, tope = movil ? 96 : Math.min(150, V.y * .22), mejor = null, x, y;
    var orig = cv.getBoundingClientRect(); [].forEach.call($(".hero__txt").children, function(n){
      if(n.classList.contains("hero__cta")){ [].forEach.call(n.children, function(k){ o.push(caja(k)); }); return; }
      var g = document.createRange(); g.selectNodeContents(n); [].forEach.call(g.getClientRects(), function(q){ if(q.width > 2) o.push({ x: q.left - orig.left, y: q.top - orig.top + q.height * .12, r: q.right - orig.left, b: q.bottom - orig.top - q.height * .1 }); });
    });
    for(y = fijo || nav + 30; y < (fijo ? fijo + 1 : movil ? texto.y : V.y - 40); y += 6) for(x = movil ? W * .3 : (texto.x + texto.r) / 2; x < (movil ? W - 30 : ex); x += 6){
      var r = Math.min(tope, y - nav + (fijo ? 18 : -4), (movil ? W + 8 : 1e9) - x, Math.hypot(x - ex, y - ey) - er, (V.y - y) / .8); if(L) r = Math.min(r, Math.hypot(x - (L.x + L.r) / 2, y - (L.y + L.b) / 2) - (L.r - L.x) / 2 - 8); if(mejor && r <= mejor.r) continue;
      o.forEach(function(q){ r = Math.min(r, Math.hypot(Math.max(q.x - x, 0, x - q.r), Math.max(q.y - y, 0, y - q.b)) - 14); }); if(r < 20 || (mejor && r <= mejor.r)) continue;
      if(!movil) S.forEach(function(q){ for(var a = .2; a < 3; a += .2){ var i = Math.round((M.v + Math.cos(a) * r * .9 / q.w) * 1000), cima = q.base - M.h[(i % 925 + 925) % 925] * q.w; while(r > 20 && y + Math.sin(a) * r * .9 > cima) r -= 3; } });
      if(!mejor || r > mejor.r) mejor = { x: x, y: y, r: r };
    }
    return mejor || { x: movil ? W * .75 : (texto.r + E.x) / 2, y: nav + 90, r: 50 };
  }
  // ---- las montañas nunca se detienen: su avance hace parecer que la van se mueve. Cada vez que aparece algo parten de nuevo con su valle más ancho en ese lugar,
  // un poco adelantado para que el objeto se vea bien casi todo su turno. El cambio es un fundido de 2,4 s entre la posición vieja y la nueva, las dos avanzando: ni salto ni retroceso
  var FUNDE = 2400, partio = -1;
  function abrir(){
    var o = lista[actual]; if(!o) return; var x = gal.x, b = gal.y + tamano() * .4, turno = esGalaxia() ? D * 2 : D;
    if(o.k){ x = alto.x; b = alto.y + alto.r; }
    if(o.l){ var q = colocar(o, ZONAS).caja; x = (q.x + q.r) / 2; b = q.b; } if(b < cresta()) return; // por encima de las cimas nada lo tapa
    var M = perfil(); sierras().forEach(function(q){
      var pa = .925 * q.w;
      if(K.quieto.matches){ var d = M.v * q.w + q.ml - x; q.n.style.transform = "translate3d(" + -(((d % pa) + pa) % pa) + "px,0,0)"; return; } // sin movimiento: quedan puestas
      var an = pasa(q.n); if(!an) return; var dur = an.effect.getComputedTiming().duration, t = an.currentTime || 0, vel = 2 * pa / dur, meta = x + vel * turno * 1000 * .42, p = (M.v * q.w + q.ml - meta) / (2 * pa); p = ((p % .5) + .5) % .5;
      var va = (((t / dur) % .5) - p) * 2 * pa; va = Math.abs(va) > pa / 2 ? pa - Math.abs(va) : Math.abs(va); if(va < 12) return; // ya está casi ahí
      var vieja = q.n.cloneNode(true); vieja.classList.add("sierra--sale"); q.n.parentNode.insertBefore(vieja, q.n.nextSibling); var av = pasa(vieja); if(av) av.currentTime = t; an.currentTime = p * dur;
      vieja.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FUNDE, easing: "ease-in-out", fill: "forwards" }).onfinish = function(){ vieja.remove(); };
    });
  }
  function pasa(n){ return n.getAnimations ? n.getAnimations().filter(function(a){ return a.animationName === "pasa"; })[0] : null; }
  // ---- Vía Láctea y miles de estrellas débiles: se pinta una sola vez
  function pintarFondo(){ pintarCielo(fondo, vista === "via"); if(brillante) pintarCielo(brillante, true); }
  // En "todo", la Vía Láctea tiene su turno: se funde encima un segundo cielo, con ella brillante, y después se va
  var brillante = null;
  function brillar(si){
    if(si){ if(brillante) return; brillante = lienzo("constel--fondo constel--via", fondo.nextSibling); brillante.width = fondo.width; brillante.height = fondo.height; pintarCielo(brillante, true); fondo.style.opacity = 0; }
    else if(brillante){ var b = brillante; brillante = null; fondo.style.opacity = ""; b.classList.add("se-va"); setTimeout(function(){ b.remove(); }, 1900); }
  }
  function pintarCielo(donde, via){
    var g = donde.getContext("2d"), z = azar(20261228), i; g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H);
    function gau(){ return (z() + z() + z() + z() - 2) * .87; }
    // la franja cruza todo el cielo, algo inclinada, y pasa por el lugar de los planetas: ahí queda el centro de la galaxia
    var suelo = van.b, fu = vista === "planetas" || vista === "andromeda" || vista === "estacion" ? .5 : 1, nucleo = .5, gi = movil ? -.66 : -.2, cx0 = gal.x, cy0 = gal.y, me = (Math.max(cx0, W - cx0) + W * .1) / Math.cos(gi);
    var A = [cx0 - Math.cos(gi) * me, cy0 - Math.sin(gi) * me], dx = 2 * me * Math.cos(gi), dy = 2 * me * Math.sin(gi), L = 2 * me, nx = -dy / L, ny = dx / L, an = (movil ? Math.max(84, W * .24) : suelo * .17) * (via ? 1.15 : 1); banda = { x: cx0, y: cy0, nx: nx, ny: ny, an: an * .75 };
    function en(t, d){ return [A[0] + dx * t + nx * d, A[1] + dy * t + ny * d]; }
    function mancha(q, rad, col, a){ var m = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], rad); m.addColorStop(0, "rgba(" + col + "," + a + ")"); m.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = m; g.fillRect(q[0] - rad, q[1] - rad, rad * 2, rad * 2); }
    g.fillStyle = "rgba(70,84,128,.1)"; g.fillRect(0, 0, W, H); // el mismo tono en todo el cielo, sin cortes
    g.globalCompositeOperation = "lighter";
    for(i = 0; i < 70; i++) mancha(en(z(), gau() * an * .7), an * (.7 + z() * .9), ["118,132,176", "150,132,160", "176,158,142"][i % 3], (.035 + z() * .035) * fu);
    var ang = Math.atan2(dy, dx);
    function veta(q, largo, ancho, col, a){ g.save(); g.translate(q[0], q[1]); g.rotate(ang + (z() - .5) * .5); g.scale(largo, ancho); var m = g.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, "rgba(" + col + "," + a + ")"); m.addColorStop(.5, "rgba(" + col + "," + a * .42 + ")"); m.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore(); }
    function cerca(t){ return Math.exp(-Math.pow((t - nucleo) * L / (W * (movil ? .42 : .22)), 2)); } // 1 en el centro de la galaxia
    if(via){
      for(i = 0; i < 260; i++){ var tv = z() * 1.1 - .05, k = cerca(tv); veta(en(tv, gau() * an * (.26 + k * .2)), an * (.3 + z() * .6), an * (.08 + z() * .16), k * .9 > z() ? "240,196,142" : ["136,156,214", "172,152,190", "196,176,170"][i % 3], .07 + z() * .06); }
      veta(en(nucleo, 0), an * 1.9, an * .72, "255,206,146", .34); veta(en(nucleo, 0), an * .8, an * .34, "255,232,196", .34);
      for(i = 0; i < 12; i++) mancha(en(z(), gau() * an * .3), an * (.05 + z() * .07), "240,92,128", .3 + z() * .16); // nubes donde nacen estrellas
      g.globalCompositeOperation = "source-over"; // el polvo que la parte en dos, en vetas a lo largo de la franja
      for(i = 0; i < 330; i++){ var td = i / 330 * 1.1 - .05, ce = an * (.05 * Math.sin(td * 11) + .03 * Math.sin(td * 29)); veta(en(td, ce + gau() * an * (i % 4 ? .1 : .3)), an * (.1 + z() * .3), an * (.02 + z() * .06), "26,19,20", (i % 4 ? .34 : .2) + z() * .22); }
    }
    if(via){ g.globalCompositeOperation = "source-over"; veta(en(nucleo, 0), an * .75, an * .3, "255,214,160", .34); veta(en(nucleo, 0), an * .3, an * .15, "255,238,208", .5); } // el centro, tibio y brillante
    g.globalCompositeOperation = "destination-out"; // la franja oscura de polvo
    if(!via) for(i = 0; i < 46; i++){ var t = i / 46; mancha(en(t, an * .16 * Math.sin(t * 9) + gau() * an * .14), an * (.16 + z() * .26), "0,0,0", .2 + z() * .2); }
    g.globalCompositeOperation = "source-over"; var n = Math.round(W * H / (movil ? 420 : 520) * (via ? 3 : 1));
    for(i = 0; i < n; i++){
      var q = i % 5 < (via ? 4 : 3) ? en(z(), gau() * an * (via ? .62 : 1.1)) : [z() * W, z() * suelo], b = Math.pow(z(), 5);
      g.globalAlpha = .16 + z() * .34 + b * .4; g.fillStyle = ["#fff", "#dfe8ff", "#fff0dc"][i % 3]; var s = (via && i % 5 < 4 ? .36 : .5) + b * 1.1; g.beginPath(); g.arc(q[0], q[1], s, 0, 7); g.fill();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; // apenas más suave detrás del texto, sin que se note un borde
    g.save(); // con degradado y no con filter: Safari y los navegadores de iPhone no lo aplican en el lienzo y se ve un cuadro
    g.translate((texto.x + texto.r) / 2, (texto.y + texto.b) / 2); g.scale((texto.r - texto.x) * .8, (texto.b - texto.y) * .95);
    var suave = g.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, .42], [.35, .37], [.55, .25], [.75, .1], [.9, .02], [1, 0]].forEach(function(q){ suave.addColorStop(q[0], "rgba(0,0,0," + q[1] * (via ? 1.6 : 1) + ")"); });
    g.fillStyle = suave; g.fillRect(-1, -1, 2, 2); g.restore(); g.globalCompositeOperation = "source-over";
  }
  // ---- piezas
  var COL = { r: "255,176,136", a: "190,214,255", w: "255,250,238" }, BRI = {};
  Object.keys(COL).forEach(function(k){ var s = document.createElement("canvas"); s.width = s.height = 64; var g = s.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(" + COL[k] + ",.9)"); q.addColorStop(.18, "rgba(" + COL[k] + ",.42)"); q.addColorStop(.5, "rgba(" + COL[k] + ",.1)"); q.addColorStop(1, "rgba(" + COL[k] + ",0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); BRI[k] = s; });
  function ent(v){ return Math.max(0, Math.min(1, v)); }
  function suave(v){ v = ent(v); return v * v * (3 - 2 * v); }
  function estrella(x, y, r, col, a){
    c.globalAlpha = a * .85; var h = r * 5.2; c.drawImage(BRI[col] || BRI.w, x - h, y - h, h * 2, h * 2);
    c.globalAlpha = a; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function letra(t, x, y, px, peso, col, al, a, max){
    c.font = peso + " " + px + "px " + FUENTE; while(max && px > 10 && c.measureText(t).width > max){ px -= .5; c.font = peso + " " + px + "px " + FUENTE; }
    c.textAlign = al; c.textBaseline = "alphabetic"; c.globalAlpha = a; c.shadowColor = "rgba(8,14,20,.9)"; c.shadowBlur = 7; c.fillStyle = col; c.fillText(t, x, y); c.shadowBlur = 0; return c.measureText(t).width;
  }
  // ---- descripción: nada se muestra solo. Al pasar el mouse por encima (o tocar, en celular) aparece una ficha fuera del lienzo, por delante de todo
  var ficha = document.createElement("div"), mouse = null, zona = null, hov = 0, dicho = "", tocoT = 0; ficha.className = "cielo-ficha"; ficha.innerHTML = "<b></b><span></span><em></em>"; document.body.appendChild(ficha);
  function encima(){
    if(!mouse || !zona || saliendo) return false; var o = cv.getBoundingClientRect(), x = mouse.x - o.left, y = mouse.y - o.top; if(y > van.y || dentro(texto, x, y, 0) && zona.via || Math.hypot(x - (emblema.x + emblema.r) / 2, y - (emblema.y + emblema.b) / 2) < (emblema.r - emblema.x) / 2) return false;
    if(zona.via) return Math.abs((x - banda.x) * banda.nx + (y - banda.y) * banda.ny) < banda.an;
    if(zona.giro !== undefined){ var a = x - zona.x, b = y - zona.y, c1 = Math.cos(zona.giro), s1 = Math.sin(zona.giro); return Math.pow((a * c1 + b * s1) / (zona.rx + 8), 2) + Math.pow((b * c1 - a * s1) / (zona.ry + 8), 2) < 1; }
    return x > zona.x - 16 && x < zona.r + 16 && y > zona.y - 16 && y < zona.b + 16;
  }
  function cruza(a, b){ return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  function fichar(o){
    if(detenido || cambiando) return;
    var si = !!o && encima() && !((o.k || o.cr) && !window.matchMedia("(hover:hover)").matches), /* en celular, los que se agrandan no llevan ficha */ clave = si ? tx(o.n) + tx(o.d) + (o.cr && grandeE ? "+" : "") : ""; hov += ((si ? 1 : 0) - hov) * .3; if(hov < .01) hov = 0; if(K.quieto.matches) hov = si ? 1 : 0; if(clave === dicho) return; dicho = clave; ficha.classList.toggle("si", si); if(!si) return;
    ficha.firstChild.textContent = tx(o.n); var ra = window.matchMedia("(hover:hover)").matches; ficha.children[2].textContent = ""; // planetas, estación y astronauta: solo el nombre y qué se puede hacer
    ficha.children[1].textContent = !o.k && !o.cr ? tx(o.d) : tx(!o.cr || !grandeE ? (ra ? ["Doble clic para acercarte", "Double-click to get closer", "Clique duplo para se aproximar"] : ["Toca dos veces para acercarte", "Double-tap to get closer", "Toque duas vezes para se aproximar"]) : ra ? ["Doble clic o Esc para alejarte", "Double-click or Esc to move away", "Clique duplo ou Esc para se afastar"] : ["Toca dos veces para alejarte", "Double-tap to move away", "Toque duas vezes para se afastar"]);
    // junto a lo que describe, en el primer lado donde no tape el logo, los textos ni el menú
    var q = cv.getBoundingClientRect(), z = zona.via ? { x: gal.x - 20, r: gal.x + 20, y: banda.y - banda.an * .6, b: banda.y + banda.an * .6 } : zona.giro !== undefined ? { x: zona.x - zona.bx, r: zona.x + zona.bx, y: zona.y - zona.by, b: zona.y + zona.by } : zona, w = ficha.offsetWidth, h = ficha.offsetHeight, mx = (z.x + z.r) / 2, my = (z.y + z.b) / 2, m = 8;
    var evita = [].map.call(document.querySelectorAll(".hero__logo .emblema,.hero__txt h1,.hero__txt .sub,.hero__cta>*,.nav,.pruebas,.cuentas"), function(n){ return n.getBoundingClientRect(); }).concat([{ left: z.x + q.left, right: z.r + q.left, top: z.y + q.top, bottom: z.b + q.top, width: 1 }]), alto = Math.min(window.innerHeight, q.bottom), mejor = null;
    [[mx - w / 2, z.b + 10], [mx - w / 2, z.y - h - 10], [z.r + 10, my - h / 2], [z.x - w - 10, my - h / 2], [mx - w / 2, z.b - h - 8], [mx - w / 2, my - h / 2]].forEach(function(p){
      var x = Math.max(m, Math.min(window.innerWidth - w - m, p[0] + q.left)), y = Math.max(m, Math.min(alto - h - m, p[1] + q.top)), c = { left: x, top: y, right: x + w, bottom: y + h }, n = evita.reduce(function(t, e){ return t + (e.width && cruza(c, e) ? (Math.min(c.right, e.right) - Math.max(c.left, e.left)) * (Math.min(c.bottom, e.bottom) - Math.max(c.top, e.top)) : 0); }, 0); if(!mejor || n < mejor.n - 40) mejor = { x: x, y: y, n: n };
    });
    ficha.style.left = Math.round(mejor.x) + "px"; ficha.style.top = Math.round(mejor.y) + "px";
  }
  function apunta(e){
    if(fin) return; if(e.type === "pointerleave"){ if(e.pointerType === "mouse") mouse = null; return; } clearTimeout(tocoT);
    if(e.pointerType === "mouse" ? e.type === "pointerdown" : e.type !== "pointerdown") return;
    mouse = e.target.closest && e.target.closest("a,button,summary,.nav,.pruebas,.cuentas,dialog") || !K.doc.classList.contains("en-inicio") ? null : { x: e.clientX, y: e.clientY };
    if(e.pointerType !== "mouse" && mouse) tocoT = setTimeout(function(){ mouse = null; }, 5000); if(K.quieto.matches) fija();
  }
  ["pointermove", "pointerdown"].forEach(function(t){ document.addEventListener(t, apunta, { passive: true }); }); K.doc.addEventListener("pointerleave", apunta);
  // ---- constelación: se encienden sus estrellas, se unen de a una y aparece el nombre
  function colocar(f, z){
    if(f._z === z) return f._g; f._z = z; var o = proyectar(f), mejor = z.map(function(q){ return [Math.min((q.r - q.x - 24) / o.w, (q.b - q.y - 24) / o.h), q]; }).sort(function(a, b){ return b[0] - a[0]; })[0][1]; f._q = mejor; return f._g = calcular(f, mejor);
  }
  function proyectar(f){ // centrada en 0,0 y en grados
    var ra = 0, de = 0, m = f.e.length; f.e.forEach(function(q){ ra += q[0]; de += q[1]; }); ra /= m; de /= m;
    var s = f.sur ? -1 : 1, cs = Math.cos(de * Math.PI / 180), P = f.e.map(function(q){ return [s * (q[0] - ra) * 15 * cs, s * (q[1] - de)]; });
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; P.forEach(function(q){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    return { p: P.map(function(q){ return [q[0] - (x0 + x1) / 2, q[1] - (y0 + y1) / 2]; }), w: x1 - x0, h: y1 - y0 };
  }
  function calcular(f, z){
    var o = proyectar(f), w = z.r - z.x, h = z.b - z.y, angosta = !movil && w < 300;
    // en el hueco angosto, Orión deja lugar a la derecha para el nombre de Las Tres Marías
    var margen = movil ? 14 : 12, aire = 0, k = Math.min((w - margen * 2 - aire) / o.w, (h - 24) / o.h, (movil ? 176 : 360) / Math.max(o.w, o.h));
    var cx = (z.x + z.r) / 2, alto = o.h * k, cy = z.y + 12 + alto / 2 + (movil ? Math.max(0, (h - 24 - alto) / 2) : 0);
    var p = o.p.map(function(q){ return [cx - aire / 2 + q[0] * k, cy + q[1] * k]; }), muestra = p.slice();
    f.l.forEach(function(ca){ for(var i = 1; i < ca.length; i++) for(var j = 1; j < 10; j++) muestra.push([p[ca[i - 1]][0] + (p[ca[i]][0] - p[ca[i - 1]][0]) * j / 10, p[ca[i - 1]][1] + (p[ca[i]][1] - p[ca[i - 1]][1]) * j / 10]); });
    c.font = "600 12px " + FUENTE;
    var nom = f.e.map(function(q, i){ // el nombre de cada estrella va donde menos tapa las líneas y las otras estrellas
      if(!q[4]) return null; var n = typeof q[4] === "string" ? q[4] : tx(q[4]), an = c.measureText(n).width, mejor = null;
      [[12, 4], [-12 - an, 4], [10, -10], [-10 - an, -10], [10, 19], [-10 - an, 19], [-an / 2, -15], [-an / 2, 25]].forEach(function(o){
        var X = p[i][0] + o[0], Y = p[i][1] + o[1], d = 40; if(X < z.x - (angosta ? 0 : 20) || X + an > z.r - (angosta ? 22 : -20)) return;
        muestra.forEach(function(m, k){ if(k === i) return; d = Math.min(d, Math.hypot(Math.max(X - m[0], 0, m[0] - X - an), Math.max(Y - 10 - m[1], 0, m[1] - Y - 2))); });
        if(!mejor || d > mejor[3] + .5) mejor = [n, X, Y, d];
      }); return mejor;
    });
    return { p: p, nom: nom, caja: { x: Math.min.apply(0, p.map(function(q){ return q[0]; })), r: Math.max.apply(0, p.map(function(q){ return q[0]; })), y: Math.min.apply(0, p.map(function(q){ return q[1]; })), b: Math.max.apply(0, p.map(function(q){ return q[1]; })) } };
  }
  function figura(f, z, u, D){
    var g = colocar(f, z); z = f._q; var sale = 1 - suave((u - D + 1.5) / 1.4), esc1 = movil ? .74 : 1, tramos = []; if(sale <= 0) return;
    f.l.forEach(function(ca){ for(var i = 1; i < ca.length; i++) tramos.push([ca[i - 1], ca[i]]); });
    c.strokeStyle = "#a9c4e4"; c.lineWidth = movil ? 1 : 1.3; c.lineCap = "round"; var pasoL = 3 / tramos.length;
    tramos.forEach(function(q, i){
      var v = suave((u - 1.3 - i * pasoL) / Math.max(.28, pasoL)); if(!v) return; var a = g.p[q[0]], b = g.p[q[1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.min(7 * esc1, L * .22) / L;
      c.globalAlpha = .72 * sale; c.beginPath(); c.moveTo(a[0] + (b[0] - a[0]) * h, a[1] + (b[1] - a[1]) * h); var e = h + (1 - 2 * h) * v; c.lineTo(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); c.stroke();
    });
    f.e.forEach(function(q, i){
      var a = suave((u - (i * 5 % f.e.length) * .09) / .7) * sale; if(!a) return;
      var r = Math.max(1, 3.5 - q[2] * .62) * esc1 * (1 + .07 * Math.sin(u * 3.1 + i * 1.9)), m = f.marias && f.marias.indexOf(i) >= 0; if(m) r *= 1 + .45 * suave((u - 4.2) / .8) * (.8 + .2 * Math.sin(u * 2.4));
      estrella(g.p[i][0], g.p[i][1], r, q[3] || "w", a);
      if(g.nom[i] && !movil && hov) letra(g.nom[i][0], g.nom[i][1], g.nom[i][2], 12, 600, "#dbe6f2", "left", hov * sale);
    });
    if(f.marias){
      var a3 = hov * sale;
      if(a3){ // a la derecha del cinturón o, si choca con el logo o el borde, a la izquierda
        var xs = f.marias.map(function(i){ return g.p[i][0]; }), by = g.p[f.marias[1]][1], ra = movil ? 10 : 22, px = movil ? 11 : 14; c.font = "700 " + px + "px " + FUENTE;
        var t = tx(f.tm), dr = Math.max.apply(0, xs) + 12, iz = Math.min.apply(0, xs) - 12, er = (emblema.r - emblema.x) / 2 + 8, dy = Math.abs(by - (emblema.y + emblema.b) / 2), tope = movil ? W - 4 : dy < er ? (emblema.x + emblema.r) / 2 - Math.sqrt(er * er - dy * dy) : emblema.r, lin = [t];
        function ancho(){ return Math.max.apply(0, lin.map(function(v){ return c.measureText(v).width; })) + ra + 6; }
        if(dr + ancho() > tope){ var pt = t.split(" "); lin = [pt.slice(0, -1).join(" "), pt[pt.length - 1]]; px = 12; ra = 8; c.font = "700 " + px + "px " + FUENTE; }
        var si = dr + ancho() <= tope || (movil && iz - ancho() < emblema.r + 8) ? 1 : -1, bx = si > 0 ? dr : iz;
        c.globalAlpha = a3 * .8; c.strokeStyle = "#ffd98a"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + ra * si, by); c.stroke();
        lin.forEach(function(v, n){ letra(v, bx + (ra + 5) * si, by + 4.5 + (n - (lin.length - 1) / 2) * 14, px, 700, "#ffd98a", si > 0 ? "left" : "right", a3); });
      }
    }
    if(sale > .4) zona = g.caja;
  }
  // ---- planetas, como en un telescopio
  function bola(x, y, r, tonos, a){
    var g = c.createLinearGradient(0, y - r, 0, y + r); tonos.forEach(function(q){ g.addColorStop(q[0], q[1]); }); c.globalAlpha = a; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function sombra(x, y, r){ var g = c.createRadialGradient(x - r * .42, y - r * .38, r * .15, x - r * .1, y - r * .05, r * 1.12); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(.45, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(3,7,12,.86)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  var llego = {};
  function planeta(o, x, y, r, u, D){
    var real = K.astro ? K.astro(o.k, r) : false; if(real === null){ if(K.quieto.matches) setTimeout(function(){ if(!fin) fija(); }, 400); else llego[o.k] = u; return; } // la imagen viene en camino: aparece apenas llega
    var a = suave((u - (real && llego[o.k] < u ? llego[o.k] : 0)) / 1.3) * (1 - suave((u - D + 1.5) / 1.4)); if(!a) return; if(a > .4) zona = o.k === "saturno" ? { x: x, y: y, giro: -.3, rx: r * 2.36, ry: r, bx: r * 2.3, by: r * 1.1 } : { x: x, y: y, giro: 0, rx: r, ry: r, bx: r, by: r }; r *= .9 + .1 * suave(u / 1.6); if(zona) zona.rr = r; var i;
    if(real){
      if(o.k === "jupiter") for(i = 0; i < 4; i++){ var w1 = u * [.5, .36, .25, .16][i] + i * 2.1, q1 = Math.cos(w1) * r * (1.35 + i * .34); if(Math.sin(w1) < 0 && Math.abs(q1) < r) continue; c.globalAlpha = a; c.fillStyle = "#f3ead8"; c.beginPath(); c.arc(x + q1, y + q1 * -.1, [1.9, 1.7, 2.3, 2.1][i] * Math.max(1, r / 45), 0, 7); c.fill(); }
      if(o.k === "venus"){ c.globalAlpha = a * .4; c.drawImage(BRI.w, x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2); }
      c.globalAlpha = a; c.drawImage(real.c, x - r * real.m, y - r * real.m, r * real.m * 2, r * real.m * 2); return;
    }
    if(o.k === "saturno"){
      function anillos(ini, fi){ [[2.28, .16, "#b9a27c"], [2.02, .3, "#dcc79c"], [1.62, .22, "#a89273"], [1.38, .12, "#7f715d"]].forEach(function(q){ c.globalAlpha = a * .92; c.strokeStyle = q[2]; c.lineWidth = r * q[1]; c.beginPath(); c.ellipse(0, 0, r * q[0], r * q[0] * .34, 0, ini, fi); c.stroke(); }); }
      c.save(); c.translate(x, y); c.rotate(-.3); c.lineCap = "butt"; anillos(Math.PI, Math.PI * 2); bola(0, 0, r, [[0, "#b99f70"], [.28, "#e6d1a0"], [.42, "#cfb585"], [.56, "#ecdcb2"], [.74, "#c4a878"], [1, "#97805a"]], a); sombra(0, 0, r); anillos(0, Math.PI); c.restore();
    } else if(o.k === "jupiter"){
      for(i = 0; i < 4; i++){ var w = u * [.5, .36, .25, .16][i] + i * 2.1, q = Math.cos(w) * r * (1.35 + i * .34); if(Math.sin(w) < 0 && Math.abs(q) < r) continue; c.globalAlpha = a; c.fillStyle = "#f3ead8"; c.beginPath(); c.arc(x + q, y + q * -.1, [1.9, 1.7, 2.3, 2.1][i] * Math.max(1, r / 45), 0, 7); c.fill(); }
      bola(x, y, r, [[0, "#9d8468"], [.16, "#d9c4a3"], [.3, "#a9764f"], [.38, "#b98a62"], [.42, "#efe1c8"], [.54, "#f2e6d0"], [.58, "#b07a52"], [.68, "#c99b72"], [.74, "#e2cfae"], [1, "#8f765c"]], a);
      var gx = x + ((u * r * .11 + r * .3) % (r * 3)) - r * 1.2; c.fillStyle = "#b4512f"; c.beginPath(); c.ellipse(gx, y + r * .3, r * .24, r * .13, 0, 0, 7); c.fill(); sombra(x, y, r);
    } else if(o.k === "marte"){
      bola(x, y, r, [[0, "#c2603a"], [.5, "#d2734a"], [1, "#a64a2b"]], a); c.fillStyle = "rgba(92,40,26,.42)"; [[-.2, .1, .5, .16], [.45, -.12, .34, .12], [-.65, -.2, .3, .1], [.1, .42, .4, .1], [1.1, .08, .4, .15]].forEach(function(q){ var d = ((q[0] + u * .045 + 1.4) % 2.8) - 1.4; c.beginPath(); c.ellipse(x + d * r, y + q[1] * r, q[2] * r, q[3] * r, .2, 0, 7); c.fill(); });
      c.fillStyle = "rgba(255,248,240,.92)"; c.beginPath(); c.ellipse(x + r * .1, y - r * .95, r * .34, r * .13, 0, 0, 7); c.fill(); sombra(x, y, r);
    } else if(o.k !== "venus"){
      bola(x, y, r, o.k === "urano" ? [[0, "#b4e4ea"], [1, "#7fa9b2"]] : o.k === "neptuno" ? [[0, "#33409a"], [.5, "#4076d0"], [1, "#333c96"]] : [[0, "#a19c97"], [.5, "#87827e"], [1, "#6f6b68"]], a); sombra(x, y, r);
    } else {
      c.globalAlpha = a * .6; c.drawImage(BRI.w, x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
      bola(x, y, r, [[0, "#f3e3b8"], [.35, "#fff4d6"], [.6, "#ecd7a2"], [1, "#d9bf86"]], a); sombra(x, y, r);
    }
  }
  // ---- Andrómeda: el disco se pinta una vez de frente, con sus brazos y el polvo, y se dibuja inclinado mientras gira muy lento
  var disco = null;
  function pintarDisco(){
    var N = 720, m = N / 2, s = document.createElement("canvas"); s.width = s.height = N; var g = s.getContext("2d"), z = azar(31), i;
    function gau(){ return (z() + z() + z() + z() - 2) * .87; }
    function mancha(x, y, r, col, a){ var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    function brazo(r, k){ return k * Math.PI + Math.log(r / .09) * 2.9; } // espiral
    var q = g.createRadialGradient(m, m, 0, m, m, m); [[0, "255,226,184,.95"], [.1, "250,212,170,.7"], [.24, "214,188,178,.42"], [.5, "150,164,206,.26"], [.78, "112,138,200,.11"], [1, "100,130,200,0"]].forEach(function(v){ q.addColorStop(v[0], "rgba(" + v[1] + ")"); }); g.fillStyle = q; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = "lighter";
    for(i = 0; i < 900; i++){ var r = .2 + z() * .72, a = brazo(r, i % 2) + gau() * .34, x = m + Math.cos(a) * r * m, y = m + Math.sin(a) * r * m; mancha(x, y, m * (.025 + z() * .06), i % 23 ? "142,172,236" : "244,120,150", (i % 23 ? .1 : .3) * (1.1 - r)); }
    g.globalCompositeOperation = "destination-out"; // el polvo, por el borde interior de cada brazo
    for(i = 0; i < 620; i++){ var rd = .24 + z() * .6, ad = brazo(rd, i % 2) + .62 + gau() * .12; mancha(m + Math.cos(ad) * rd * m, m + Math.sin(ad) * rd * m, m * (.018 + z() * .04), "0,0,0", .34); }
    g.globalCompositeOperation = "source-over";
    for(i = 0; i < 5200; i++){ var re = Math.min(.97, .1 - Math.log(1 - z() * .96) * .27), ae = i % 3 ? brazo(re, i % 2) + gau() * .5 : z() * 7; g.globalAlpha = (.2 + z() * .6) * (1.05 - re); g.fillStyle = re < .3 ? "#ffe9c8" : ["#dfe9ff", "#fff", "#bcd2ff"][i % 3]; g.beginPath(); g.arc(m + Math.cos(ae) * re * m, m + Math.sin(ae) * re * m, .5 + Math.pow(z(), 4) * 1.3, 0, 7); g.fill(); }
    g.globalAlpha = 1; return s;
  }
  function halo(x, y, rx, ry, giro, paradas, a){ c.save(); c.translate(x, y); c.rotate(giro); c.scale(rx, ry); var g = c.createRadialGradient(0, 0, 0, 0, 0, 1); paradas.forEach(function(q){ g.addColorStop(q[0], q[1]); }); c.globalAlpha = a; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
  function andromeda(x, y, S, t, a, giro){
    if(!a) return; if(!disco) disco = pintarDisco(); var cs = Math.cos(giro), sn = Math.sin(giro), INC = .33;
    if(a > .4) zona = { x: x, y: y, giro: giro, rx: S * .8, ry: S * .27, bx: S * .42, by: S * .36 };
    halo(x, y, S * 1.3, S * .52, giro, [[0, "rgba(176,184,220,.3)"], [.5, "rgba(130,146,200,.1)"], [1, "rgba(120,140,200,0)"]], a);
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(giro); c.scale(1, INC); c.rotate(t * -.014); c.drawImage(disco, -S, -S, S * 2, S * 2); c.restore();
    halo(x, y, S * .3, S * .15, giro, [[0, "rgba(255,246,226,1)"], [.16, "rgba(255,232,196,.82)"], [.5, "rgba(250,208,160,.28)"], [1, "rgba(240,190,140,0)"]], a);
    // sus dos galaxias vecinas
    [[-.16, .27, .05, .045, "M32"], [.3, -.42, .11, .055, "M110"]].forEach(function(q){
      var X = x + (q[0] * cs - q[1] * sn) * S, Y = y + (q[0] * sn + q[1] * cs) * S; halo(X, Y, S * q[2], S * q[3], giro + .5, [[0, "rgba(255,240,216,.95)"], [.3, "rgba(240,216,186,.5)"], [1, "rgba(220,200,190,0)"]], a);
      if(!movil && hov && !dentro(texto, X, Y, 20) && !dentro(emblema, X, Y, 26)) letra(q[4], X, Y - S * .055 - 7, 12, 600, "#dbe6f2", "center", hov);
    });
  }
  // ---- Estación Espacial Internacional: gira muy lento, ida y vuelta, fundiendo cada cuadro con el siguiente. El astronauta la rodea en su órbita: grande al pasar
  // por delante, chico por detrás (con perspectiva real), y da una vuelta sobre sí mismo en cada órbita
  var CUA = {}, EF = { n: 41, col: 5, w: 760, h: 420 }, AF = { n: 180, col: 15, w: 200, h: 232 }, llegoE = -1;
  function cuadros(n){ // la hoja de fotogramas; null mientras se descarga
    var q = CUA[n]; if(q) return q.im || null; q = CUA[n] = {}; var i = new Image();
    i.onload = function(){ function ya(x){ q.im = x; if(!fin) fija(); } if(window.createImageBitmap) createImageBitmap(i).then(ya, function(){ ya(i); }); else ya(i); };
    i.onerror = function(){ setTimeout(function(){ delete CUA[n]; }, 8000); }; i.src = (K.raiz || "") + "img/estacion/" + n + (W < 900 ? "-m" : "") + ".webp"; return null;
  }
  function cuadro(im, F, f, x, y, w, giro, a){
    var kw = im.width / F.col, kh = kw * F.h / F.w, h = w * F.h / F.w, i = Math.floor(f), u = f - i; c.save(); c.translate(x, y); c.rotate(giro);
    [[i, 1], [i + 1, u]].forEach(function(q){ if(q[1] < .02) return; var j = ((q[0] % F.n) + F.n) % F.n; c.globalAlpha = a * q[1]; c.drawImage(im, (j % F.col) * kw, Math.floor(j / F.col) * kh, kw, kh, -w / 2, -h / 2, w, h); }); c.restore();
  }
  // Doble clic: se agranda (o vuelve). De cerca se ve una imagen en alta resolución del cuadro del medio (hd) y otra hoja del astronauta, que se descargan recién ahí
  var grandeE = false, pE = 0, hdE = 0, zE = null, QUIETO = 20;
  function sueltos(n){ var q = CUA[n]; if(q) return q.im || null; q = CUA[n] = {}; var i = new Image(); i.onload = function(){ q.im = i; fija(); }; i.onerror = function(){ delete CUA[n]; }; i.src = (K.raiz || "") + "img/estacion/" + n + ".webp"; return null; }
  function ampliar(si){ if(si === grandeE || (si && !hayE())) return false; grandeE = si; if(si) K.cuenta(null); cuentaS = -1; dicho = "-"; if(K.quieto.matches){ pE = si ? 1 : 0; fija(); } return true; }
  function hayE(){ return !saliendo && !detenido && zE && lista[actual] && (vista === "estacion" || lista[actual].iss); }
  function tocaE(x, y, m){ if(!hayE()) return false; return zE.some(function(q){ if(q.giro === undefined) return x > q.x - m && x < q.r + m && y > q.y - m && y < q.b + m; var a = x - q.x, b = y - q.y, c1 = Math.cos(q.giro), s1 = Math.sin(q.giro); return Math.pow((a * c1 + b * s1) / (q.rx + m), 2) + Math.pow((b * c1 - a * s1) / (q.ry + m), 2) < 1; }); }
  function lugarG(){ // de cerca, sin pasar por los textos; con la escoba, casi de lado a lado
    var li = K.doc.classList.contains("sin-textos"), h = van.y - techo;
    if(movil) return li ? { x: W * .5, y: techo + h * .36, S: W * 1.7, g: .1 } : { x: W * .8, y: (techo + texto.y) / 2 + 4, S: W * 1.2, g: .4 };
    return li ? { x: W * .53, y: techo + h * .45, S: Math.min(W * .98, h * 2.3), g: .08 } : { x: (texto.r + emblema.x) / 2 + 10, y: techo + h * .42, S: Math.min(W * .8, h * 2), g: 1.24 };
  }
  // dónde va: en el espacio libre entre el título y el logo; con la escoba (sin textos), grande y al centro del cielo. Pasa de un lugar a otro de a poco
  var LE = null;
  function lugarE(){
    if(K.doc.classList.contains("sin-textos")) return movil ? { x: W * .5, y: techo + W * .42, S: W * .94, g: 0 } : { x: W * .57, y: techo + (van.y - techo) * .4, S: Math.min(W * .52, (van.y - techo) * 1.25, 800), g: .06 };
    if(movil) return { x: gal.x - 4, y: gal.y + 6, S: Math.min(W * .66, 290), g: 0 };
    var z = ZONAS[1] || ZONAS[0], an = z.r - z.x; return { x: (z.x + z.r) / 2 + 6, y: Math.min((z.y + z.b) / 2, z.y + 90), S: Math.max(270, Math.min(an * 1.14, 480)), g: .43 };
  }
  function estacion(t, a, o){ // devuelve lo que se describe: la estación o, si el mouse está sobre él, el astronauta
    var im = cuadros("estacion"), as = cuadros("astronauta"); if(!im || !as){ llegoE = t; return o; } if(llegoE >= 0 && !K.quieto.matches) a *= suave((t - llegoE) / 1.4); if(a <= 0){ LE = null; return o; }
    var m = lugarE(); if(!LE || K.quieto.matches) LE = m; else ["x", "y", "S", "g"].forEach(function(q){ LE[q] += (m[q] - LE[q]) * .07; });
    if(!K.quieto.matches) pE = Math.max(0, Math.min(1, pE + (grandeE ? 1 : -1) * Math.min(.05, Math.max(0, t - (estacion.t || t))) / 2.2)); estacion.t = t;
    var e = suave(pE), G = e ? lugarG() : LE, sale = { S: Math.exp(Math.log(LE.S) + (Math.log(G.S) - Math.log(LE.S)) * e) }, kr = G.S === LE.S ? e : (sale.S - LE.S) / (G.S - LE.S); ["x", "y"].forEach(function(q){ sale[q] = LE[q] + (G[q] - LE[q]) * kr; }); sale.g = LE.g + (G.g - LE.g) * e;
    var S = sale.S, x = sale.x + Math.sin(t * .09) * 5, y = sale.y + Math.sin(t * .13 + 1) * 4 * (1 + e * 2), gi = sale.g + (.02 + .03 * e) * Math.sin(t * .07 * (1 + e * .6));
    var w = t * 2 * Math.PI / 46 + .5, z = Math.sin(w), k = 1.9 / (1.9 - z), libre = K.doc.classList.contains("sin-textos"), ax = x + Math.cos(w) * ((movil ? .34 : .4) - (libre ? 0 : .3 * Math.max(0, z) * Math.max(0, Math.cos(w)))) * S * k /* sin meterse tras el logo ni salirse */, ay = y + (z * (movil && !libre && z > 0 ? .19 - .15 * e : .19) /* en celular, de cerca, sin bajar hasta los textos */ + Math.cos(w) * (movil ? .05 : .1)) * S * k, ah = S * (.135 - .045 * e) * k, f = 90 - (w - Math.PI / 2) / (2 * Math.PI) * AF.n, giro = .13 * Math.sin(w + .8) + .05 * Math.sin(t * .31);
    function hombre(){ var hs = !movil && e > 0 ? sueltos("astronauta-hd") : null; cuadro(hs || as, AF, ((f % AF.n) + AF.n) % AF.n, ax, ay, ah * AF.w / AF.h, giro, a); }
    if(z < 0) hombre(); var ci = (.5 - .5 * Math.cos(t * 2 * Math.PI / 80 + 1.2)) * (EF.n - 1.001), hd = e > 0 ? sueltos("estacion-hd") : null; ci += (QUIETO - ci) * e;
    hdE = hd && e >= .999 ? (K.quieto.matches ? 1 : Math.min(1, hdE + .06)) : 0;
    if(hdE < 1) cuadro(im, EF, ci, x, y, S, gi, a); if(hdE){ c.save(); c.translate(x, y); c.rotate(gi); c.globalAlpha = a * hdE; c.drawImage(hd, -S / 2, -S * EF.h / EF.w / 2, S, S * EF.h / EF.w); c.restore(); } if(z >= 0) hombre();
    if(e){ var gr = c.createLinearGradient(0, techo * .5, 0, techo * 1.7); gr.addColorStop(0, "rgba(12,17,22," + .74 * e + ")"); gr.addColorStop(1, "rgba(12,17,22,0)"); c.save(); c.globalAlpha = 1; c.globalCompositeOperation = "source-atop"; c.fillStyle = gr; c.fillRect(0, 0, W, techo * 1.7); c.restore(); } // arriba más oscuro, para que el menú se lea
    zE = null; if(a < .4) return o; zona = { x: ax - ah * .36, r: ax + ah * .36, y: ay - ah * .46, b: ay + ah * .46 }; zE = [zona]; if(encima()) return AST;
    zona = { x: x, y: y, giro: gi - .4, rx: S * .5, ry: S * .17, bx: S * .46, by: S * .27 }; zE.push(zona); return o;
  }
  // ---- satélites: un punto que cruza firme, sin titilar, y se apaga al entrar en la sombra de la Tierra. Uno de cada tres es un tren
  function satelite(t){
    var CICLO = 17, i = Math.floor((t + 12) / CICLO), u = (t + 12) - i * CICLO, z = azar(i * 7919 + 11); z(); z(); if(u > 11 || i < 0) return;
    var va = z() > .5, tren = i % 3 === 1, y0 = techo + 14 + z() * H * .1, y1 = techo + 14 + z() * H * .16, n = tren ? 9 : 1;
    for(var j = 0; j < n; j++){
      var k = u / 11 - j * (movil ? .03 : .013), v = va ? k : 1 - k, x = -20 + v * (W + 40), y = y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * H * .035, a = suave(k * 9) * (1 - suave((k - .8) / .16)); if(a <= 0) continue;
      var des = tren ? 0 : Math.pow(ent(1 - Math.abs(k - .45) * 9), 2); // destello del sol en sus paneles
      estrella(x, y, (tren ? 1.15 : 1.5) + des * 1.6, "w", a * (tren ? .85 : .95));
    }
  }
  function dentro(q, x, y, m){ return q && x > q.x - m && x < q.r + m && y > q.y - m && y < q.b + m; }
  // ---- secuencia
  var D = 12, lista = [], armada = "", actual = 0, desde = 0, vuelta = 0, reloj = 0, cuentaS = -1;
  // Todo sale al azar y sin repetirse. bolsa(): vueltas completas revueltas, así nada vuelve a salir hasta que hayan pasado los demás, y nunca dos veces seguidas.
  // En "todo" también cambia siempre el tipo: en cada ronda sale un planeta, una galaxia, una constelación y la estación, en orden al azar
  function revuelve(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clave(x){ return x.n ? x.n[0] : x; }
  function bolsa(a, n, ini){ // ini: con cuál parte
    var l = []; while(l.length < n){ var b; do b = revuelve(a); while(a.length > 1 && l.length && b[0] === l[l.length - 1]); if(!l.length && ini){ b = b.filter(function(x){ return clave(x) !== ini; }); b.unshift(a.filter(function(x){ return clave(x) === ini; })[0]); } l = l.concat(b); }
    while(l.length > 1 && l[l.length - 1] === l[0]) l.pop(); return l; // la lista da la vuelta: el último no puede ser igual al primero
  }
  // con qué parte cada vez que se elige: tampoco se repite hasta que hayan partido los demás. La estación nunca es la primera al abrir la página: sus imágenes son las más pesadas
  function entrada(a){ var E = window._cieloEntradas = window._cieloEntradas || {}, q = E[vista] = E[vista] || { l: [], u: "" }; if(!q.l.length){ do q.l = revuelve(a.map(clave)); while(a.length > 1 && (q.l[0] === q.u || !q.u && q.l[0] === "e")); } return q.u = q.l.shift(); }
  function armar(){
    if(armada === vista) return; armada = vista;
    if(esGalaxia()){ lista = datos(vista === "via" ? VIA : vista === "andromeda" ? AND : EST); return; }
    if(vista !== "todo"){ var P = vista === "planetas" ? PLA : FIG; lista = bolsa(P, 80, entrada(P)); return; }
    var M = { p: bolsa(PLA, 60), g: bolsa([AND, VIA], 60), f: bolsa(FIG, 60), e: [EST] }, n = { p: 0, g: 0, f: 0, e: 0 }, tipos = ["p", "g", "f", "e"];
    lista = bolsa(tipos, 200, entrada(tipos)).map(function(t){ return M[t][n[t]++ % M[t].length]; });
  }
  function siguiente(){ var u = reloj - desde; if(u < D - 1.5) desde = reloj - (D - 1.5); }
  function tamano(){ return movil ? lugar.r * 2.5 : Math.max(300, Math.min(lugar.r * 3.1, 470)); } // Andrómeda pasa por detrás del logo y de las montañas
  function GIRO(){ return movil ? -.95 : -1.02; }
  function dibujar(t){
    if(!ZONAS.length) return;
    c.setTransform(R, 0, 0, R, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    if(t - desde >= D){ actual = (actual + 1) % lista.length; vuelta++; desde = t; }
    if(grandeE && lista[actual].iss && vista === "todo" && t - desde > 4) desde = t - 4; // de cerca no pasa al siguiente
    var o = lista[actual], u = t - desde; if(!o.iss && vista !== "estacion"){ zE = null; grandeE = false; pE = 0; }
    // el valle se abre cuando lo anterior empieza a irse (o, en una galaxia, cada dos datos)
    if(partio < 0){ partio = vuelta; abrir(); } else if(u > D - 1.7 && partio === vuelta){ partio = vuelta + 1; if(!esGalaxia() || partio % 2 === 0){ var ac = actual; actual = (actual + 1) % lista.length; abrir(); actual = ac; } }
    if(esGalaxia()){ // la galaxia queda; el nombre y los datos se turnan
      brillar(false); zona = null; var va = suave((t - inicio) / 1.2); if(vista === "andromeda") andromeda(gal.x, gal.y, tamano(), t, va, GIRO()); else if(vista === "estacion") o = estacion(t, va, o); else if(va > .4) zona = { via: 1 };
      fichar(o); return;
    }
    zona = null;
    satelite(t);
    if(o.v){ if(!brillante && u < D - 1.8) brillar(true); else if(brillante && u >= D - 1.8) brillar(false); if(u > .8 && u < D - 1.5) zona = { via: 1 }; } else brillar(false);
    if(o.v){ /* la pinta su propio lienzo */ }
    else if(o.g) andromeda(gal.x, gal.y, tamano(), t, suave(u / 1.4) * (1 - suave((u - D + 1.5) / 1.4)), GIRO());
    else if(o.iss) o = estacion(t, suave(u / 1.4) * (1 - suave((u - D + 1.5) / 1.4)), o);
    else if(o.k) planeta(o, alto.x, alto.y, alto.r * (o.k === "saturno" ? .6 : .97), u, D); /* todos en el mismo lugar; Saturno, más chico para que quepan sus anillos */ else figura(o, ZONAS, u, D);
    fichar(o);
    var s = Math.max(0, Math.ceil(D - u)); if(s !== cuentaS && !saliendo && !cambiando && !detenido && !grandeE && D < 1e5){ cuentaS = s; K.cuenta(s, tx(o.n), siguiente); }
  }
  medir(); armar(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(!fin){ medir(); armar(); fija(); } });
  function fija(){ if(!K.quieto.matches) return; vuelta = 0; desde = inicio = 0; D = 1e6; dibujar(7); }
  var ro = window.ResizeObserver ? new ResizeObserver(function(){ if(!fin && cv.clientHeight && (cv.clientWidth !== W || cv.clientHeight !== H)){ medir(); armar(); actual %= lista.length; dibujar(reloj); fija(); } }) : null; if(ro) ro.observe(cv);
  var luna = K.lunaFija(), antes = performance.now(), medido = 0;
  (function paso(ahora){
    if(fin) return;
    if(K.quieto.matches){ fija(); return; }
    if(document.hidden || !cv.clientHeight || $("#inicio").classList.contains("quieta") || K.doc.getAttribute("data-theme") !== "dark" && !K.doc.classList.contains("tema-lento")){ setTimeout(function(){ antes = performance.now(); requestAnimationFrame(paso); }, 400); return; }
    requestAnimationFrame(paso); if(K.parado() || detenido){ antes = ahora; return; } if(ahora - antes < (movil ? 40 : 30)) return; // unos 30 cuadros por segundo, 24 en celular
    reloj += Math.min(.2, (ahora - antes) / 1000); antes = ahora;
    if(K.lunaFija() !== luna || (medido < 3 && reloj > medido + 1)){ medido++; luna = K.lunaFija(); medir(); } // la entrada de la van y del texto termina a los 2 s
    dibujar(reloj);
  })(performance.now());
  // Mientras lo de antes se va, se sigue dibujando lo de antes: vista cambia recién en el relevo (si cambiara altiro, lo nuevo se asomaría un instante y volvería a irse)
  function ver(v){
    if(v === pedida || saliendo) return; pedida = v; cambiando = true; clearTimeout(cambioT); K.cuenta(null); ficha.classList.remove("si"); dicho = ""; var ya = K.quieto.matches;
    cv.style.transition = "opacity .3s linear"; cv.style.opacity = 0;
    cambioT = setTimeout(function(){
      if(saliendo) return; vista = pedida; cambiando = grandeE = false; pE = 0; zE = null; cuentaS = -1;
      brillar(false); var viejo = fondo; viejo.style.transitionDuration = ".9s"; fondo = lienzo("constel--fondo", viejo.nextSibling); fondo.style.transitionDuration = ".9s"; viejo.classList.add("se-va"); setTimeout(function(){ viejo.remove(); }, ya ? 0 : 1000);
      actual = vuelta = 0; partio = -1; medir(); armar(); desde = inicio = reloj - (K.parado() ? 3 : 0); /* en pausa no hay entrada: aparece puesto */ c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if(ya) fija(); else dibujar(reloj); cv.style.opacity = "";
    }, ya ? 0 : 320);
  }
  // el planeta que se ve ahora (para acercarse a él, assets/planetas.js); detener(true): queda quieto mientras se mira de cerca
  function planetaVisto(){ var o = lista[actual]; return !saliendo && o && o.k && zona && zona.rx ? { k: o.k, x: zona.x, y: zona.y, r: zona.rr || zona.ry } : null; }
  function detener(si){ detenido = si; if(si){ ficha.classList.remove("si"); dicho = ""; mouse = null; hov = 0; } if(si && !K.quieto.matches){ K.cuenta(null); cuentaS = -1; } }
  function poner(k){ for(var i = 0; i < lista.length; i++){ var j = (actual + i) % lista.length; if(lista[j].k === k){ actual = j; vuelta++; partio = vuelta; desde = reloj - 3; dibujar(reloj); return; } } } // pasa a ese planeta, si está en esta vista
  if(K.astro) PLA.forEach(function(p){ K.astro(p.k, 60); }); // se adelanta la descarga de sus imágenes
  if(vista === "todo") setTimeout(function(){ if(!fin && !saliendo && vista === "todo"){ cuadros("estacion"); cuadros("astronauta"); } }, lista[0].iss ? 0 : 2500); // se adelanta la descarga
  return { ver: ver, tocaEstacion: tocaE, estacionGrande: function(){ return grandeE; }, ampliarEstacion: ampliar, vista: function(){ return pedida; }, poner: poner, planeta: planetaVisto, detener: detener, fin: function(){ saliendo = true; clearTimeout(cambioT); cv.style.transition = cv.style.opacity = ""; if(ro) ro.disconnect(); K.cuenta(null); esc.classList.remove("con-luna"); [].forEach.call(esc.querySelectorAll(".sierra"), function(n){ n.style.transform = ""; }); ficha.classList.remove("si"); setTimeout(function(){ ficha.remove(); }, 300); ["pointermove", "pointerdown"].forEach(function(t){ document.removeEventListener(t, apunta); }); K.doc.removeEventListener("pointerleave", apunta); brillar(false); fondo.style.opacity = ""; [fondo, cv].forEach(function(x){ x.classList.add("se-va"); }); setTimeout(function(){ fin = true; fondo.remove(); cv.remove(); }, K.quieto.matches ? 0 : 1900); }, _lista: function(){ return lista.map(function(o){ return tx(o.n); }); }, _ir: function(i, u){ actual = i % lista.length; vuelta = i; desde = reloj - u; } }; // _ir: para revisar una figura a mano
};
