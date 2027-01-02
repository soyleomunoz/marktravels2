/*!
(c) 2026 Todos los derechos reservados. Prohibida su copia o uso sin autorización escrita.
All rights reserved. Do not copy or reuse without written permission.
Diseño y desarrollo: Leonardo Muñoz (GestixPro) https://gestixpro.cl/
Marca, fotos y videos: Mark Travels https://marktravels.cl/ Detalle: /LICENSE
*/
// Estadísticas propias (pedido de Leonardo, 2 ene 2027): visitas, páginas, de dónde llegan, botones y videos. Se ven en la página privada.
// Envía solo cantidades, sin cookies ni identificadores. "mark-visita" (hora de la última actividad y lo ya contado en esta visita) y
// "mark-vistas" (videos contados hoy) quedan en el propio navegador y nunca se envían: sirven para no contar dos veces.
// Una visita termina tras 30 minutos sin actividad; cada página y cada botón suma una vez por visita.
// Videos: los que se abren en una ventana (Mara y las galerías), no la muestra del mouse. Vista desde 3 segundos, completa desde el 90 %.
// Equipos propios: abrir una vez https://marktravels.cl/?no-contar=1 (con =0 se vuelve a contar); queda en "mark-no-contar".
// Enlaces para saber de dónde llegan: ?de=whatsapp, ?de=instagram... (o utm_source).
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
    avisar(!bien ? "Este navegador no deja guardar la marca. Prueba fuera del modo privado." : pide[1] === "1" ? "Listo: lo que hagas en la web con este equipo no se cuenta." : "Listo: lo que hagas en la web con este equipo se vuelve a contar.");
    history.replaceState(null, "", location.pathname + location.hash);
  }
  if(location.hostname !== "marktravels.cl" || navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent)) return;
  function enviar(d){ fetch(ADONDE, { method: "POST", mode: "no-cors", credentials: "omit", keepalive: true, body: JSON.stringify(d) }).catch(function(){}); }
  function contar(video, tipo){
    if(leer("mark-no-contar")) return;
    var d = hoy(), clave = video + "/" + tipo;
    try{ var g = JSON.parse(leer("mark-vistas")); if(g && g.d === d && Array.isArray(g.h)) visto = g; }catch(e){}
    if(visto.d !== d) visto = { d: d, h: [] };
    if(visto.h.indexOf(clave) > -1) return;
    visto.h.push(clave); guardar("mark-vistas", JSON.stringify(visto));
    enviar({ v: video, i: idioma, t: tipo });
  }
  // Un solo oído para todos los videos, también los que se agreguen después. Suma solo lo reproducido: adelantar no cuenta.
  document.addEventListener("timeupdate", function(e){
    var v = e.target, m = v.closest && v.closest("#video-mara, #visor") && /\/([a-z0-9-]+?)(-completo)?\.mp4/.exec(v.currentSrc); if(!m) return;
    var s = v._vistas; if(!s || s.src !== v.currentSrc) s = v._vistas = { src: v.currentSrc, t: v.currentTime, r: Date.now(), suma: 0 };
    var paso = v.currentTime - s.t, real = (Date.now() - s.r) / 1000 * v.playbackRate; s.t = v.currentTime; s.r = Date.now(); if(paso > 0 && paso < real + .6) s.suma += paso;
    if(s.suma >= 3) contar(m[1], "vista");
    if(v.duration && s.suma >= v.duration * .9) contar(m[1], "completa");
  }, true);

  // ── Visitas, páginas y botones ──
  var WA = "56937459478", sesion = { u: 0, h: [] };
  function una(clave){ // verdadero la primera vez en esta visita
    try{ var g = JSON.parse(leer("mark-visita")); if(g && Array.isArray(g.h)) sesion = g; }catch(e){}
    var ahora = Date.now(), nueva = !(ahora - sesion.u < 18e5); if(nueva) sesion.h = [];
    var si = sesion.h.indexOf(clave) < 0; if(si) sesion.h.push(clave); sesion.u = ahora; guardar("mark-visita", JSON.stringify(sesion));
    return { si: si, nueva: nueva };
  }
  function origen(){
    var q = (/[?&](?:de|utm_source)=([^&]+)/.exec(location.search) || [])[1] || "", r = "", ua = navigator.userAgent;
    try{ r = new URL(document.referrer).hostname; }catch(e){ r = document.referrer; }
    if(r === location.hostname) r = ""; var t = (q + " " + r).toLowerCase(), ia = /chatgpt|openai/.test(t) ? "chatgpt" : /gemini|bard\.google/.test(t) ? "gemini" : /perplexity/.test(t) ? "perplexity" : /copilot/.test(t) ? "copilot" : /claude/.test(t) ? "claude" : "";
    if(ia) return ["ia", ia];
    return [/instagram/.test(t) || /Instagram/.test(ua) ? "instagram" : /whatsapp|wa\.me/.test(t) ? "whatsapp" : /facebook|messenger|\bfb\b/.test(t) || /FBA[NV]/.test(ua) ? "facebook" : /tiktok/.test(t) ? "tiktok" : /youtu/.test(t) ? "youtube" : /google/.test(t) ? "google" : /bing|duckduckgo|yahoo|ecosia|brave/.test(t) ? "buscador" : /gestix/.test(t) ? "gestixpro" : q || r ? "otra" : "directo"];
  }
  function equipo(){ var u = navigator.userAgent; return /iPad|Tablet|Android(?!.*Mobi)/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? "tablet" : /Mobi|Android/.test(u) ? "celular" : "computador"; }
  function llegar(){
    if(leer("mark-no-contar")) return;
    // la misma página en los tres idiomas suma junta: se usa su dirección en español
    var a = document.querySelector('link[hreflang="x-default"]'), p = a ? new URL(a.href).pathname.replace(/(index)?\.html$/, "") : "/no-existe", u = una("p" + p);
    if(u.nueva){ var o = origen(); enviar({ t: "visita", p: p, o: o[0], a: o[1], e: equipo(), i: idioma }); } else if(u.si) enviar({ t: "pagina", p: p });
  }
  function boton(b){ if(!leer("mark-no-contar") && una("b" + b).si) enviar({ t: "boton", b: b }); }
  // una página precargada o abierta en otra pestaña se cuenta recién cuando la persona la ve
  function alVer(){ if(document.visibilityState !== "visible") return; document.removeEventListener("visibilitychange", alVer); llegar(); }
  if(document.visibilityState === "visible") llegar(); else document.addEventListener("visibilitychange", alVer);
  window.addEventListener("pageshow", function(e){ if(e.persisted) llegar(); });
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("a[href]"); if(!a) return; var h = a.href;
    if(a.closest(".gx-share-pop,.listo")) return;
    if(/gestixpro\.cl/.test(h) || a.closest(".gx-ad")) boton("gestixpro");
    else if(h.indexOf("wa.me/" + WA) > -1) boton(a.closest(".viaje,#fechas") ? "reserva" : "whatsapp");
    else if(/instagram\.com\/marktravels/.test(h)) boton("instagram");
    else if(/#cotizar$/.test(h)) boton("cotizar"); else if(/#viajes$/.test(h)) boton("viajes"); else if(/#arriendo$/.test(h)) boton("bus");
  }, true);
  // Formularios: suma solo si pasó la revisión y se abrió WhatsApp con el mensaje listo
  document.addEventListener("submit", function(e){
    var f = e.target, l = f.querySelector(".listo"); if(!l) return boton("propuesta");
    if(!l.hidden && !f.querySelector('[aria-invalid="true"]')) boton(f.id === "f-cond" ? "postulacion" : "cotizacion");
  });
})();
