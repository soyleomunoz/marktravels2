    // Clima de Mendoza, en su sección: si falla, queda la información del paso.
    (function(){
      var p = $("#mza-clima"); if(!p) return;
      var ICO = { despejado: "clear-", pocas: "mostly-clear-", nubes: "partly-cloudy-", nublado: "cloudy", llovizna: "drizzle", lluvia: "rain", nieve: "snow", tormenta: "thunderstorms-rain" };
      function ico(x){ var n = ICO[x.tipo] || "cloudy"; return RAIZ + "img/clima/" + n + (/-$/.test(n) ? (x.dia ? "day" : "night") : "") + ".svg"; }
      function hora(t, o){ o.timeZone = "America/Argentina/Mendoza"; return new Date(t).toLocaleTimeString(T.local, o); }
      // Dos lugares en la misma tarjeta: Mendoza y el paso fronterizo (unos 3.200 m). El segundo se pide recién al tocarlo.
      var LUGARES = [["mark-mendoza", "-32.89", "-68.84"], ["mark-paso", "-32.83", "-70.09"]], bot = $$(".clima__lugar button", p), pedido = 0;
      // Estado del paso: nunca dice "abierto" o "cerrado" por su cuenta. Muestra la época del año, el último aviso oficial de Argentina
      // (assets/paso.json, lo actualiza la acción "Aviso del paso Los Libertadores") y los canales oficiales de Chile.
      var AVISOS = "https://www.argentina.gob.ar/jefatura/comision-nacional-de-fronteras/alertas-de-pasos-internacionales", pasoListo = false;
      function paso(){
        if(pasoListo) return; pasoListo = true;
        var f = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" }), m = +f.slice(5, 7), d = +f.slice(8), q = $(".clima__aviso", p);
        $(".clima__epoca", p).textContent = T.paso_epoca[(m === 12 && d > 19) || (m === 1 && d === 1) ? "fiestas" : m > 10 || m < 4 ? "verano" : m < 6 ? "otono" : m < 9 ? "invierno" : "primavera"];
        function enlace(t, url, idioma){ var a = document.createElement("a"); a.textContent = t; a.href = url; a.target = "_blank"; a.rel = "noopener"; if(idioma) a.lang = idioma; return a; }
        function sinDato(){ q.replaceChildren(enlace(T.paso_aviso.ver, AVISOS)); }
        sinDato(); if(!window.fetch) return;
        fetch(RAIZ + "assets/paso.json", { cache: "no-cache" }).then(function(r){ return r.json(); }).then(function(a){
          // Sin revisar hace más de 48 horas, el dato no se muestra
          if(!(Date.now() - Date.parse(a.revisado) < 1728e5) || !a.titulo || a.url.indexOf("https://www.argentina.gob.ar/noticias/")) return;
          var t0 = Date.parse(a.fecha + "T12:00:00Z"), dia = new Date(t0).toLocaleDateString(T.local, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
          // Un aviso de cierre se muestra siempre; los demás, solo tres semanas (después ya no dicen nada del estado de hoy)
          if(Date.now() - t0 > 18144e5 && !/cierr|cerr|inhabilit|suspend/i.test(a.titulo)) q.replaceChildren(T.paso_aviso.sin.replace("{f}", dia) + " ", enlace(T.paso_aviso.ver, AVISOS));
          else q.replaceChildren(T.paso_aviso.aviso.replace("{f}", dia) + " ", enlace(a.titulo, a.url, "es"));
        }).catch(function(){});
      }
      function ver(k){
        var yo = ++pedido;
        pronostico(LUGARES[k][0], LUGARES[k][1], LUGARES[k][2], function(c){
          if(yo !== pedido) return;
          var sin = !c || !c.tipo; if(sin && !k){ if(p.hidden) ver(1); return; } // sin clima, queda al menos la información del paso
          bot.forEach(function(b, i){ b.setAttribute("aria-pressed", i === k ? "true" : "false"); });
          p.classList.toggle("sin-clima", sin); $(".clima__ir", p).hidden = !!k; $(".clima__paso", p).hidden = !k; if(k) paso();
          if(sin){ p.hidden = false; return; }
          // Con cielo cubierto, MET Norway no indica si es de noche: lo decide la hora de Mendoza
          var h24 = +new Date().toLocaleString("en-GB", { timeZone: "America/Argentina/Mendoza", hour: "2-digit", hour12: false }), noche = /despejado|pocas|nubes/.test(c.tipo) ? !c.dia : (h24 < 7 || h24 >= 20);
          p.dataset.cielo = (/despejado|pocas|nubes/.test(c.tipo) ? "" : "gris") + (noche ? (/despejado|pocas|nubes/.test(c.tipo) ? "noche" : "-noche") : "");
          $(".clima__temp", p).textContent = Math.round(c.temp) + "°"; $(".clima__ico", p).src = ico(c);
          var e = T.climas[c.tipo]; $(".clima__estado", p).textContent = e.charAt(0).toUpperCase() + e.slice(1);
          $(".clima__rango", p).textContent = T.mza_rango.replace("{a}", Math.round(c.max)).replace("{b}", Math.round(c.min));
          // Ahora y cada 3 horas, hasta completar 24
          $(".clima__horas", p).innerHTML = c.horas.filter(function(x, i){ return i % 3 === 0; }).map(function(x, i){
            return "<li><small>" + (i ? hora(x.t, T.local === "en-US" || T.local === "en" ? { hour: "numeric" } : { hour: "2-digit", minute: "2-digit", hour12: false }) : T.ahora) + '</small><img src="' + ico(x) + '" alt="' + T.climas[x.tipo] + '" width="40" height="40">' + Math.round(x.temp) + "°</li>";
          }).join("");
          p.hidden = false;
        });
      }
      bot.forEach(function(b, i){ b.addEventListener("click", function(){ ver(i); }); });
      $(".clima__ir", p).addEventListener("click", function(){ ver(1); bot[1].focus({ preventScroll: true }); });
      ver(0);
    })();
  /* ================= PERFIL SANTIAGO - MENDOZA =================
     La van avanza por el perfil de altura a medida que la sección pasa por la pantalla.
     Al bajar va hacia Mendoza; al subir gira y vuelve hacia Santiago (rumbo: 1 o -1; giro: su valor animado). */
  (function(){
    var caja = $("#perfil"), svg = $(".perfil__svg", caja), area = $(".perfil__area", caja), base = $(".perfil__base", caja), linea = $(".perfil__linea", caja), guias = $(".perfil__guias", caja), van = $(".perfil__van", caja), img = $("i", van), alt = $("#altitud"), hitos = $$(".perfil__hitos li", caja);
    var P = [[0,570],[34,690],[55,1050],[66,760],[80,820],[102,1230],[121,1880],[138,2590],[155,3200],[172,2900],[196,2430],[240,2000],[284,1500],[312,1250],[338,900],[360,750]];
    var W = 0, H = 0, X, Y, largo = 0, prog = 0, meta = 0, corre = false, pausa = 0, rumbo = 1, giro = 1;
    function trazar(){
      W = caja.clientWidth; H = caja.clientHeight; var m = Math.max(18, (window.innerWidth - 1240) / 2 * .9), pie = 84, arriba = 92;
      m = Math.min(m, W * .16);
      X = function(k){ return m + k / 360 * (W - 2 * m); };
      Y = function(a){ return H - pie - (a - 400) / 2800 * (H - pie - arriba); };
      var p = P.map(function(q){ return [X(q[0]), Y(q[1])]; }), n = p.length, d = [], t = [], i;
      for(i = 0; i < n - 1; i++) d[i] = (p[i+1][1] - p[i][1]) / (p[i+1][0] - p[i][0]);
      t[0] = d[0]; t[n-1] = d[n-2];
      for(i = 1; i < n - 1; i++) t[i] = d[i-1] * d[i] <= 0 ? 0 : 2 * d[i-1] * d[i] / (d[i-1] + d[i]);   // curva que no inventa subidas
      var c = "M" + p[0].join(" ");
      for(i = 0; i < n - 1; i++){ var h = (p[i+1][0] - p[i][0]) / 3; c += "C" + (p[i][0] + h) + " " + (p[i][1] + h * t[i]) + " " + (p[i+1][0] - h) + " " + (p[i+1][1] - h * t[i+1]) + " " + p[i+1].join(" "); }
      base.setAttribute("d", c); linea.setAttribute("d", c);
      area.setAttribute("d", "M0 " + H + "L0 " + p[0][1] + "L" + c.slice(1) + "L" + W + " " + p[n-1][1] + "L" + W + " " + H + "Z");
      $("#g-ruta").setAttribute("x1", X(0)); $("#g-ruta").setAttribute("x2", X(360));
      guias.innerHTML = hitos.map(function(li){ var x = X(+li.dataset.km), y = Y(+li.dataset.m); li.style.left = x + "px"; return getComputedStyle(li).display === "none" ? "" : '<line x1="' + x + '" x2="' + x + '" y1="' + y + '" y2="' + (H - 66) + '"/><circle cx="' + x + '" cy="' + y + '" r="6"/>'; }).join("");
      largo = linea.getTotalLength(); linea.style.strokeDasharray = largo; pintar();
    }
    function pintar(){
      var s = Math.max(.001, prog) * largo, a = linea.getPointAtLength(Math.max(0, s - 9)), b = linea.getPointAtLength(Math.min(largo, s + 9)), q = linea.getPointAtLength(s), w = van.offsetWidth, ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      linea.style.strokeDashoffset = largo - s;
      var cx = Math.min(W - w * .5 - 8, Math.max(w * .5 + 8, q.x));
      van.style.transform = "translate3d(" + (cx - w / 2) + "px," + (q.y - van.offsetHeight - 3) + "px,0)";
      img.style.transform = "rotate(" + Math.max(-38, Math.min(38, ang)).toFixed(2) + "deg) scaleX(" + giro.toFixed(3) + ")";
      var alto = Math.round((400 + (H - 84 - q.y) / (H - 84 - 92) * 2800) / 10) * 10; alt.textContent = alto.toLocaleString(T.local) + " m";
    }
    function cuadro(){
      if(!corre) return;
      var r = caja.getBoundingClientRect(), v = window.innerHeight;
      // La sección está arriba de la página: el avance se mide desde lo que ya se ve al entrar, para que la van parta siempre en Santiago
      var ancho = v * .62 + r.height * .35, cero = Math.max(0, Math.min(.8, (v * .82 - r.top - window.scrollY) / ancho));
      meta = Math.min(1, Math.max(0, ((v * .82 - r.top) / ancho - cero) / (1 - cero)));
      var d = meta - prog;
      if(Math.abs(d) > .003) rumbo = d > 0 ? 1 : -1;
      var gira = giro !== rumbo; if(gira) giro = Math.abs(rumbo - giro) < .02 ? rumbo : giro + (rumbo - giro) * .16;
      if(Math.abs(d) > .0004) prog += d * .09; else if(!gira){ requestAnimationFrame(cuadro); return; }
      pintar();
      requestAnimationFrame(cuadro);
    }
    trazar(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(trazar);
    new ResizeObserver(function(){ clearTimeout(pausa); pausa = setTimeout(trazar, 60); }).observe(caja);
    if(quieto.matches){ prog = .43; pintar(); return; }
    alVer(caja, function(ve){ if(ve && !corre){ corre = true; requestAnimationFrame(cuadro); } else if(!ve) corre = false; }, { rootMargin: "10% 0px" });
  })();

