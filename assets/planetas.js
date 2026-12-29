/* Mark Travels · luna y planetas con su imagen real. chico(k, r) entrega el planeta en tamaño chico a constelaciones.js (la luna chica se arma en index.html, porque también la ven los visitantes):
   sale de los mismos mapas y la misma fórmula de luz, así al acercarse no hay cambio de dibujo a foto. Doble clic (o doble toque) sobre la luna o un planeta para verlo de cerca. Solo con el Easter Egg: lo descarga abrirPanel() en index.html.
   El astro crece desde donde está hasta que se ve cerca de un cuarto de él, detrás de las cintas, las montañas, el logo y el camino, y sin tocar los textos.
   Se dibuja como una esfera real (WebGL2) con los mapas de img/planetas (Solar System Scope, CC BY 4.0; ver LICENCIA.txt).
   De cerca se pasa al siguiente (contador "Siguiente" o flechas del teclado) sin volver a achicarse, en el orden de ORDEN, con la luna incluida.
   Los visitantes solo pueden acercar y alejar la luna; los planetas y pasar al siguiente son del Easter Egg (K.todo()).
   K: esc, $, doc, quieto, parado(), idioma, raiz, todo(), cielo() (el clima Espacio, si está puesto), fase() (de la luna), nombre(texto, siguiente) (contador), aviso(). */
window.PLANETAS = function(K){
  var esc = K.esc, $ = K.$, I = { es: 0, en: 1, pt: 2 }[K.idioma] || 0, RAD = Math.PI / 180;
  var CERCA = ["Doble clic para acercarte", "Double-click to get closer", "Clique duplo para se aproximar"], LEJOS = ["Doble clic o Esc para alejarte", "Double-click or Esc to move away", "Clique duplo ou Esc para se afastar"],
      TCERCA = ["Toca dos veces para acercarte", "Double-tap to get closer", "Toque duas vezes para se aproximar"], TLEJOS = ["Toca dos veces para alejarte", "Double-tap to move away", "Toque duas vezes para se afastar"],
      FLECHAS = ["Flechas ← → para cambiar de planeta", "Arrows ← → to change planet", "Setas ← → para mudar de planeta"];
  // mira: latitud y longitud que quedan al centro de lo que se ve, y giro; o polo: inclinación hacia nosotros y giro del eje (de lejos y de cerca), con la longitud lon (poloM y lonM, en celular, donde el logo y los textos están en otro lado)
  // det: recorte en alta resolución [lon, lon, lat, lat]; rel: relieve; aire: [grosor, color]; vel: grados por segundo
  var ASTROS = {
luna: { n: ["Luna", "Moon", "Lua"], d: ["Cada círculo es un cráter, la huella de un choque", "Every circle is a crater, the mark of an impact", "Cada círculo é uma cratera, a marca de um impacto"], polo: [0, -100, -100], lon: 0, det: [-25, 92, -88, 22], rel: 2.6, vaiven: 1, brillo: 1.75, luz: [-.66, .1, .5] },
    marte: { n: ["Marte", "Mars", "Marte"], d: ["El valle Marineris, casi tan largo como Chile, y sus grandes volcanes", "Valles Marineris, almost as long as Chile, and its great volcanoes", "O vale Marineris, quase tão longo quanto o Chile, e seus grandes vulcões"], mira: [0, -88, 8], det: [-155, -35, -50, 50], rel: 1.5, vaiven: 1, aire: [.014, .86, .62, .48], luz: [-.6, -.1, .66] },
    jupiter: { gas: 1, n: ["Júpiter", "Jupiter", "Júpiter"], d: ["La Gran Mancha Roja es una tormenta más grande que la Tierra", "The Great Red Spot is a storm bigger than Earth", "A Grande Mancha Vermelha é uma tempestade maior que a Terra"], polo: [3, 6, -2], poloM: [3, 6, 14], lon: 12, lonM: -8, rel: 0, vel: -.14, luz: [-.5, -.12, .8] },
    saturno: { gas: 1, n: ["Saturno", "Saturn", "Saturno"], d: ["Sus anillos son millones de trozos de hielo y roca", "Its rings are millions of chunks of ice and rock", "Seus anéis são milhões de pedaços de gelo e rocha"], polo: [20, 17, 58], poloM: [11, 17, 13], lon: 0, rel: 0, vel: -.2, anillos: 1, tam: .86, luz: [-.72, .28, .62], luzM: [-.55, -.13, .82] },
    venus: { gas: 1, n: ["Venus", "Venus", "Vênus"], d: ["Siempre cubierto por nubes espesas y amarillas", "Always covered in thick, yellow clouds", "Sempre coberto por nuvens espessas e amarelas"], polo: [4, 0, 20], lon: -40, rel: 0, vel: -.35, aire: [.02, 1, .9, .66], luz: [-.55, -.1, .74] },
    mercurio: { n: ["Mercurio", "Mercury", "Mercúrio"], polo: [2, 0, 12], lon: -30, rel: 1.3, paso: 2600, vaiven: 1, brillo: 1.5, luz: [-.66, .06, .56] },
    urano: { gas: 1, n: ["Urano", "Uranus", "Urano"], polo: [24, 76, 100], lon: 0, rel: 0, vel: -.2, aire: [.014, .62, .86, .9], brillo: 1.35, luz: [-.55, -.1, .78] }, // gira acostado
    neptuno: { gas: 1, n: ["Neptuno", "Neptune", "Netuno"], polo: [-8, 20, 24], lon: 58, rel: 0, vel: -.2, aire: [.016, .36, .52, 1], brillo: 1.35, luz: [-.55, -.1, .78] }
  };
  function tx(a){ return a[I]; }
  function suave(x){ x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); }
  function mez(a, b, k){ return a + (b - a) * k; }
  function cruz(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norma(a){ var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  function en(la, lo){ return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; }
  // ejes del astro vistos desde aquí (x a la derecha, y arriba, z hacia nosotros): [X, polo, Z]
  function ejes(A, k, giro){
    var X, N, Z;
    if(A.mira){
      var v = norma([-.5, -.46, .73]), la = A.mira[0] * RAD, lo = (A.mira[1] + giro) * RAD, r = A.mira[2] * RAD, q = en(la, lo), nq = en(la + Math.PI / 2, lo), eq = cruz(nq, q);
      var e0 = norma(cruz([0, 1, 0], v)), n0 = cruz(v, e0), nv = [0, 1, 2].map(function(i){ return n0[i] * Math.cos(r) + e0[i] * Math.sin(r); }), ev = cruz(nv, v);
      function lleva(j){ return [0, 1, 2].map(function(i){ return v[i] * q[j] + nv[i] * nq[j] + ev[i] * eq[j]; }); } return [lleva(0), lleva(1), lleva(2)];
    }
    var mo = esc.clientWidth < 900, P = mo && A.poloM || A.polo, inc = mez(A.polo[0], P[0], k) * RAD, g = mez(P[1], P[2], k) * RAD; N = [-Math.sin(g) * Math.cos(inc), Math.cos(g) * Math.cos(inc), Math.sin(inc)];
    var ex = [Math.cos(g), Math.sin(g), 0], ez = cruz(ex, N), l = ((mo && A.lonM !== undefined ? A.lonM : A.lon) + giro) * RAD; // l: longitud que queda al frente
    X = [0, 1, 2].map(function(i){ return ex[i] * Math.cos(l) + ez[i] * Math.sin(l); }); Z = [0, 1, 2].map(function(i){ return ez[i] * Math.cos(l) - ex[i] * Math.sin(l); }); return [X, N, Z];
  }
  var VERT = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",
  FRAG = "#version 300 es\nprecision highp float;out vec4 sal;" +
    "uniform vec2 C;uniform float R,alfa,rel,det,arriba,alt,sube,gas,plano,brillo;uniform vec3 X,N,Z,L;uniform vec4 caja,aire;uniform vec2 paso;uniform bool conAnillos;uniform sampler2D mapa,cerca,anillo;" +
    "const float PI=3.14159265;" +
    "vec2 lugar(vec3 n){vec3 q=vec3(dot(n,X),dot(n,N),dot(n,Z));return vec2(atan(q.x,q.z)/(2.*PI)+.5,.5-asin(clamp(q.y,-1.,1.))/PI);}" +
    "vec3 color(vec2 u,vec2 dx,vec2 dy){vec3 c=textureGrad(mapa,u,dx,dy).rgb;if(det>0.){vec2 w=(u-caja.xy)/caja.zw;vec2 b=smoothstep(vec2(0.),vec2(.07),w)*smoothstep(vec2(0.),vec2(.07),1.-w);float m=b.x*b.y*det;if(m>0.)c=mix(c,textureGrad(cerca,w,dx/caja.zw,dy/caja.zw).rgb,m);}return c;}" +
    "float gris(vec3 c){return dot(c,vec3(.3,.59,.11));}" +
    "vec4 aro(float r){float x=(r-1.156)/1.185;if(x<0.||x>1.)return vec4(0.);vec4 c=texture(anillo,vec2(x,.5));return vec4(c.rgb*1.25,min(1.,c.a*1.15));}" +
    "void main(){vec2 d=(gl_FragCoord.xy-C)/R;float r=length(d),px=1.4/R;vec4 s=vec4(0.);" +
    "if(r<1.+px){vec2 e=r>.9995?d*(.9995/r):d;vec3 n=vec3(e,sqrt(max(0.,1.-dot(e,e))));vec2 u=lugar(n);" +
      "vec2 dx=dFdx(u),dy=dFdy(u);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);vec3 c=color(u,dx,dy);vec3 m=n;" +
      "if(rel>0.){vec3 E=normalize(cross(N,n)),T=cross(n,E);float g=gris(c),a=gris(color(u+vec2(paso.x,0.),dx,dy))-g,b=gris(color(u-vec2(0.,paso.y),dx,dy))-g;m=normalize(n-rel*(a*E+b*T)*smoothstep(0.,.35,n.z));}" +
      "float l0=dot(n,L),l=dot(m,L);float lu=smoothstep(-.05,.18,l0)*max(0.,mix(mix(l,pow(max(l,0.),.55),.55),pow(max(l,0.),.22),plano))*brillo;" +
      "if(conAnillos){float t=-dot(n,N)/dot(L,N);if(t>0.){lu*=1.-.8*aro(length(n+L*t)).a;}}" +
      "vec3 k=max(c*(lu*1.22+.012),vec3(.063,.086,.11)*plano);if(gas>0.)k*=mix(.42,1.,pow(max(n.z,0.),.42));if(aire.x>0.)k+=aire.yzw*pow(1.-n.z,3.5)*.38*max(0.,l0+.1);s=vec4(k,1.)*(1.-smoothstep(1.-px,1.+px,r));}" +
    "if(aire.x>0.&&r>1.-px){float h=exp(-(r-1.)/aire.x)*.55*smoothstep(-.15,.5,dot(d/r,L.xy));s+=(1.-s.a)*vec4(aire.yzw*h,h*.6);}" +
    "if(plano>0.&&r>1.-px){float q=(r-1.)/.24;s+=(1.-s.a)*vec4(.94,.93,.86,1.)*.17*exp(-q*q-.8*q)*plano;}" + // el resplandor de la luna chica (drop-shadow de .luna)
    "if(conAnillos){float z=-dot(d,N.xy)/N.z;vec3 q=vec3(d,z);float ro=length(q);vec4 a=aro(ro);if(a.a>0.){bool ante=r>=1.||z>0.;float som=1.;float pl=dot(q,L);if(pl<0.)som=mix(.06,1.,smoothstep(.985,1.02,length(q-L*pl)));vec4 t=vec4(a.rgb*som*a.a,a.a);if(ante)s=t+s*(1.-t.a);else s=s+t*(1.-s.a);}}" +
    "s.rgb*=mix(1.,mix(.3,1.,smoothstep(.2,1.,(alt-gl_FragCoord.y)/arriba)),sube);sal=s*alfa;}"; // arriba, más oscuro: el menú se tiene que leer
  var ORDEN = ["luna", "saturno", "marte", "jupiter", "venus", "mercurio", "urano", "neptuno"], IMGS = {}, act = null, ocupado = false, muerto = false, ficha = document.createElement("div"), ultimo = null, tocoE = 0, dedo = 0 /* último toque: el dblclick que el navegador agrega después no cuenta */, tFicha = 0;
  ficha.className = "cielo-ficha"; ficha.innerHTML = "<b></b><span></span><em></em>"; document.body.appendChild(ficha);
  var CHICA = { luna: 1, "luna-cerca": 1, "marte-cerca": 1, mercurio: 1 }, MO = Math.min(screen.width, screen.height) < 600 ? "-m" : ""; // en celular, versiones livianas
  function imagen(n){ return IMGS[n] || (IMGS[n] = new Promise(function(si, no){ var i = new Image(); i.onload = function(){ (i.decode ? i.decode() : Promise.resolve()).then(function(){ si(i); }, function(){ si(i); }); }; i.onerror = function(){ delete IMGS[n]; no(); }; i.src = K.raiz + "img/planetas/" + n + (CHICA[n] ? MO : "") + ".webp"; })); }
  function mapas(k){ return Promise.all([imagen(k)].concat(ASTROS[k].anillos ? [imagen("anillos")] : [])); }
  function pedir(k){ var m = mapas(k); if(ASTROS[k].det) m.then(function(){ imagen(k + "-cerca").catch(function(){}); }, function(){}); return m; } // primero el mapa, para partir altiro; el detalle llega durante el acercamiento
  // un lienzo con su esfera: textura(nombre, imagen, unidad), pintar(q) y soltar()
  function motor(cv){
    var gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false }), U = {}, TEX = {}; if(!gl) return null;
    var pr = gl.createProgram(); [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function(q){ var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var p = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    "C R alfa rel det arriba alt sube gas plano brillo X N Z L caja aire paso conAnillos mapa cerca anillo".split(" ").forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); });
    return {
      cv: cv,
      textura: function(n, img, uni){
        gl.activeTexture(gl.TEXTURE0 + uni); if(TEX[n]) return; TEX[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, TEX[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, n === "mapa" ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
        var an = gl.getExtension("EXT_texture_filter_anisotropic"); if(an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      },
      // q: k (astro), W, H, D (densidad), x, y, r, e (0 chico, 1 de cerca), t (segundos de giro), det, alfa
      pintar: function(q){
        var A = ASTROS[q.k], e = q.e, D = q.D, w = Math.round(q.W * D), h = Math.round(q.H * D); if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        var giro = (A.vel ? A.vel * q.t : A.vaiven ? 2.2 * Math.sin(q.t * .07) : 0) * e, M = ejes(A, e, giro), lz = esc.clientWidth < 900 && A.luzM || A.luz, l0 = [-.4, .38, .83];
        if(q.k === "luna"){ var f = K.fase() * 2 * Math.PI; l0 = [-Math.sin(f), 0, -Math.cos(f)]; } // chica, con la fase que tiene; de cerca, con la luz que muestra los cráteres
        var L = norma([mez(l0[0], lz[0], e), mez(l0[1], lz[1], e), mez(l0[2], lz[2], e)]), b = A.det || [0, 1, 0, 1], a = A.aire || [0, 0, 0, 0];
        gl.uniform2f(U.C, q.x * D, (q.H - q.y) * D); gl.uniform1f(U.R, q.r * D); gl.uniform1f(U.alfa, q.alfa); gl.uniform1f(U.rel, A.rel * e); gl.uniform1f(U.det, q.det); gl.uniform1f(U.alt, h); gl.uniform1f(U.arriba, ($(".nav").getBoundingClientRect().height || 70) * 1.7 * D); gl.uniform1f(U.sube, e);
        gl.uniform1f(U.gas, A.gas || 0); gl.uniform1f(U.plano, q.k === "luna" ? 1 - e : 0); gl.uniform1f(U.brillo, mez(A.brillo || 1, 1, e));
        ["X", "N", "Z"].forEach(function(n, i){ gl.uniform3fv(U[n], M[i]); }); gl.uniform3fv(U.L, L); gl.uniform4f(U.caja, (b[0] + 180) / 360, (90 - b[3]) / 180, (b[1] - b[0]) / 360, (b[3] - b[2]) / 180);
        gl.uniform4f(U.aire, a[0], a[1], a[2], a[3]); gl.uniform2f(U.paso, 1 / (A.paso || 6000), 2 / (A.paso || 6000)); gl.uniform1i(U.conAnillos, A.anillos ? 1 : 0); gl.uniform1i(U.mapa, 0); gl.uniform1i(U.cerca, 1); gl.uniform1i(U.anillo, 2);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      soltar: function(){ var x = gl.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); }
    };
  }
  // ---- el planeta en tamaño chico, para Espacio: { c: lienzo, m: medio lado en radios }; null mientras se descarga y false si no se puede (ahí va el dibujo)
  var CHICOS = {}, sinGL = false;
  function chico(k, r){
    if(sinGL || !ASTROS[k]) return false; var c = CHICOS[k]; if(c && c.no) return false; if(c && c.c && Math.abs(c.r - r) < 1) return c; if(c && c.pide) return c.c ? c : null;
    c = CHICOS[k] = c || {}; c.pide = true;
    mapas(k).then(function(i){
      var m = motor(document.createElement("canvas")); c.pide = false; if(!m){ sinGL = true; return; } var A = ASTROS[k], me = A.anillos ? 2.4 : A.aire ? 1.1 : 1.04, D = Math.min(3, (window.devicePixelRatio || 1) * 1.5), l = r * me * 2;
      m.textura("mapa", i[0], 0); if(i[1]) m.textura("anillo", i[1], 2); m.pintar({ k: k, W: l, H: l, D: D, x: l / 2, y: l / 2, r: r, e: 0, t: 0, det: 0, alfa: 1 });
      var s = document.createElement("canvas"); s.width = m.cv.width; s.height = m.cv.height; s.getContext("2d").drawImage(m.cv, 0, 0); m.soltar(); c.c = s; c.r = r; c.m = me;
    }, function(){ c.no = true; });
    return c.c ? c : null;
  }
  // adónde llega: centrado en la esquina de arriba a la derecha y tan grande como se pueda sin tocar los textos (sin textos, más grande)
  function destino(k, cv){
    var o = esc.getBoundingClientRect(), W = cv.clientWidth, H = cv.clientHeight, x = W + (W < 900 ? 6 : 0), y = 0, r = K.doc.classList.contains("sin-textos") ? Math.max(W * .62, Math.min(W * .95, H * .72)) : Math.max(W * .72, H * .9);
    if(!K.doc.classList.contains("sin-textos")) [].forEach.call($(".hero__txt").children, function(n){ var g = document.createRange(); g.selectNodeContents(n); [].forEach.call(n.classList.contains("hero__cta") ? [].map.call(n.children, function(q){ return q.getBoundingClientRect(); }) : g.getClientRects(), function(q){ if(q.width < 2) return; r = Math.min(r, Math.hypot(Math.max(0, x - (q.right - o.left)), Math.max(0, q.top + q.height * .1 - o.top - y)) - 16); }); });
    return { x: x, y: y, r: Math.max(150, r) * (ASTROS[k].tam || 1) };
  }
  function lunaChica(){ // dónde está la luna chica, si se ve
    var l = $(".luna", esc), s = getComputedStyle(l), q = l.getBoundingClientRect(), o = esc.getBoundingClientRect(); if(s.display === "none" || !q.width || (parseFloat(s.getPropertyValue("--velo")) || 0) * (esc.style.getPropertyValue("--noche") === "" ? 1 : +esc.style.getPropertyValue("--noche")) < .6) return null;
    return { k: "luna", x: q.left + q.width / 2 - o.left, y: q.top + q.height / 2 - o.top, r: q.width * 20 / 48 };
  }
  function origen(k){ if(k === "luna") return lunaChica(); var p = K.cielo() && K.cielo().planeta(); return p && p.k === k ? p : null; }
  function puede(k){ return !muerto && (k === "luna" || K.todo()); }
  function vale(a){ var c = K.cielo(); return puede(a.k) && K.doc.getAttribute("data-theme") === "dark" && (esc.dataset.clima || "") === a.clima && (esc.dataset.evento || "") === a.evento && c === a.cielo && (!c || c.vista() === a.vista); }
  function pintar(a){
    var k = a.e, r = Math.exp(mez(Math.log(a.de.r), Math.log(a.a.r), k)), kr = (r - a.de.r) / (a.a.r - a.de.r || 1); // el centro acompaña al tamaño, para que se sienta como acercarse y no como deslizarse
    a.v = { x: mez(a.de.x, a.a.x, kr), y: mez(a.de.y, a.a.y, kr), r: r }; var W = a.m.cv.clientWidth;
    a.m.pintar({ k: a.k, W: W, H: a.m.cv.clientHeight, D: Math.min(window.devicePixelRatio || 1, W < 900 ? (a.p > 0 && a.p < 1 ? 1.4 : 2) : 1.75), x: a.v.x, y: a.v.y, r: r, e: k, t: a.t, det: a.det, alfa: a.alfa });
  }
  function esconder(si){ esc.classList.toggle("de-cerca", si); }
  function quitar(m){ m.cv.classList.add("se-va"); setTimeout(function(){ m.soltar(); m.cv.remove(); }, 700); }
  // o: { k, x, y, r } desde donde crece; con otro ya de cerca (act), aparece grande y el anterior se desvanece
  function acercar(o){
    if(ocupado) return; ocupado = true; var viejo = act, cielo = K.cielo(), clima = esc.dataset.clima || "", evento = esc.dataset.evento || "";
    if(cielo) cielo.detener(true); // el planeta no se va mientras se descarga su imagen
    function no(t){ ocupado = false; if(cielo && !viejo) cielo.detener(false); if(t) K.aviso(tx(t)); }
    pedir(o.k).then(function(i){
      if(!puede(o.k) || clima !== (esc.dataset.clima || "") || viejo !== act || (viejo && viejo.va < 0)) return no();
      var cv = document.createElement("canvas"); cv.className = "astro"; esc.insertBefore(cv, $(".cinta", esc)); var m = motor(cv); if(!m){ cv.remove(); return no(["Este navegador no permite acercarse", "This browser does not support zooming in", "Este navegador não permite se aproximar"]); }
      ocupado = false; var a = act = { k: o.k, m: m, de: { x: o.x, y: o.y, r: o.r }, p: viejo ? .74 : 0, e: 0, va: 1, t: 0, det: 0, alfa: 0, clima: clima, evento: evento, cielo: cielo, vista: cielo && cielo.vista(), listo: false }; a.a = destino(a.k, cv); a.meta = a.a = { x: a.a.x, y: a.a.y, r: a.a.r };
      m.textura("mapa", i[0], 0); if(i[1]) m.textura("anillo", i[1], 2); ficha.classList.remove("si"); K.nombre(tx(ASTROS[a.k].n), siguiente); if(K.todo()) pedir(ORDEN[(ORDEN.indexOf(a.k) + 1) % ORDEN.length]).catch(function(){}); // el que sigue, listo
      if(viejo){ quitar(viejo.m); if(cielo) cielo.poner(a.k); } // debajo, Espacio queda en este mismo planeta, para volver a él al alejarse
      if(ASTROS[a.k].det) imagen(a.k + "-cerca").then(function(d){ if(act === a){ m.textura("cerca", d, 1); a.listo = true; if(K.quieto.matches){ a.det = 1; pintar(a); } } }, function(){});
      if(K.quieto.matches){ a.p = a.e = a.alfa = 1; esconder(true); pintar(a); var v = setInterval(function(){ if(act !== a) clearInterval(v); else if(!vale(a)) terminar(); }, 300); return; }
      var antes = performance.now(), rev = 0;
      (function paso(ahora){
        if(act !== a) return; requestAnimationFrame(paso); if(document.hidden){ antes = ahora; return; } var quieta = a.p >= 1 && a.va > 0; if(quieta && ahora - antes < 30) return;
        var dt = Math.max(0, Math.min(.1, (ahora - antes) / 1000)); antes = ahora; if(!vale(a)){ terminar(); return; }
        if(ahora - rev > 400){ rev = ahora; a.meta = destino(a.k, m.cv); K.nombre(tx(ASTROS[a.k].n), siguiente); } ["x", "y", "r"].forEach(function(n){ a.a[n] += (a.meta[n] - a.a[n]) * Math.min(1, dt * 5); });
        if(a.va < 0 || a.alfa >= 1 || viejo) a.p = Math.max(0, Math.min(1, a.p + a.va * dt / (a.va > 0 ? 2.6 : 1.9))); a.e = suave(a.p); if(a.listo) a.det = Math.min(1, a.det + dt / .7);
        if(a.va > 0){ a.alfa = Math.min(1, a.alfa + dt / (viejo ? .5 : .14)); if(a.alfa >= 1) esconder(true); } else if(a.nada) a.alfa = Math.min(1, a.p / .3); // no tiene versión chica en este cielo: se pierde a lo lejos
        if(!K.parado() && !$("#inicio").classList.contains("quieta")) a.t += dt; else if(quieta && a.det >= 1 && Math.abs(a.meta.r - a.a.r) < .5) return;
        pintar(a); if(a.va < 0 && a.p <= 0) terminar();
      })(antes);
    }, function(){ no(["No se pudo cargar la imagen", "The image could not be loaded", "Não foi possível carregar a imagem"]); });
  }
  function siguiente(){ if(K.todo() && act && act.va > 0 && !ocupado) pasar(1); }
  function pasar(d){ var k = ORDEN[(ORDEN.indexOf(act.k) + d + ORDEN.length) % ORDEN.length], l = act.de; acercar({ k: k, x: l.x, y: l.y, r: l.r }); }
  function terminar(){ var a = act; act = null; ficha.classList.remove("si"); K.nombre(null); if(!a) return; esconder(false); if(a.cielo && a.cielo === K.cielo()) a.cielo.detener(false); quitar(a.m); }
  function alejar(){ if(!act || act.va < 0) return; var o = origen(act.k); if(o) act.de = { x: o.x, y: o.y, r: o.r }; else act.nada = true; K.nombre(null); if(K.quieto.matches){ terminar(); return; } act.va = -1; ficha.classList.remove("si"); }
  // ---- qué hay bajo el mouse o el dedo
  function sobre(e){
    if(muerto || !K.doc.classList.contains("en-inicio") || !e.target.closest || !e.target.closest("#inicio") || e.target.closest("a,button")) return null;
    var o = esc.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top, m = e.pointerType === "mouse" ? 4 : 30;
    if(act) return act.v && Math.hypot(x - act.v.x, y - act.v.y) < act.v.r ? { k: act.k, dentro: 1 } : null;
var p = K.todo() && K.cielo() && K.cielo().planeta(); if(p && Math.hypot(x - p.x, y - p.y) < p.r + m) return p; var l = lunaChica(); return l && Math.hypot(x - l.x, y - l.y) < l.r + m ? l : null;
  }
  function enEstacion(e){ // la Estación Espacial de Espacio (assets/constelaciones.js) también se agranda con doble clic
    var c = !act && K.todo() && K.cielo(); if(!c || !c.tocaEstacion || !K.doc.classList.contains("en-inicio") || !e.target.closest || !e.target.closest("#inicio") || e.target.closest("a,button")) return null;
    var o = esc.getBoundingClientRect(); return c.tocaEstacion(e.clientX - o.left, e.clientY - o.top, e.pointerType === "mouse" || e.type === "dblclick" ? 2 : 14) ? c : null;
  }
  function doble(e){
    if(e.type === "pointerdown"){ if(e.pointerType === "mouse"){ return; } if(e.isPrimary === false) return; dedo = Date.now();
      // doble toque con holgura: hasta 0,65 s y 80 px entre uno y otro, y basta con que uno de los dos caiga en el astro
      var u = ultimo; ultimo = { t: e.timeStamp, x: e.clientX, y: e.clientY, o: sobre(e), es: enEstacion(e) }; if(!u || ultimo.t - u.t > 650 || Math.hypot(ultimo.x - u.x, ultimo.y - u.y) > 80) return; var v = ultimo; ultimo = null;
      if(ocupado || act && (act.va < 0 || act.p < .95)) return; // mientras se acerca o se aleja, los toques de más no lo devuelven
      var ob = v.o || u.o, eb = ob ? null : v.es || u.es; if(!ob && !eb) return; if(e.cancelable) e.preventDefault(); if(eb){ if(Date.now() - tocoE > 2400){ tocoE = Date.now(); eb.ampliarEstacion(!eb.estacionGrande()); } } else if(act) alejar(); else acercar(ob); return; }
    else if(Date.now() - dedo < 900 || e.pointerType && e.pointerType !== "mouse" || e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    var o = sobre(e), es = o ? null : enEstacion(e); if(!o && !es) return; e.preventDefault(); var s = window.getSelection && getSelection(); if(s && s.removeAllRanges) s.removeAllRanges(); if(es) es.ampliarEstacion(!es.estacionGrande()); else if(act) alejar(); else acercar(o);
  }
  function mueve(e){
    var raton = e.pointerType === "mouse"; if(raton ? e.type === "pointerdown" : e.type !== "pointerdown") return; var o = sobre(e); clearTimeout(tFicha);
    K.doc.style.cursor = raton && o ? (act ? "zoom-out" : "zoom-in") : ""; if(raton && !o){ var es = enEstacion(e); if(es) K.doc.style.cursor = es.estacionGrande() ? "zoom-out" : "zoom-in"; } if(o && !act) mapas(o.k).catch(function(){}); // se adelanta la descarga
    var si = raton && !!o && !ocupado && (act ? act.va > 0 && act.p >= .98 : o.k === "luna"); ficha.classList.toggle("si", si); if(!si) return;
    var A = ASTROS[o.k]; ficha.children[0].textContent = tx(A.n); ficha.children[1].textContent = tx(raton ? (act ? LEJOS : CERCA) : (act ? TLEJOS : TCERCA)); ficha.children[2].textContent = act && raton && K.todo() ? tx(FLECHAS) : ""; // solo el nombre y qué se puede hacer; el crédito de las imágenes está en la política de privacidad
    var w = ficha.offsetWidth, h = ficha.offsetHeight; ficha.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, e.clientX - (act ? w + 18 : -18)))) + "px"; ficha.style.top = Math.round(Math.max(8, Math.min(window.innerHeight - h - 8, e.clientY + 18))) + "px";
  }
  function tecla(e){
    if((e.key === "ArrowRight" || e.key === "ArrowLeft") && K.todo() && act && act.va > 0 && !ocupado && !e.altKey && !e.ctrlKey && !e.metaKey && K.doc.classList.contains("en-inicio") && !(e.target.closest && e.target.closest("input,textarea,select,dialog,.pruebas,details"))){ e.preventDefault(); pasar(e.key === "ArrowRight" ? 1 : -1); return; }
    if(e.key === "Escape" && !act && K.cielo() && K.cielo().estacionGrande && K.cielo().estacionGrande() && !document.querySelector("dialog[open]")){ e.preventDefault(); e.stopImmediatePropagation(); K.cielo().ampliarEstacion(false); return; }
    if(e.key === "Escape" && act && act.va > 0 && !document.querySelector("dialog[open]")){ e.preventDefault(); e.stopImmediatePropagation(); alejar(); } } // Esc primero aleja; otro Esc cierra el Easter Egg
  // en celular no hay mouse que adelante la descarga: el mapa de la luna se baja con la página ya cargada, y se deja listo el programa que la dibuja
  if(!window.matchMedia("(hover:hover)").matches) (function(){
    function listo(){ setTimeout(function(){ if(muerto) return; mapas("luna").then(function(){ setTimeout(function(){ if(muerto || act) return; var m = motor(document.createElement("canvas")); if(m) m.soltar(); }, 300); }, function(){}); }, 500); }
    if(document.readyState === "complete") listo(); else window.addEventListener("load", listo, { once: true });
  })();
  document.addEventListener("dblclick", doble); document.addEventListener("pointerdown", doble); document.addEventListener("pointermove", mueve, { passive: true }); document.addEventListener("pointerdown", mueve, { passive: true }); window.addEventListener("keydown", tecla, true);
  return { chico: chico, fin: function(){ if(muerto) return; muerto = true; if(act) terminar(); K.doc.style.cursor = ""; document.removeEventListener("dblclick", doble); document.removeEventListener("pointerdown", doble); document.removeEventListener("pointermove", mueve); document.removeEventListener("pointerdown", mueve); window.removeEventListener("keydown", tecla, true); ficha.classList.remove("si"); setTimeout(function(){ ficha.remove(); }, 300); }, _ver: function(){ return act; }, _siguiente: siguiente };
};
