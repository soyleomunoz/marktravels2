/* Mark Travels · doble clic (o doble toque) sobre la luna o un planeta para verlo de cerca. Solo con el Easter Egg: lo descarga abrirPanel() en index.html.
   El astro crece desde donde está hasta que se ve cerca de un cuarto de él, detrás de las cintas, las montañas, el logo y el camino, y sin tocar los textos.
   Se dibuja como una esfera real (WebGL2) con los mapas de img/planetas (Solar System Scope, CC BY 4.0; ver LICENCIA.txt).
   K: esc, $, doc, quieto, parado(), idioma, raiz, activo(), cielo() (el clima Espacio, si está puesto), aviso(). */
window.PLANETAS = function(K){
  var esc = K.esc, $ = K.$, I = { es: 0, en: 1, pt: 2 }[K.idioma] || 0, RAD = Math.PI / 180;
  var CERCA = ["Doble clic para acercarte", "Double-click to get closer", "Clique duplo para se aproximar"], LEJOS = ["Doble clic para alejarte", "Double-click to move away", "Clique duplo para se afastar"],
      TCERCA = ["Toca dos veces para acercarte", "Double-tap to get closer", "Toque duas vezes para se aproximar"], TLEJOS = ["Toca dos veces para alejarte", "Double-tap to move away", "Toque duas vezes para se afastar"],
      IMG = ["Imagen", "Image", "Imagem"];
  // mira: latitud y longitud que quedan al centro de lo que se ve, y giro; o polo: inclinación hacia nosotros y giro del eje (de lejos y de cerca), con la longitud lon (poloM y lonM, en celular, donde el logo y los textos están en otro lado)
  // det: recorte en alta resolución [lon, lon, lat, lat]; rel: relieve; aire: [grosor, color]; vel: grados por segundo
  var ASTROS = {
    luna: { n: ["Luna", "Moon", "Lua"], d: ["Cráteres y mares de lava seca. El de los rayos claros es Tycho", "Craters and plains of old lava. The one with bright rays is Tycho", "Crateras e planícies de lava antiga. A dos raios claros é Tycho"], mira: [-27, -20, 24], det: [-75, 40, -75, 25], rel: 2.6, luz: [-.66, .1, .5] },
    marte: { n: ["Marte", "Mars", "Marte"], d: ["El valle Marineris, casi tan largo como Chile, y sus grandes volcanes", "Valles Marineris, almost as long as Chile, and its great volcanoes", "O vale Marineris, quase tão longo quanto o Chile, e seus grandes vulcões"], mira: [0, -88, 8], det: [-155, -35, -50, 50], rel: 1.5, aire: [.014, .86, .62, .48], luz: [-.6, -.1, .66] },
    jupiter: { n: ["Júpiter", "Jupiter", "Júpiter"], d: ["La Gran Mancha Roja es una tormenta más grande que la Tierra", "The Great Red Spot is a storm bigger than Earth", "A Grande Mancha Vermelha é uma tempestade maior que a Terra"], polo: [3, 6, -2], poloM: [3, 6, 14], lon: 12, lonM: -8, rel: 0, vel: -.14, luz: [-.5, -.12, .8] },
    saturno: { n: ["Saturno", "Saturn", "Saturno"], d: ["Sus anillos son millones de trozos de hielo y roca", "Its rings are millions of chunks of ice and rock", "Seus anéis são milhões de pedaços de gelo e rocha"], polo: [20, 17, 58], poloM: [11, 17, 13], lon: 0, rel: 0, vel: -.2, anillos: 1, tam: .86, luz: [-.72, .28, .62], luzM: [-.55, -.13, .82] },
    venus: { n: ["Venus", "Venus", "Vênus"], d: ["Siempre cubierto por nubes espesas y amarillas", "Always covered in thick, yellow clouds", "Sempre coberto por nuvens espessas e amarelas"], polo: [4, 0, 20], lon: -40, rel: 0, vel: -.35, aire: [.02, 1, .9, .66], luz: [-.55, -.1, .74] }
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
    "uniform vec2 C;uniform float R,alfa,rel,det,arriba,alt;uniform vec3 X,N,Z,L;uniform vec4 caja,aire;uniform vec2 paso;uniform bool conAnillos;uniform sampler2D mapa,cerca,anillo;" +
    "const float PI=3.14159265;" +
    "vec2 lugar(vec3 n){vec3 q=vec3(dot(n,X),dot(n,N),dot(n,Z));return vec2(atan(q.x,q.z)/(2.*PI)+.5,.5-asin(clamp(q.y,-1.,1.))/PI);}" +
    "vec3 color(vec2 u,vec2 dx,vec2 dy){vec3 c=textureGrad(mapa,u,dx,dy).rgb;if(det>0.){vec2 w=(u-caja.xy)/caja.zw;vec2 b=smoothstep(vec2(0.),vec2(.07),w)*smoothstep(vec2(0.),vec2(.07),1.-w);float m=b.x*b.y*det;if(m>0.)c=mix(c,textureGrad(cerca,w,dx/caja.zw,dy/caja.zw).rgb,m);}return c;}" +
    "float gris(vec3 c){return dot(c,vec3(.3,.59,.11));}" +
    "vec4 aro(float r){float x=(r-1.156)/1.185;if(x<0.||x>1.)return vec4(0.);vec4 c=texture(anillo,vec2(x,.5));return vec4(c.rgb*1.25,min(1.,c.a*1.15));}" +
    "void main(){vec2 d=(gl_FragCoord.xy-C)/R;float r=length(d),px=1.4/R;vec4 s=vec4(0.);" +
    "if(r<1.+px){vec2 e=r>.9995?d*(.9995/r):d;vec3 n=vec3(e,sqrt(max(0.,1.-dot(e,e))));vec2 u=lugar(n);" +
      "vec2 dx=dFdx(u),dy=dFdy(u);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);vec3 c=color(u,dx,dy);vec3 m=n;" +
      "if(rel>0.){vec3 E=normalize(cross(N,n)),T=cross(n,E);float g=gris(c),a=gris(color(u+vec2(paso.x,0.),dx,dy))-g,b=gris(color(u-vec2(0.,paso.y),dx,dy))-g;m=normalize(n-rel*(a*E+b*T)*smoothstep(0.,.35,n.z));}" +
      "float l0=dot(n,L),l=dot(m,L);float lu=smoothstep(-.05,.18,l0)*max(0.,mix(l,pow(max(l,0.),.55),.55));" +
      "if(conAnillos){float t=-dot(n,N)/dot(L,N);if(t>0.){lu*=1.-.8*aro(length(n+L*t)).a;}}" +
      "vec3 k=c*(lu*1.22+.012);if(rel==0.)k*=mix(.42,1.,pow(max(n.z,0.),.42));if(aire.x>0.)k+=aire.yzw*pow(1.-n.z,3.5)*.38*max(0.,l0+.1);s=vec4(k,1.)*(1.-smoothstep(1.-px,1.+px,r));}" +
    "if(aire.x>0.&&r>1.-px){float h=exp(-(r-1.)/aire.x)*.55*smoothstep(-.15,.5,dot(d/r,L.xy));s+=(1.-s.a)*vec4(aire.yzw*h,h*.6);}" +
    "if(conAnillos){float z=-dot(d,N.xy)/N.z;vec3 q=vec3(d,z);float ro=length(q);vec4 a=aro(ro);if(a.a>0.){bool ante=r>=1.||z>0.;float som=1.;float pl=dot(q,L);if(pl<0.)som=mix(.06,1.,smoothstep(.985,1.02,length(q-L*pl)));vec4 t=vec4(a.rgb*som*a.a,a.a);if(ante)s=t+s*(1.-t.a);else s=s+t*(1.-s.a);}}" +
    "s.rgb*=mix(.3,1.,smoothstep(.2,1.,(alt-gl_FragCoord.y)/arriba));sal=s*alfa;}"; // arriba, más oscuro: el menú se tiene que leer
  var IMGS = {}, cv = null, gl = null, pr = null, U = {}, TEX = {}, act = null, ocupado = false, muerto = false, ficha = document.createElement("div"), ultimo = null, tFicha = 0;
  ficha.className = "cielo-ficha"; ficha.innerHTML = "<b></b><span></span><em></em>"; document.body.appendChild(ficha);
  function imagen(n){ return IMGS[n] || (IMGS[n] = new Promise(function(si, no){ var i = new Image(); i.onload = function(){ (i.decode ? i.decode() : Promise.resolve()).then(function(){ si(i); }, function(){ si(i); }); }; i.onerror = function(){ delete IMGS[n]; no(); }; i.src = K.raiz + "img/planetas/" + n + ".webp"; })); }
  function pedir(k){ var A = ASTROS[k], p = [imagen(k)]; if(A.anillos) p.push(imagen("anillos")); if(A.det) imagen(k + "-cerca").catch(function(){}); return Promise.all(p); }
  function textura(n, img, uni){
    var t = TEX[n]; gl.activeTexture(gl.TEXTURE0 + uni); if(t){ gl.bindTexture(gl.TEXTURE_2D, t); return; }
    t = TEX[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, n === "mapa" ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
    var an = gl.getExtension("EXT_texture_filter_anisotropic"); if(an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  function preparar(){
    cv = document.createElement("canvas"); cv.className = "astro"; esc.insertBefore(cv, $(".cinta", esc)); gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false }); if(!gl) return false;
    pr = gl.createProgram(); [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function(q){ var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var p = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    "C R alfa rel det arriba alt X N Z L caja aire paso conAnillos mapa cerca anillo".split(" ").forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); }); TEX = {}; return true;
  }
  function soltar(){ if(gl){ var x = gl.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); } if(cv) cv.remove(); cv = gl = pr = null; TEX = {}; }
  // adónde llega: centrado en la esquina de arriba a la derecha y tan grande como se pueda sin tocar los textos (sin textos, más grande)
  function destino(){
    var o = esc.getBoundingClientRect(), W = cv.clientWidth, H = cv.clientHeight, x = W + (W < 900 ? 6 : 0), y = 0, r = K.doc.classList.contains("sin-textos") ? Math.max(W * .62, Math.min(W * .95, H * .72)) : Math.max(W * .72, H * .9);
    if(!K.doc.classList.contains("sin-textos")) [].forEach.call($(".hero__txt").children, function(n){ var g = document.createRange(); g.selectNodeContents(n); [].forEach.call(n.classList.contains("hero__cta") ? [].map.call(n.children, function(q){ return q.getBoundingClientRect(); }) : g.getClientRects(), function(q){ if(q.width < 2) return; r = Math.min(r, Math.hypot(Math.max(0, x - (q.right - o.left)), Math.max(0, q.top + q.height * .1 - o.top - y)) - 16); }); });
    return { x: x, y: y, r: Math.max(150, r) * (ASTROS[act.k].tam || 1) };
  }
  function vale(){ return !muerto && K.activo() && K.doc.getAttribute("data-theme") === "dark" && (esc.dataset.clima || "") === act.clima && (esc.dataset.evento || "") === act.evento && (act.k === "luna" || (K.cielo() && K.cielo() === act.cielo)); }
  function pintar(){
    var A = ASTROS[act.k], W = cv.clientWidth, H = cv.clientHeight, D = Math.min(window.devicePixelRatio || 1, W < 900 ? 2 : 1.75), k = act.e, x = mez(act.de.x, act.a.x, k), y = mez(act.de.y, act.a.y, k), r = Math.exp(mez(Math.log(act.de.r), Math.log(act.a.r), k));
    // el centro acompaña al tamaño, para que se sienta como acercarse y no como deslizarse
    var kr = (r - act.de.r) / (act.a.r - act.de.r || 1); x = mez(act.de.x, act.a.x, kr); y = mez(act.de.y, act.a.y, kr); act.v = { x: x, y: y, r: r };
    if(cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)){ cv.width = Math.round(W * D); cv.height = Math.round(H * D); } gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    var giro = A.vel ? A.vel * act.t : 2.2 * Math.sin(act.t * .07), M = ejes(A, k, giro), lz = W < 900 && A.luzM || A.luz, L = norma([mez(-.4, lz[0], k), mez(.38, lz[1], k), mez(.83, lz[2], k)]);
    gl.uniform2f(U.C, x * D, (H - y) * D); gl.uniform1f(U.R, r * D); gl.uniform1f(U.alfa, act.alfa); gl.uniform1f(U.rel, A.rel * k); gl.uniform1f(U.det, act.det); gl.uniform1f(U.alt, H * D); gl.uniform1f(U.arriba, ($(".nav").getBoundingClientRect().height || 70) * 1.7 * D);
    ["X", "N", "Z"].forEach(function(n, i){ gl.uniform3fv(U[n], M[i]); }); gl.uniform3fv(U.L, L); var q = A.det || [0, 1, 0, 1]; gl.uniform4f(U.caja, (q[0] + 180) / 360, (90 - q[3]) / 180, (q[1] - q[0]) / 360, (q[3] - q[2]) / 180);
    var a = A.aire || [0, 0, 0, 0]; gl.uniform4f(U.aire, a[0], a[1], a[2], a[3]); gl.uniform2f(U.paso, 1 / 6000, 1 / 3000); gl.uniform1i(U.conAnillos, A.anillos ? 1 : 0); gl.uniform1i(U.mapa, 0); gl.uniform1i(U.cerca, 1); gl.uniform1i(U.anillo, 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function acercar(o){
    if(act || ocupado) return; ocupado = true; var cielo = K.cielo(), clima = esc.dataset.clima || "", evento = esc.dataset.evento || "";
    if(cielo) cielo.detener(true); // el planeta no se va mientras se descarga su imagen
    function no(t){ ocupado = false; if(cielo) cielo.detener(false); if(t) K.aviso(t); }
    pedir(o.k).then(function(i){
      if(muerto || !K.activo() || clima !== (esc.dataset.clima || "")) return no();
      if(!preparar()){ soltar(); return no("Este navegador no permite acercarse"); }
      ocupado = false; act = { k: o.k, de: { x: o.x, y: o.y, r: o.r }, e: 0, va: 1, t: 0, det: 0, alfa: 0, clima: clima, evento: evento, cielo: cielo, listo: false }; act.a = destino();
      textura("mapa", i[0], 0); if(i[1]) textura("anillo", i[1], 2); esc.classList.add("de-cerca"); K.doc.classList.add("astro-cerca"); ficha.classList.remove("si");
      var mio = act; if(ASTROS[o.k].det) imagen(o.k + "-cerca").then(function(d){ if(act === mio && gl){ textura("cerca", d, 1); mio.listo = true; if(K.quieto.matches){ mio.det = 1; pintar(); } } }, function(){});
      if(K.quieto.matches){ act.e = act.alfa = 1; pintar(); vigila(); return; }
      var antes = performance.now(), rev = 0;
      (function paso(ahora){
        if(act !== mio || !cv) return; requestAnimationFrame(paso); if(document.hidden) { antes = ahora; return; } var dt = Math.min(.05, (ahora - antes) / 1000), quieta = mio.p >= 1 && mio.va > 0;
        if(quieta && ahora - antes < 30) return; antes = ahora;
        if(!vale()){ fundir(); return; }
        if(ahora - rev > 400){ rev = ahora; mio.meta = destino(); } ["x", "y", "r"].forEach(function(n){ mio.a[n] += (mio.meta[n] - mio.a[n]) * Math.min(1, dt * 5); });
        mio.p = Math.max(0, Math.min(1, (mio.p || 0) + mio.va * dt / (mio.va > 0 ? 2.6 : 1.7))); mio.e = suave(mio.p); if(mio.listo) mio.det = Math.min(1, mio.det + dt / .7);
        mio.alfa = mio.va > 0 ? Math.min(1, mio.alfa + dt / .35) : mio.p < .14 ? Math.min(mio.alfa, mio.p / .14) : mio.alfa; if(mio.va < 0 && mio.p < .16) volver(mio);
        if(!K.parado() && !$("#inicio").classList.contains("quieta")) mio.t += dt; else if(quieta && mio.det >= 1 && Math.abs(mio.meta.r - mio.a.r) < .5) return;
        pintar(); if(mio.va < 0 && mio.p <= 0) terminar();
      })(antes);
    }, function(){ no("No se pudo cargar la imagen"); });
  }
  function vigila(){ var mio = act, v = setInterval(function(){ if(act !== mio){ clearInterval(v); return; } if(!vale()) terminar(); }, 300); }
  function volver(a){ esc.classList.remove("de-cerca"); K.doc.classList.remove("astro-cerca"); if(a.cielo && a.cielo === K.cielo()) a.cielo.detener(false); }
  function terminar(){ var a = act; act = null; if(a) volver(a); soltar(); ficha.classList.remove("si"); }
  function fundir(){ // lo que se veía ya no corresponde (otro clima, otra hora, se cerró el menú): se desvanece ahí mismo
    var a = act, v = cv, g = gl; act = null; cv = gl = pr = null; TEX = {}; if(a) volver(a); ficha.classList.remove("si"); if(!v) return; v.classList.add("se-va"); setTimeout(function(){ var x = g && g.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); v.remove(); }, 700); }
  function alejar(){ if(!act) return; if(K.quieto.matches){ terminar(); return; } act.va = -1; ficha.classList.remove("si"); }
  // ---- qué hay bajo el mouse o el dedo
  function sobre(e){
    if(muerto || !K.activo() || !K.doc.classList.contains("en-inicio") || !e.target.closest || !e.target.closest("#inicio") || e.target.closest("a,button")) return null;
    var o = esc.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top, m = e.pointerType === "mouse" ? 4 : 18;
    if(act) return act.v && Math.hypot(x - act.v.x, y - act.v.y) < act.v.r ? { k: act.k, dentro: 1 } : null;
    var p = K.cielo() && K.cielo().planeta(); if(p && Math.hypot(x - p.x, y - p.y) < p.r + m) return p;
    var l = $(".luna", esc), s = getComputedStyle(l); if(s.display === "none" || +s.opacity < .6) return null;
    var q = l.getBoundingClientRect(), r = q.width * 20 / 48, cx = q.left + q.width / 2 - o.left, cy = q.top + q.height / 2 - o.top; return Math.hypot(x - cx, y - cy) < r + m ? { k: "luna", x: cx, y: cy, r: r } : null;
  }
  function doble(e){
    if(e.type === "pointerdown"){ if(e.pointerType === "mouse"){ return; } var u = ultimo; ultimo = { t: e.timeStamp, x: e.clientX, y: e.clientY }; if(!u || ultimo.t - u.t > 380 || Math.hypot(ultimo.x - u.x, ultimo.y - u.y) > 34) return; ultimo = null; }
    else if(e.pointerType && e.pointerType !== "mouse" || e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    var o = sobre(e); if(!o) return; e.preventDefault(); var s = window.getSelection && getSelection(); if(s && s.removeAllRanges) s.removeAllRanges(); if(act) alejar(); else acercar(o);
  }
  function mueve(e){
    var raton = e.pointerType === "mouse"; if(raton ? e.type === "pointerdown" : e.type !== "pointerdown") return; var o = sobre(e); clearTimeout(tFicha);
    K.doc.style.cursor = raton && o ? (act ? "zoom-out" : "zoom-in") : ""; if(o && !act) pedir(o.k).catch(function(){}); // se adelanta la descarga
    var si = !!o && !ocupado && (act ? act.va > 0 && act.p >= .98 : o.k === "luna"); ficha.classList.toggle("si", si); if(!si) return;
    var A = ASTROS[o.k]; ficha.children[0].textContent = tx(A.n); ficha.children[1].textContent = act ? tx(A.d) : ""; ficha.children[2].textContent = tx(raton ? (act ? LEJOS : CERCA) : (act ? TLEJOS : TCERCA)) + (act ? ". " + tx(IMG) + ": Solar System Scope (CC BY 4.0)" : "");
    var w = ficha.offsetWidth, h = ficha.offsetHeight; ficha.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, e.clientX - (act ? w + 18 : -18)))) + "px"; ficha.style.top = Math.round(Math.max(8, Math.min(window.innerHeight - h - 8, e.clientY + 18))) + "px";
    if(!raton) tFicha = setTimeout(function(){ ficha.classList.remove("si"); }, 5000);
  }
  function tecla(e){ if(e.key === "Escape" && act && act.va > 0 && !document.querySelector("dialog[open]")){ e.preventDefault(); e.stopImmediatePropagation(); alejar(); } } // Esc primero aleja; otro Esc cierra el Easter Egg
  document.addEventListener("dblclick", doble); document.addEventListener("pointerdown", doble); document.addEventListener("pointermove", mueve, { passive: true }); document.addEventListener("pointerdown", mueve, { passive: true }); window.addEventListener("keydown", tecla, true);
  return { fin: function(){ if(muerto) return; muerto = true; if(act) fundir(); K.doc.style.cursor = ""; document.removeEventListener("dblclick", doble); document.removeEventListener("pointerdown", doble); document.removeEventListener("pointermove", mueve); document.removeEventListener("pointerdown", mueve); window.removeEventListener("keydown", tecla, true); ficha.classList.remove("si"); setTimeout(function(){ ficha.remove(); }, 300); }, _ver: function(){ return act; } };
};
