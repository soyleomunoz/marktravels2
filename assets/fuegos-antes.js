/*!
(c) 2026 Todos los derechos reservados. Prohibida su copia o uso sin autorización escrita.
All rights reserved. Do not copy or reuse without written permission.
Diseño y desarrollo: Leonardo Muñoz (GestixPro) https://gestixpro.cl/
Marca, fotos y videos: Mark Travels https://marktravels.cl/ Detalle: /LICENSE
*/
/* Mark Travels · fuegos artificiales anteriores (cinco tipos). Se descarga solo si se eligen en el Easter Egg: Festividades > Año nuevo > Fuegos anteriores.
   Los actuales, de doce tipos, están en lanzarFuegos() de index.html. K trae doc, quieto, parado, $ y fiesta() */
window.FUEGOS_ANTES = function(cv, K){
  var doc = K.doc, quieto = K.quieto, parado = K.parado, $ = K.$;
  var c = cv.getContext("2d"), W = 0, H = 0, vivos = [], prox = 0, raf = 0, espera = 0, activo = true, saliendo = false, fiestaFin = 0, chico = false, lentos = 0, previo = 0, calidad = 1, ult = -1;
  function medir(){ W = cv.clientWidth; H = cv.clientHeight; chico = W < 861; var r = Math.min(window.devicePixelRatio || 1, chico ? 1.25 : 1.5); cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); c.lineCap = "round"; }
  function az(a, b){ return a + Math.random() * (b - a); }
  function colores(){ return doc.getAttribute("data-theme") === "light" ? ["#c4151d", "#0b7a43", "#c77700", "#1c5fb8", "#a3195b"] : ["#ff5a5a", "#46e08a", "#ffd071", "#fff4dc", "#8fc4ff"]; }
  function nuevo(t, sube){
    var K = colores(), i = Math.floor(az(0, K.length)), tipo = ["bola", "doble", "sauce", "anillo", "palma"][Math.floor(az(0, 5))], n, ps = [], q;
    var zona; do { zona = Math.floor(az(0, 4)); } while(zona === ult); ult = zona; // reparte los estallidos por todo el ancho
    var o = { t: t, sube: sube ? az(.85, 1.15) : 0, x: W * (zona + az(.15, .85)) / 4, y: H * (chico ? az(.1, .52) : az(.12, .46)), R: chico ? W * az(.36, .56) : Math.min(W * .27, H * .46) * az(.72, 1.12), c1: K[i], c2: K[(i + 1 + Math.floor(az(0, K.length - 1))) % K.length], tipo: tipo, vida: 2.3, g: .042 };
    if(tipo === "sauce"){ o.vida = 3.6; o.g = .06; o.c1 = K[2]; }
    n = Math.round((tipo === "palma" ? 20 : tipo === "anillo" ? 126 : tipo === "sauce" ? 90 : 130) * (chico && tipo !== "palma" ? .62 : 1) * calidad);
    var ang = az(0, Math.PI), ap = az(.3, .8);
    for(q = 0; q < n; q++){
      var a = Math.PI * 2 * q / n, dx, dy, v;
      if(tipo === "anillo" && q % 3 === 0){ dx = Math.cos(a); dy = Math.sin(a) * ap; var X = dx * Math.cos(ang) - dy * Math.sin(ang); dy = dx * Math.sin(ang) + dy * Math.cos(ang); dx = X; }
      else if(tipo === "palma"){ a += az(-.1, .1); v = az(.75, 1.05); dx = Math.cos(a) * v; dy = Math.sin(a) * v - .12; }
      else { var z = az(-1, 1), rr = Math.sqrt(1 - z * z); a = az(0, Math.PI * 2); v = tipo === "sauce" ? az(.55, 1) : az(.9, 1.04); if(tipo === "doble" && q % 3 === 0) v *= .5; if(tipo === "anillo") v *= .58; dx = Math.cos(a) * rr * v; dy = Math.sin(a) * rr * v; }
      ps.push(dx, dy);
    }
    o.ps = ps; vivos.push(o);
  }
  function trazo(o, s, k, cual){ // tramo k de la estela de las chispas de un color
    var d = (o.tipo === "sauce" || o.tipo === "palma" ? .095 : .07) * (chico ? 1.6 : 1), s1 = Math.max(0, s - d * k), s0 = Math.max(0, s - d * (k + 1));
    var f1 = o.R * (1 - Math.exp(-2.5 * s1)), f0 = o.R * (1 - Math.exp(-2.5 * s0)), g1 = o.g * H * s1 * s1 * .5, g0 = o.g * H * s0 * s0 * .5, ps = o.ps, chispea = s > o.vida * .55;
    c.beginPath();
    for(var i = 0, q = 0; i < ps.length; i += 2, q++){
      if((o.tipo === "doble" || o.tipo === "anillo") && (q % 3 === 0) !== (cual === 1)) continue;
      if(chispea && k < 2 && Math.random() < .4) continue;
      c.moveTo(o.x + ps[i] * f0, o.y + ps[i + 1] * f0 + g0); c.lineTo(o.x + ps[i] * f1, o.y + ps[i + 1] * f1 + g1 + .01);
    }
  }
  function pintar(t){
    c.clearRect(0, 0, W, H); var noche = doc.getAttribute("data-theme") !== "light"; c.globalCompositeOperation = noche ? "lighter" : "source-over";
    vivos = vivos.filter(function(o){ return t - o.t < o.sube + o.vida; });
    vivos.forEach(function(o){
      var s = t - o.t - o.sube;
      if(s < 0){ // cohete que sube desde detrás de las montañas
        for(var j = 0; j < 5; j++){ var u = 1 + s / o.sube, a = Math.max(0, u - j * .035), b = Math.max(0, a - .035), y = function(w){ return H * .82 + (o.y - H * .82) * (1 - (1 - w) * (1 - w)); }; c.globalAlpha = .8 * (1 - j / 5); c.strokeStyle = noche ? "#ffe3ad" : "#b86a00"; c.lineWidth = 2.4 - j * .35; c.beginPath(); c.moveTo(o.x, y(b)); c.lineTo(o.x, y(a)); c.stroke(); }
        return;
      }
      var vis = s < o.vida * .42 ? 1 : Math.pow(1 - (s - o.vida * .42) / (o.vida * .58), 1.7), grueso = o.tipo === "palma" ? 3.4 : chico ? 1.8 : 2.6, caras = o.tipo === "doble" || o.tipo === "anillo" ? 2 : 1;
      if(noche && s < .5){ var gr = c.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.R * 1.2); gr.addColorStop(0, o.c1); gr.addColorStop(1, "rgba(0,0,0,0)"); c.globalAlpha = .34 * (1 - s / .5); c.fillStyle = gr; c.fillRect(o.x - o.R * 1.2, o.y - o.R * 1.2, o.R * 2.4, o.R * 2.4); }
      for(var m = 0; m < caras; m++){
        c.strokeStyle = m ? o.c2 : o.c1;
        for(var k = chico ? 3 : 5; k >= 0; k--){ // celular: estela en menos tramos, más largos
          trazo(o, s, k, m); c.globalAlpha = vis * (chico ? [1, .5, .24, .1] : [1, .62, .4, .25, .15, .08])[k]; c.lineWidth = grueso * (1 - k * .1); c.stroke();
          if(k === 0 && noche && !chico){ c.globalAlpha = vis * .22; c.lineWidth = grueso * 3.6; c.stroke(); }
        }
      }
    });
    c.globalAlpha = 1;
  }
  function paso(ms){
    raf = 0; if(!activo) return;
    if(document.hidden || (!saliendo && K.fiesta() < .46) || $("#inicio").classList.contains("quieta")){ previo = 0; vivos = []; c.clearRect(0, 0, W, H); espera = setTimeout(function(){ raf = requestAnimationFrame(paso); }, 400); return; }
    if(parado()){ previo = 0; espera = setTimeout(function(){ raf = requestAnimationFrame(paso); }, 250); return; } // en pausa queda el último cuadro
    if(chico && previo && ms - previo < 30){ raf = requestAnimationFrame(paso); return; } // celular: 30 cuadros por segundo
    var t = ms / 1000, fiestaYa = t < fiestaFin;
    if(previo){ lentos = ms - previo > (chico ? 48 : 30) ? lentos + 1 : Math.max(0, lentos - .5); if(lentos > 25 && calidad > .5){ calidad -= .2; lentos = 0; } } previo = ms;
    if(!saliendo && t > prox && vivos.length < (chico ? 4 : 7) + (fiestaYa ? 3 : 0)){ nuevo(t, true); prox = t + (fiestaYa ? az(.18, .42) : chico ? az(.7, 1.25) : az(.32, .85)) / Math.max(.3, K.fiesta()); }
    pintar(t); raf = requestAnimationFrame(paso);
  }
  medir(); var ro = window.ResizeObserver ? new ResizeObserver(function(){ medir(); if(quieto.matches) fija(); }) : null; if(ro) ro.observe(cv);
  function fija(){ vivos = []; for(var i = 0; i < (chico ? 2 : 4); i++) nuevo(-1, false); pintar(0); }
  if(quieto.matches) fija(); else raf = requestAnimationFrame(paso);
  return { salir: function(){ saliendo = true; }, fiesta: function(){ fiestaFin = performance.now() / 1000 + 45; prox = 0; }, fin: function(){ activo = false; cancelAnimationFrame(raf); clearTimeout(espera); if(ro) ro.disconnect(); } };
};
