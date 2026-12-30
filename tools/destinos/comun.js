  /* Común a todas las páginas de destino. Las variables IDIOMA, RAIZ, WHATSAPP, T, DESTINO y FOTOS las pone tools/blog_estatico.py. */
  var doc = document.documentElement, quieto = window.QUIETO;
  var $ = function(s, c){ return (c || document).querySelector(s); }, $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function alVer(el, fn, op){ var o = new IntersectionObserver(function(x){ x.forEach(function(e){ fn(e.isIntersecting, e, o); }); }, op || {}); [].concat(el).forEach(function(n){ o.observe(n); }); return o; }
  function urlWa(t){ return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t); }
  // Botón de pausa: el mismo de la portada (mark-pausa)
  function parado(){ return doc.classList.contains("pausa"); }
  (function(){
    var b = $("#pausa"); if(!b) return; try{ if(localStorage.getItem("mark-pausa") === "1") doc.classList.add("pausa"); }catch(e){}
    function pintar(){ var p = parado() || quieto.fija, t = p ? T.sigue : T.pausa; b.setAttribute("aria-label", t); b.dataset.tip = t; $("use", b).setAttribute("href", p ? "#i-sigue" : "#i-pausa"); }
    pintar();
    b.addEventListener("click", function(){ if(quieto.fija){ try{ localStorage.setItem("mark-fija", "no"); localStorage.removeItem("mark-pausa"); }catch(e){} location.replace(location.href.split("#")[0].replace(/[?&]fija=1/, "")); return; } var p = doc.classList.toggle("pausa"); try{ if(p) localStorage.setItem("mark-pausa", "1"); else localStorage.removeItem("mark-pausa"); }catch(e){} pintar(); document.dispatchEvent(new CustomEvent("mt-pausa")); });
  })();
  function abrir(d, desde){
    if(!d.open) d.showModal(); doc.style.overflow = "hidden";
    d.addEventListener("close", function(){ doc.style.overflow = ""; if(desde) desde.focus({ preventScroll: true }); }, { once: true });
  }
  $$("dialog.visor [data-cerrar]").forEach(function(b){ b.addEventListener("click", function(){ b.closest("dialog").close(); }); });

  // Próximas fechas: reemplazan a "Próxima fecha por confirmar". Las que ya pasaron no se muestran.
  (function(){
    var hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" }), L = DESTINO.salidas.filter(function(x){ return x.fecha >= hoy; }).sort(function(a, b){ return a.fecha < b.fecha ? -1 : 1; });
    if(!L.length) return;
    function dia(f, o){ return new Date(f + "T12:00:00").toLocaleDateString(T.local, o).replace(/,/g, ""); }
    $("#fechas").innerHTML = "<ul>" + L.map(function(x){
      return '<li><time class="senal" datetime="' + x.fecha + '">' + dia(x.fecha, { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "") + "</time><span>" + (x.precio ? T.sal_precio.replace("{p}", "$" + String(x.precio).replace(/\B(?=(\d{3})+$)/g, ".")) : T.sal_sin)
        + '</span><a class="btn btn--rojo" href="' + urlWa(T.sal_msg.replace("{d}", DESTINO.nombre).replace("{f}", dia(x.fecha, { weekday: "long", day: "numeric", month: "long" }))) + '" target="_blank" rel="noopener">' + T.sal_reserva + "</a></li>";
    }).join("") + "</ul>";
  })();

  /* ================= GALERÍA ================= */
  // Vista previa de los videos, igual en todo el sitio. La misma función está en index.html (video de Mara): cambiar ambas.
  function muestraVideo(a){
    var v = a.querySelector("video"), quieto = window.QUIETO, dentro = false; if(!v || !window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    v.muted = true;
    if("IntersectionObserver" in window){ var o = new IntersectionObserver(function(e){ if(e[0].isIntersecting){ o.disconnect(); v.preload = "auto"; } }, { rootMargin: "200px" }); o.observe(a); }
    function fin(){ dentro = false; a.classList.remove("muestra"); setTimeout(function(){ if(!dentro) v.pause(); }, 300); }
    a.addEventListener("pointerenter", function(e){
      if(e.pointerType !== "mouse" || quieto && quieto.matches) return;
      dentro = true; try{ v.currentTime = 0; }catch(x){} var p = v.play(); if(p) p.catch(function(){});
    });
    v.addEventListener("playing", function(){ if(dentro) a.classList.add("muestra"); });
    v.addEventListener("ended", fin); a.addEventListener("pointerleave", fin); a.addEventListener("click", fin);
  }
  function galeria(){
    var g = $("#lista-fotos"), v = $("#visor"), n = 0, x0 = null; if(!g) return;
    var B = RAIZ + "img/viajes/", im = $("img", v), vi = $("video", v);
    // g-izq: solo la versión de 800 px, que ya viene recortada con su marca de agua a la vista (RECORTES en tools/marca_agua.py)
    g.innerHTML = FOTOS.map(function(x, i){
      return x.video ? '<button type="button" class="' + x.c + '" data-foto="' + i + '" aria-label="' + T.ver_video + ": " + x[IDIOMA] + '"><img src="' + B + x.f + '.webp" loading="lazy" decoding="async" alt=""><video src="' + B + x.f + '.mp4" muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span class="g-play"><svg class="ic" aria-hidden="true"><use href="#i-sigue"/></svg></span></button>'
        : '<button type="button" class="' + x.c + '" data-foto="' + i + '"><img src="' + B + x.f + '-800.webp"' + (/g-izq/.test(x.c) ? "" : ' srcset="' + B + x.f + "-800.webp 800w, " + B + x.f + '.webp 1600w" sizes="' + (/ancha/.test(x.c) ? "(max-width:899px) 94vw, 600px" : "(max-width:899px) 46vw, 300px") + '"') + ' width="' + x.w + '" height="' + x.h + '" loading="lazy" decoding="async" alt="' + x[IDIOMA] + '"></button>';
    }).join("");
    $$("button", g).forEach(function(b){ if($("video", b)) muestraVideo(b); });
    // Fotos y video van en el mismo recorrido. El video se abre completo y con sonido.
    function poner(i){
      n = (i + FOTOS.length) % FOTOS.length; var x = FOTOS[n], p = $("p", v); vi.pause();
      im.hidden = !!x.video; vi.hidden = !x.video;
      if(x.video){ vi.poster = B + x.f + ".webp"; vi.src = B + x.video + ".mp4"; vi.muted = false; vi.setAttribute("aria-label", x[IDIOMA]); var q = vi.play(); if(q) q.catch(function(){}); }
      else { im.src = B + x.f + ".webp"; new Image().src = B + FOTOS[(n + 1) % FOTOS.length].f + ".webp"; }
      p.innerHTML = "<span><b>" + (n + 1) + " / " + FOTOS.length + "</b>" + x[IDIOMA] + "</span>";
    }
    v.addEventListener("close", function(){ vi.pause(); });
    g.addEventListener("click", function(e){ var b = e.target.closest("[data-foto]"); if(b){ abrir(v, b); poner(+b.getAttribute("data-foto")); } });
    $(".v-a", v).addEventListener("click", function(){ poner(n - 1); }); $(".v-s", v).addEventListener("click", function(){ poner(n + 1); });
    v.addEventListener("keydown", function(e){ if(e.key === "ArrowLeft") poner(n - 1); else if(e.key === "ArrowRight") poner(n + 1); });
    v.addEventListener("pointerdown", function(e){ x0 = e.pointerType === "mouse" || (e.target === vi && e.clientY > window.innerHeight - 190) ? null : e.clientX; }); // abajo del video está su barra de avance
    v.addEventListener("pointerup", function(e){ if(x0 === null) return; var d = e.clientX - x0; x0 = null; if(Math.abs(d) > 45) poner(n + (d < 0 ? 1 : -1)); });
  }
  galeria();
