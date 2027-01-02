/*!
(c) 2026 Todos los derechos reservados. Prohibida su copia o uso sin autorización escrita.
All rights reserved. Do not copy or reuse without written permission.
Diseño y desarrollo: Leonardo Muñoz (GestixPro) https://gestixpro.cl/
Marca, fotos y videos: Mark Travels https://marktravels.cl/ Detalle: /LICENSE
*/
// Contador de vistas de los videos (pedido de Leonardo, 2 ene 2027). Cuenta los videos que se abren en una ventana (Mara y las galerías),
// no la muestra que aparece al pasar el mouse. Envía solo el nombre del video, el idioma y si fue vista (3 segundos vistos) o completa (90 %).
// Sin cookies ni identificadores: "mark-vistas" guarda en el propio navegador qué se contó hoy, para no repetirlo.
// Equipos propios: abrir una vez https://marktravels.cl/?no-contar=1 (con =0 se vuelve a contar); queda en "mark-no-contar".
(function(){
  "use strict";
  var ADONDE = "https://marktravels-vistas.leonardo-mr.workers.dev/v", idioma = (document.documentElement.lang || "es").slice(0, 2), visto = { d: "", h: [] };
  function leer(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function guardar(k, v){ try{ if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; }catch(e){ return false; } }
  function hoy(){ var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function avisar(t){
    var p = document.createElement("p"); p.textContent = t; p.setAttribute("role", "status");
    p.style.cssText = "position:fixed;left:16px;right:16px;top:84px;z-index:90;max-width:420px;margin:0 auto;padding:16px 20px;border-radius:12px;background:#0a0f14;color:#f6f8f9;font-weight:600;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.35)";
    document.body.appendChild(p); setTimeout(function(){ p.remove(); }, 7000);
  }
  var pide = /[?&]no-contar=([01])(&|$)/.exec(location.search);
  if(pide){
    var bien = guardar("mark-no-contar", pide[1] === "1" ? "1" : null);
    avisar(!bien ? "Este navegador no deja guardar la marca. Prueba fuera del modo privado." : pide[1] === "1" ? "Listo: los videos que veas en este equipo no se cuentan." : "Listo: los videos que veas en este equipo se vuelven a contar.");
    history.replaceState(null, "", location.pathname + location.hash);
  }
  if(location.hostname !== "marktravels.cl" || navigator.webdriver) return;
  function contar(video, tipo){
    if(leer("mark-no-contar")) return;
    var d = hoy(), clave = video + "/" + tipo;
    try{ var g = JSON.parse(leer("mark-vistas")); if(g && g.d === d && Array.isArray(g.h)) visto = g; }catch(e){}
    if(visto.d !== d) visto = { d: d, h: [] };
    if(visto.h.indexOf(clave) > -1) return;
    visto.h.push(clave); guardar("mark-vistas", JSON.stringify(visto));
    fetch(ADONDE, { method: "POST", mode: "no-cors", credentials: "omit", keepalive: true, body: JSON.stringify({ v: video, i: idioma, t: tipo }) }).catch(function(){});
  }
  // Un solo oído para todos los videos, también los que se agreguen después. Suma solo lo reproducido: adelantar no cuenta.
  document.addEventListener("timeupdate", function(e){
    var v = e.target, m = v.closest && v.closest("#video-mara, #visor") && /\/([a-z0-9-]+?)(-completo)?\.mp4/.exec(v.currentSrc); if(!m) return;
    var s = v._vistas; if(!s || s.src !== v.currentSrc) s = v._vistas = { src: v.currentSrc, t: v.currentTime, r: Date.now(), suma: 0 };
    var paso = v.currentTime - s.t, real = (Date.now() - s.r) / 1000 * v.playbackRate; s.t = v.currentTime; s.r = Date.now(); if(paso > 0 && paso < real + .6) s.suma += paso;
    if(s.suma >= 3) contar(m[1], "vista");
    if(v.duration && s.suma >= v.duration * .9) contar(m[1], "completa");
  }, true);
})();
