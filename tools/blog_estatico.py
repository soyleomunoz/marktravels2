#!/usr/bin/env python3
"""Publica todo lo que se genera a partir de index.html. Es el único comando que hay que correr:

    python3 tools/blog_estatico.py              después de cambiar index.html o tools/idiomas/
    python3 tools/blog_estatico.py --og-home    además rehace og-image.jpg (uno por idioma) con la escena del inicio

Versión para Mark Travels del generador estándar de GestixPro: tres idiomas y el diseño del sitio.
El blog de la landing se lee en un modal, pero Google y los buscadores de IA no indexan bien lo que
solo vive dentro de un modal, y WhatsApp o Facebook no leen lo que va después del "#". Por eso cada
artículo tiene además su página completa. Genera:

  en/index.html, pt/index.html          (con tools/generar_idiomas.py)
  blog/<slug>.html                      artículos en español
  en/blog/<slug>.html, pt/blog/...      artículos en inglés y portugués
  destinos/<clave>.html                 página de cada destino (en/destinations/ y pt/destinos/)
  og/blog/<slug>.jpg                    imagen para compartir de cada artículo (1200x630)
  404.html, sitemap.xml, robots.txt, llms.txt

El menú, el pie, los colores, los íconos y los estilos salen de index.html: si cambian ahí, cambian aquí.
Necesita Node.js; Pillow para las imágenes nuevas de artículos y Playwright solo para --og-home.
"""
import argparse
import datetime as dt
import hashlib
import html
import json
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import quote, urlparse

# Amanecer y atardecer de Santiago (misma función que el <head> de index.html): el modo sigue al sol.
TEMA_SOL_JS = 'window.TEMA_SOL=function(t){var r=Math.PI/180,f=-33.45*r,g=-70.66,e=[],n0=Math.round(t/864e5+2440587.5-2451545);for(var n=n0-1;n<=n0+1;n++){var J=n-g/360,M=(357.5291+.98560028*J)%360*r,C=1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M),L=(M/r+C+282.9372)%360*r,T=2451545+J+.0053*Math.sin(M)-.0069*Math.sin(2*L),s=Math.sin(L)*Math.sin(23.4397*r),w=Math.acos((Math.sin(-.833*r)-Math.sin(f)*s)/(Math.cos(f)*Math.cos(Math.asin(s))))/(2*Math.PI);e.push([(T-w-2440587.5)*864e5,"light"],[(T+w-2440587.5)*864e5,"dark"])}e.sort(function(a,b){return a[0]-b[0]});var o={tema:"dark",prox:t+36e5};for(var i=0;i<e.length;i++){if(e[i][0]<=t)o.tema=e[i][1];else{o.prox=e[i][0];break}}return o};window.TEMA_ELEGIDO=function(k){var a=TEMA_SOL(Date.now()),s=null;try{s=localStorage.getItem(k)}catch(x){}if(s==="light"||s==="dark")return{tema:s,prox:a.prox,modo:s==="light"?"claro":"oscuro"};return{tema:a.tema,prox:a.prox,modo:"real"}};window.TEMA_APLICAR=function(d){var e=TEMA_ELEGIDO("mark-tema");d.setAttribute("data-theme",e.tema);d.setAttribute("data-modo",e.modo);return e};'


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import generar_idiomas as gi  # noqa: E402
import marca_agua  # noqa: E402

RAIZ = gi.RAIZ
CFG = json.loads((RAIZ / "tools/blog.config.json").read_text(encoding="utf-8"))
SITIO = CFG["site"].rstrip("/")
E = html.escape
MESES = ("enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre").split()
CODIGOS = ("es",) + gi.IDIOMAS


def dic(codigo):
    return json.loads((RAIZ / ("tools/idiomas/%s.json" % codigo)).read_text(encoding="utf-8"))


def carpeta(codigo):
    return "" if codigo == "es" else codigo + "/"


def fecha_larga(iso):
    d = dt.date.fromisoformat(iso)
    return "%d de %s de %d" % (d.day, MESES[d.month - 1], d.year)


# ── Piezas que se toman de la landing ────────────────────────────────────────
def pieza(texto, patron):
    m = re.search(patron, texto, flags=re.S)
    if not m:
        raise SystemExit("No encontré en index.html: " + patron)
    return m.group(0)


def estilos(es):
    """Solo los bloques de CSS que usan las páginas de artículo (cada bloque parte con /* ==== Nombre ==== */)."""
    css = pieza(es, r"<style>.*?</style>")[7:-8]
    trozos = re.split(r"(?=/\* =+ (?!Mark Travels)[^=]+ =+ \*/)", css)
    usar = ("Menú superior", "Artículos", "Blog", "Pie de página", "Botones flotantes")
    bloques = {re.match(r"/\* =+ (.+?) =+ \*/", t).group(1): t for t in trozos[1:]}
    faltan = [u for u in usar if u not in bloques]
    if faltan:
        raise SystemExit("Faltan bloques de CSS en index.html: " + ", ".join(faltan))
    return trozos[0] + "".join(bloques[u] for u in usar)


def simbolos(es, cuerpo):
    """Sprite SVG con solo los dibujos que se usan en la página (y los que esos usan a su vez)."""
    raiz = ET.fromstring(pieza(es, r'<svg width="0" height="0".*?</defs></svg>'))
    por_id = {e.get("id"): e for e in raiz[0]}
    quedan, listos = set(re.findall(r'<use href="#([\w-]+)"', cuerpo)), set()
    while quedan:
        i = quedan.pop()
        listos.add(i)
        quedan |= set(re.findall(r'(?:href="|url\()#([\w-]+)', ET.tostring(por_id[i], encoding="unicode"))) - listos
    dibujos = "\n".join(ET.tostring(e, encoding="unicode").strip() for e in raiz[0] if e.get("id") in listos)
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>\n%s\n</defs></svg>' % dibujos


def wa(numero, texto):
    return "https://wa.me/%s?text=%s" % (numero, quote(texto, safe=""))


# ── Páginas interiores ───────────────────────────────────────────────────────
CSS_ARTICULO = """/* ============ Página de artículo ============ */
.ficha{position:relative;overflow:clip;padding-top:calc(var(--nav) + clamp(34px,6vw,72px))}
.ficha>.cinta{position:absolute;top:0;right:0;width:clamp(150px,31vw,470px);transform:scaleX(-1)}
.ficha>.wrap{position:relative}
.migas{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:.95rem;color:var(--mu);margin-bottom:clamp(16px,2vw,24px)}
.migas a{color:inherit;text-underline-offset:3px;text-decoration-color:var(--linea2)}
.ficha h1{font-size:clamp(2.1rem,5vw,4rem);line-height:1.04;letter-spacing:-.032em;max-width:22ch}
.ficha .sub{font-size:clamp(1.1rem,1.5vw,1.3rem);margin-top:20px}
.ficha__meta{display:flex;align-items:center;gap:18px;margin-top:24px;color:var(--mu)}
.ficha__portada{margin-top:clamp(26px,3.4vw,44px)}
.ficha__portada img{width:100%;aspect-ratio:1200/630;object-fit:cover;border-radius:var(--r)}
.ficha__in{display:grid;gap:clamp(30px,4vw,44px);padding-block:clamp(32px,5vw,72px) clamp(50px,7vw,96px)}
.ruta strong{display:block;color:var(--hd);font-size:1.05rem}
.ruta div{position:relative;margin-top:12px}
.ruta ol{display:grid}
.ruta div::before,.ruta i{content:"";position:absolute;left:8px;top:20px;bottom:20px;width:4px;border-radius:4px;background:var(--linea2)}
.ruta i{background:linear-gradient(180deg,#dc1620 0 36%,var(--tinta) 36% 64%,#0b8f4a 64%);clip-path:inset(0 0 calc(100% - var(--p,0%)) 0 round 4px);transition:clip-path .5s var(--sale)}
.ruta a{position:relative;display:flex;align-items:center;min-height:40px;padding:6px 0 3px 36px;line-height:1.25;font-weight:600;color:var(--mu);text-decoration:none;transition:color .2s ease}
.ruta a::before{content:"";position:absolute;left:0;top:50%;width:20px;height:20px;margin-top:-10px;border-radius:50%;background:var(--bg);border:4px solid var(--linea2);background-clip:padding-box;box-shadow:0 0 0 0 var(--bg);transition:border-color .3s ease}
.ruta a::after{content:"";position:absolute;left:0;top:50%;width:20px;height:20px;margin-top:-10px;border-radius:50%;background:var(--bg);z-index:0}
.ruta a::before{z-index:1}
.ruta a.pasa::before{border-color:var(--hd)}
.ruta a[aria-current]{color:var(--hd)}.ruta a[aria-current]::before{border-color:var(--rojo)}
.cuerpo>p:first-child{font-size:1.2rem;line-height:1.55;color:var(--hd)}
.cuerpo h2{font-size:clamp(1.45rem,2.2vw,1.8rem);line-height:1.18;letter-spacing:-.018em;margin:44px 0 12px;scroll-margin-top:calc(var(--nav) + 28px)}
.comparte{display:flex;align-items:center;gap:14px;margin-top:28px;font-weight:700;color:var(--hd)}
.llama{margin-top:36px;padding:clamp(26px,3.4vw,40px);border-radius:var(--r);background:var(--senal);color:#e4f3ea;box-shadow:inset 0 0 0 8px var(--senal),inset 0 0 0 10px rgba(255,255,255,.9)}
.llama h2{color:#fff;font-size:clamp(1.55rem,2.6vw,2.1rem);line-height:1.1;margin:0}
.llama p{margin:10px 0 22px;max-width:46ch}
.gx-ad{margin-top:22px}
.mas-s{background:var(--bg2);padding-block:clamp(56px,7vw,100px)}
.mas-s h2{font-size:clamp(1.7rem,3.2vw,2.6rem)}
.mas{display:grid;gap:36px clamp(28px,4vw,56px);margin-top:clamp(24px,3vw,40px)}
.vuelve{margin-top:clamp(36px,4vw,56px)}
@media (hover:hover) and (pointer:fine){.migas a:hover,.ruta a:hover{color:var(--hd)}}
@media (max-width:999px){.ruta{border-radius:var(--r);background:var(--bg2);padding:20px 22px 14px;--bg:var(--bg2)}.ruta a{min-height:36px}}
@media (min-width:700px){.mas{grid-template-columns:repeat(var(--n),minmax(0,1fr))}.mas .nota{max-width:640px}}
@media (min-width:1000px){.ficha__in{grid-template-columns:minmax(0,300px) minmax(0,68ch);gap:clamp(56px,8vw,130px)}.ruta{position:sticky;top:calc(var(--nav) + 34px);align-self:start}}
@media (prefers-reduced-motion:reduce){.ruta i{transition:none}}
"""

JS_ARTICULO = """(function(){
  "use strict";
  var doc = document.documentElement, quieto = window.QUIETO;
  var $ = function(s, c){ return (c || document).querySelector(s); }, $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function guardar(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function alVer(el, fn, op){ var o = new IntersectionObserver(function(x){ x.forEach(function(e){ fn(e.isIntersecting, e); }); }, op || {}); [].concat(el).forEach(function(n){ o.observe(n); }); }
  $("#anio").textContent = new Date().getFullYear();

  // Idioma y modo de color (mismas preferencias que la landing)
  $$("[data-lang]").forEach(function(a){ a.addEventListener("click", function(){ guardar("mark-idioma", a.getAttribute("data-lang")); }); });
  function pintarBarra(){ $('meta[name="theme-color"]').content = doc.getAttribute("data-theme") === "light" ? "#e6eaed" : "#10161c"; }
  pintarBarra();
  // Idioma: un botón que abre la lista. Se cierra al tocar fuera, con Esc o al salir con el teclado.
  $$(".idiomas").forEach(function(d){
    document.addEventListener("pointerdown", function(e){ if(!d.contains(e.target)) d.open = false; });
    d.addEventListener("focusout", function(e){ if(e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; });
    d.addEventListener("keydown", function(e){ if(e.key === "Escape" && d.open){ e.preventDefault(); e.stopPropagation(); d.open = false; $("summary", d).focus(); } });
  });
  // Tema, dos botones. data-tema: pasa de claro a oscuro y al revés, y lo deja fijo (mark-tema = "light" o "dark"), con lo que Tema real se apaga.
  // data-tema-real: activa o desactiva Tema real (según la hora y el clima). Sin mark-tema guardado está activado: así parte la primera visita.
  var TXT_MODO = ({
    es: { light: "Cambiar a tema claro", dark: "Cambiar a tema oscuro", real: "Tema real", si: "activado", no: "desactivado", av: { "": "Tema real: según la hora y el clima", light: "Tema claro", dark: "Tema oscuro", no: "Tema real desactivado" } },
    en: { light: "Switch to light theme", dark: "Switch to dark theme", real: "Live theme", si: "on", no: "off", av: { "": "Live theme: follows the time and weather", light: "Light theme", dark: "Dark theme", no: "Live theme off" } },
    pt: { light: "Mudar para tema claro", dark: "Mudar para tema escuro", real: "Tema real", si: "ativado", no: "desativado", av: { "": "Tema real: segue a hora e o clima", light: "Tema claro", dark: "Tema escuro", no: "Tema real desativado" } }
  })[(doc.getAttribute("lang") || "es").slice(0, 2)];
  function otroTema(){ return doc.getAttribute("data-theme") === "light" ? "dark" : "light"; }
  function rotularTema(){
    var si = doc.getAttribute("data-modo") === "real", t = TXT_MODO[otroTema()];
    $$("[data-tema]").forEach(function(b){ b.setAttribute("aria-label", t); b.dataset.tip = t; });
    $$("[data-tema-real]").forEach(function(b){ b.setAttribute("aria-label", TXT_MODO.real); b.setAttribute("aria-pressed", si); b.dataset.tip = TXT_MODO.real + ": " + (si ? TXT_MODO.si : TXT_MODO.no); });
  }
  function avisoTema(txt){
    var a = $(".aviso-tema"); if(!a){ a = document.createElement("div"); a.className = "aviso-tema"; a.setAttribute("role", "status"); document.body.appendChild(a); }
    a.textContent = txt; a.classList.remove("ve"); void a.offsetWidth; a.classList.add("ve");
    clearTimeout(a._t); a._t = setTimeout(function(){ a.classList.remove("ve"); }, 2200);
  }
  function fijarTema(v, txt){ // v = "light", "dark" o "" (Tema real)
    var antes = doc.getAttribute("data-theme");
    try{ if(v) localStorage.setItem("mark-tema", v); else localStorage.removeItem("mark-tema"); }catch(e){}
    window.TEMA_PRUEBA = null; window.MODO_PRUEBA = false;
    if(TEMA_ELEGIDO("mark-tema").tema !== antes && !quieto.matches){ doc.classList.add("cambia-tema"); setTimeout(function(){ doc.classList.remove("cambia-tema"); }, 520); }
    TEMA_APLICAR(doc);
    pintarBarra(); rotularTema(); avisoTema(txt || TXT_MODO.av[v]);
    try{ document.dispatchEvent(new CustomEvent("mt-modo")); }catch(x){}
  }
  $$("[data-tema]").forEach(function(b){ b.addEventListener("click", function(){ fijarTema(otroTema()); }); });
  $$("[data-tema-real]").forEach(function(b){
    b.addEventListener("click", function(){
      if(doc.getAttribute("data-modo") === "real") fijarTema(doc.getAttribute("data-theme"), TXT_MODO.av.no); else fijarTema("");
    });
  });
  rotularTema();
  new MutationObserver(rotularTema).observe(doc, { attributes: true, attributeFilter: ["data-theme", "data-modo"] });
  // En Real el modo sigue al sol de Santiago: claro desde el amanecer, oscuro desde el atardecer. Claro y Oscuro no cambian solos.
  function temaSegunSol(){ if(window.TEMA_PRUEBA) return; var e = window.MODO_PRUEBA ? { tema: TEMA_SOL(Date.now()).tema, modo: "real" } : TEMA_ELEGIDO("mark-tema"); if(doc.getAttribute("data-modo") !== e.modo){ doc.setAttribute("data-modo", e.modo); rotularTema(); } if(e.tema === doc.getAttribute("data-theme")) return; if(!quieto.matches && !document.hidden){ doc.classList.add("cambia-tema"); setTimeout(function(){ doc.classList.remove("cambia-tema"); }, 520); } doc.setAttribute("data-theme", e.tema); pintarBarra(); }
  setInterval(temaSegunSol, 30000); document.addEventListener("visibilitychange", function(){ if(!document.hidden) temaSegunSol(); }); window.addEventListener("pageshow", temaSegunSol);

  // Menú del celular
  var menu = $("#menu");
  $("#abre-menu").addEventListener("click", function(){ menu.showModal(); doc.style.overflow = "hidden"; });
  menu.addEventListener("close", function(){ doc.style.overflow = ""; });
  menu.addEventListener("click", function(e){ if(e.target.closest("[data-cerrar],a")) menu.close(); });

  // Menú superior y botón para subir
  function marca(alto, fn){ var i = document.createElement("i"); i.style.cssText = "position:absolute;top:0;width:1px;pointer-events:none;height:" + alto + "px"; document.body.appendChild(i); alVer(i, fn); }
  marca(24, function(ve){ $("#nav").classList.toggle("fija", !ve); });
  marca(700, function(ve){ $("#sube").classList.toggle("ve", !ve); });
  $("#sube").addEventListener("click", function(){ window.scrollTo({ top: 0, behavior: quieto.matches ? "auto" : "smooth" }); });

  // Índice: la ruta se pinta hasta la parte del artículo que se está leyendo
  var ruta = $(".ruta"), paradas = $$(".ruta a"), titulos = paradas.map(function(a){ return document.getElementById(a.hash.slice(1)); });
  if(ruta) alVer(titulos, function(){
    var n = -1; titulos.forEach(function(t, i){ if(t.getBoundingClientRect().top < window.innerHeight * .45) n = i; });
    paradas.forEach(function(a, i){ a.classList.toggle("pasa", i < n); if(i === n) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    var linea = $("i", ruta), a = paradas[Math.max(0, n)], y = a.getBoundingClientRect();
    linea.style.setProperty("--p", n < 0 ? "0%" : Math.max(0, Math.min(100, (y.top + y.height / 2 - linea.getBoundingClientRect().top) / linea.offsetHeight * 100)) + "%");
  }, { rootMargin: "0px 0px -55% 0px", threshold: [0, 1] });
})();"""


def con_ids(cuerpo):
    """Los subtítulos (h3 en el modal) pasan a h2 con id, y con ellos se arma el índice."""
    indice = []

    def titulo(m):
        texto = gi.sin_etiquetas(m.group(1))
        i = re.sub(r"[^a-z0-9]+", "-", sin_tildes(texto)).strip("-")[:48].strip("-")
        indice.append((i, texto))
        return '<h2 id="%s">%s</h2>' % (i, m.group(1))
    return re.sub(r"<h3>(.*?)</h3>", titulo, cuerpo, flags=re.S), indice


def sin_tildes(t):
    return unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()


def tarjeta(a, arriba):
    webp = re.sub(r"\.jpg$", "-700.webp", a["cover"])
    fuentes = '%s%s 700w, ' % (arriba, webp) if (RAIZ / webp).exists() else ""
    return ('<article class="nota"><a href="{slug}.html"><img src="{r}{cover}" srcset="{f}{r}{cover} 1400w" sizes="(max-width:699px) 92vw, 600px" '
            'width="1400" height="735" loading="lazy" decoding="async" alt="{alt}"><p class="nota__meta"><span>{cat}</span>'
            '<time datetime="{fecha}">{txt}</time></p><h3>{t}</h3></a></article>').format(
        slug=a["slug"], r=arriba, f=fuentes, cover=a["cover"], alt=E(a["alt"]), cat=E(a["cat"]), fecha=a["fecha"], txt=E(a["fecha_txt"]), t=E(a["title"]))


def envoltorio(d, es, arriba, contenido, *, titulo, desc, url, alternas, og, og_alt, ld, tipo, js, meta="", css="", css_extra="", antes_js=""):
    """El <head> y el cierre que comparten las páginas de artículo y las de destino."""
    css = gi.subir("<style>\n" + pieza(es, r'@font-face\{font-family:"Overpass".*?\n') + estilos(es) + css + "</style>", arriba)
    # estadísticas propias, en todas las páginas; la misma línea (y su versión) que en index.html
    contador = "\n" + gi.subir(pieza(es, r'<script src="assets/vistas\.js.*?</script>'), arriba)
    return f"""<!DOCTYPE html>
<html lang="{d['meta']['lang']}" data-theme="dark" class="sin-js">
<head>
<meta charset="UTF-8">
<!-- Página generada por tools/blog_estatico.py a partir de index.html y tools/idiomas/. No editar a mano. -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(titulo)} | {E(CFG['nombre'])}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
{alternas}<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#10161c">
<script>
{TEMA_SOL_JS}
(function(d){{ d.classList.remove("sin-js"); TEMA_APLICAR(d); }})(document.documentElement);
</script>
<meta property="og:type" content="{tipo}">
<meta property="og:locale" content="{d['meta']['og']}">
<meta property="og:site_name" content="{E(CFG['nombre'])}">
<meta property="og:title" content="{E(titulo)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{E(og_alt)}">
{meta}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(titulo)}">
<meta name="twitter:description" content="{E(desc)}">
<meta name="twitter:image" content="{og}">
<link rel="icon" href="{arriba}favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="{arriba}img/favicon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="{arriba}apple-touch-icon.png">
<link rel="preload" href="{arriba}assets/fonts/overpass-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
{pieza(es, r"<script>/[*] Sin menú contextual.*?</script>")}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{css}
{css_extra}{pieza(es, r'<script id="pantalla-fija">.*?</script>')}
</head>
<body>
{simbolos(es, contenido + js)}
{contenido}
{antes_js}<script>
{js}
</script>{contador}
</body>
</html>
"""


def marco(landing, js, numero, idiomas, pausa=False):
    """Menú, pie y botones flotantes de la landing, con los enlaces apuntando a la portada de este idioma."""
    def enlazar(t):
        t = re.sub(r'<a href="[^"]*" data-lang="(\w+)"', lambda m: '<a href="%s" data-lang="%s"' % (idiomas[m.group(1)], m.group(1)), t)
        t = re.sub(r'href="#" data-wa="(\w+)"', lambda m: 'href="%s"' % E(wa(numero, js["wa_" + m.group(1)])), t)
        t = re.sub(r'href="#inicio"', 'href="../"', t)
        t = re.sub(r'(<a\b[^>]*? href=")#(?=[\w-])', r'\1../#', t)
        t = re.sub(r'(<img\b[^>]*? src=")(?=(?:\.\./)?img/)', r'\1../', t)      # estas páginas están una carpeta más adentro
        return re.sub(r' data-(?:i|ia|pp|servicio)(?:="[^"]*")?(?=[\s>])', "", t)
    flotantes = enlazar(pieza(landing, r'<aside class="flotantes".*?</aside>'))
    if not pausa:       # en los artículos no hay nada que pausar
        flotantes = re.sub(r'<button [^>]*id="pausa".*?</button>\n?', "", flotantes, flags=re.S)
    return (enlazar(pieza(landing, r'<header class="nav" id="nav">.*?</header>')), enlazar(pieza(landing, r'<dialog class="menu".*?</dialog>')),
            enlazar(re.sub(r'<span id="pref-cookies".*?</button></span>', "", pieza(landing, r'<footer class="pie">.*?</footer>'), flags=re.S)), flotantes)


def pagina(codigo, clave, todos, landing, es):
    """Un artículo en un idioma. landing = index.html de ese idioma; es = index.html en español."""
    d, a = dic(codigo), todos[codigo][clave]
    b, js = d["blog"], todos["js"][codigo]
    arriba = "../" if codigo == "es" else "../../"          # raíz del sitio; "../" es la portada del idioma
    url = "%s/%sblog/%s.html" % (SITIO, carpeta(codigo), a["slug"])
    og = "%s/og/blog/%s.jpg" % (SITIO, todos["es"][clave]["slug"])
    numero = re.search(r'var WHATSAPP = "(\d+)"', es).group(1)
    numero_gx = re.search(r'var GX_WHATSAPP = "(\d+)"', es).group(1)

    cabecera, menu, pie, flotantes = marco(landing, js, numero, {c: "%s%sblog/%s.html" % (arriba, carpeta(c), todos[c][clave]["slug"]) for c in CODIGOS})

    cuerpo, indice = con_ids(a["html"].strip())
    tipo = a.get("cta") or "wa"
    cta = b["ctas"][tipo]
    destino = {"personal": "../?servicio=personal#cotizar", "conductor": "../#conductores",
               "viaje": wa(numero, js["wa_mendoza"]), "paseo": wa(numero, js["wa_paseo"])}.get(tipo) or wa(numero, js["wa_articulo"].replace("{t}", a["title"]))
    fuera = destino.startswith("http")
    llama = ('<section class="llama" aria-labelledby="llama-t"><h2 id="llama-t">%s</h2><p>%s</p><a class="btn btn--blanco" href="%s"%s>%s%s%s</a></section>' % (
        E(cta["t"]), E(cta["p"]), E(destino), ' target="_blank" rel="noopener"' if fuera else "",
        '<svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>' if fuera else "", E(cta["b"]),
        "" if fuera else '<svg class="ic ic--va" aria-hidden="true"><use href="#i-flecha"/></svg>'))
    publicidad = ('<aside class="gx-ad" aria-label="{p}"><span class="gx-pub">{p}</span><span class="gx-logo"><span>Gestix<b>Pro</b></span><small>{s}</small></span>'
                  '<span class="gx-btns"><a class="gx-btn gx-btn-web" href="https://gestixpro.cl" target="_blank" rel="noopener sponsored">{w}</a>'
                  '<a class="gx-btn" href="{u}" target="_blank" rel="noopener sponsored">{a}</a></span></aside>').format(
        p=E(js["gx_pub"]), s=E(js["gx_sub"]), w=E(js["gx_web"]), a=E(js["gx_wa"]), u=E(wa(numero_gx, js["gx_msg"])))
    boton = ('<button type="button" class="gx-share-btn" data-gx-compartir data-url="%s" data-titulo="%s" aria-label="%s" title="%s">%s</button>' % (
        url, E(a["title"]), E(b["comparte"]), E(b["compartir"]),
        pieza(pieza(landing, r'<button type="button" class="gx-share-btn".*?</button>'), r"<svg.*?</svg>")))
    ruta = ""
    if len(indice) >= 3:
        ruta = '<nav class="ruta" aria-label="%s"><strong>%s</strong><div><i></i><ol>%s</ol></div></nav>' % (
            E(b["contenido"]), E(b["contenido"]), "".join('<li><a href="#%s">%s</a></li>' % (i, E(t)) for i, t in indice))
    otros = [x for k, x in todos[codigo].items() if k != clave][:2]
    mas = ('<section class="mas-s" aria-labelledby="mas-t"><div class="wrap"><h2 id="mas-t">%s</h2><div class="mas" style="--n:%d">%s</div>'
           '<a class="btn btn--linea vuelve" href="../#blog"><svg class="ic" aria-hidden="true"><use href="#i-volver"/></svg>%s</a></div></section>' % (
               E(b["mas"]), len(otros), "".join(tarjeta(x, arriba) for x in otros), E(b["volver"]))) if otros else ""
    contenido = f"""<a class="salta" href="#contenido">{E(todos['saltar'][codigo])}</a>
{cabecera}
{menu}
<main id="contenido">
<article class="ficha">
  <svg class="cinta" viewBox="0 0 520 366" aria-hidden="true"><use href="#cinta"/></svg>
  <header class="wrap">
    <nav class="migas" aria-label="{E(b['ruta'])}"><a href="../">{E(b['inicio'])}</a><span aria-hidden="true">/</span><a href="../#blog">Blog</a><span aria-hidden="true">/</span><span>{E(a['cat'])}</span></nav>
    <h1>{E(a['title'])}</h1>
    <p class="sub">{E(a['resumen'])}</p>
    <div class="ficha__meta">{boton}<span><time datetime="{a['fecha']}">{E(a['fecha_txt'])}</time><br>{E(b['min'].replace('{n}', str(a['lectura'])))}</span></div>
  </header>
  <figure class="ficha__portada wrap"><img src="{arriba}{a['cover']}" width="1400" height="735" fetchpriority="high" alt="{E(a['alt'])}"></figure>
  <div class="wrap ficha__in">
    {ruta}
    <div>
      <div class="art cuerpo">
{cuerpo}
      </div>
      <div class="comparte"><span>{E(b['comparte'])}</span>{boton}</div>
      {llama}
      {publicidad}
    </div>
  </div>
</article>
{mas}
</main>
{pie}
{flotantes}"""

    empresa = {"@type": "Organization", "@id": SITIO + "/#empresa", "name": CFG["nombre"], "url": SITIO + "/",
               "logo": {"@type": "ImageObject", "url": SITIO + "/img/favicon-512.png"}}
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BlogPosting", "headline": a["title"], "description": a["resumen"], "image": og, "datePublished": a["fecha"],
         "dateModified": a["fecha"], "inLanguage": d["meta"]["lang"], "mainEntityOfPage": url, "articleSection": a["cat"],
         "author": empresa, "publisher": empresa},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": b["inicio"], "item": "%s/%s" % (SITIO, carpeta(codigo))},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": "%s/%s#blog" % (SITIO, carpeta(codigo))},
            {"@type": "ListItem", "position": 3, "name": a["title"], "item": url}]}]}
    alternas = "".join('<link rel="alternate" hreflang="%s" href="%s/%sblog/%s.html">\n' % (
        c, SITIO, carpeta(c), todos[c][clave]["slug"]) for c in CODIGOS)
    alternas += '<link rel="alternate" hreflang="x-default" href="%s/blog/%s.html">\n' % (SITIO, todos["es"][clave]["slug"])
    anuncio_css = gi.subir(pieza(es, r'<style id="gx-anuncio-css">.*?</style>'), arriba)
    compartir = pieza(landing, r'<style id="gx-compartir-tema">.*?</style>') + "\n" + pieza(landing, r"<style id=\"gx-compartir-css\">.*?<!-- ═══ fin GestixPro · Compartir ═══ -->")
    return envoltorio(d, es, arriba, contenido, titulo=a["title"], desc=a["resumen"], url=url, alternas=alternas, og=og, og_alt=a["alt"], ld=ld, tipo="article",
                      meta='<meta property="article:published_time" content="%s">\n<meta property="article:section" content="%s">\n' % (a["fecha"], E(a["cat"])),
                      css=CSS_ARTICULO, css_extra=anuncio_css + "\n", antes_js=compartir + "\n", js=JS_ARTICULO)


# ── Página de destino ────────────────────────────────────────────────────────
DEST = RAIZ / "tools/destinos"
CARPETA_DEST = {"es": "destinos/", "en": "destinations/", "pt": "destinos/"}      # igual a CARPETA en index.html
TEXTOS_DEST = ("local pausa sigue ver_video ahora mza_rango climas paso_epoca paso_aviso sal_reserva sal_precio sal_sin sal_msg").split()


def url_destino(codigo, clave):
    return "%s/%s%s%s.html" % (SITIO, carpeta(codigo), CARPETA_DEST[codigo], clave)


def pagina_destino(codigo, clave, destinos, todos, landing, es):
    """Página de un destino: título, fechas, fotos y guía salen de su ficha (DESTINOS en index.html).
    Lo propio de ese destino, si existe, de tools/destinos/<clave>.html (dos partes: costado y ruta), .css y .js."""
    d, f, js = dic(codigo), destinos[clave], todos["js"][codigo]
    t, b = f[codigo], d["destino"]
    arriba = "../" if codigo == "es" else "../../"
    numero = re.search(r'var WHATSAPP = "(\d+)"', es).group(1)
    leer = lambda n: (DEST / n).read_text(encoding="utf-8") if (DEST / n).exists() else ""

    def trozo(h):       # traduce y ajusta las rutas de un trozo de HTML
        h = gi.subir(h, arriba)
        h = gi.traducir(h, gi.textos(gi.cargar(codigo)), codigo) if codigo != "es" else h
        return re.sub(r' data-(?:i|ia)="[^"]*"', "", h)
    propio = trozo(leer(clave + ".html"))
    costado, _, ruta = propio.partition("<!-- ruta: va debajo, a todo el ancho -->")
    costado = re.sub(r"<!-- costado.*?-->\s*", "", costado).strip()
    if not costado:     # sin nada propio, va la foto del destino
        costado = '<img class="dest__foto" src="%s%s.webp" width="1600" height="1200" fetchpriority="high" alt="%s">' % (arriba, f["foto"], E(t["alt"]))
    cabecera, menu, pie, flotantes = marco(landing, js, numero, {c: "%s%s%s%s.html" % (arriba, carpeta(c), CARPETA_DEST[c], clave) for c in CODIGOS}, pausa=True)
    fotos = guia = visor = lugares = ""
    if f.get("lugares"):
        lugares = """<section class="sec lugares" id="lugares" aria-labelledby="h-lug">
  <div class="wrap">
    <h2 id="h-lug">%s</h2>
    <p class="sub">%s</p>
    <ul class="lugares__lista">%s</ul>
  </div>
</section>""" % (E(b["lugares"]), E(b["lugares_p"]), "".join(
            '<li><svg class="ic" aria-hidden="true"><use href="#i-pin"/></svg><h3>%s</h3><p>%s</p></li>' % (E(x[codigo][0]), E(x[codigo][1])) for x in f["lugares"]))
    if f["fotos"]:
        visor = trozo(leer("visor.html"))
        fotos = """<section class="sec" id="galeria" aria-labelledby="h-gal">
  <div class="wrap">
    <h2 id="h-gal">%s</h2>
    <p class="sub">%s</p>
    <div class="galeria" id="lista-fotos"></div>
  </div>
</section>""" % (E(t["fotos_h"]), E(t["fotos_p"]))
    if f.get("guia"):
        guia = tarjeta(todos[codigo][f["guia"]], arriba).replace('<a href="', '<a href="../blog/', 1)
    contenido = f"""<a class="salta" href="#contenido">{E(todos['saltar'][codigo])}</a>
{cabecera}
{menu}
<main id="contenido">
<section class="sec mza dest" aria-labelledby="h1">
  <div class="wrap mza__cab">
    <div class="mza__txt">
      <nav class="migas" aria-label="{E(d['blog']['ruta'])}"><a href="../">{E(d['blog']['inicio'])}</a><span aria-hidden="true">/</span><a href="../#viajes">{E(b['viajes'])}</a><span aria-hidden="true">/</span><span>{E(t['nombre'])}</span></nav>
      <h1 id="h1">{E(t['titulo'])}</h1>
      <p class="sub">{E(t['intro'])}</p>
      <div class="dest__fechas" id="fechas"><span class="senal">{E(js['via_sin'])}</span><a class="btn btn--rojo" href="{E(wa(numero, js['via_msg'].replace('{d}', t['nombre'])))}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>{E(js['via_aviso'])}</a></div>
    </div>
    {costado}
  </div>
{ruta.rstrip()}
</section>
{lugares}
{fotos}
<section class="sec antes" aria-labelledby="h-antes">
  <div class="wrap antes__in">
    <div>
      <h2 id="h-antes">{E(b['antes'] if guia else b['otros'])}</h2>
      <p class="sub">{E(b['antes_p'] if guia else b['otros_p'])}</p>
      <a class="btn btn--linea" href="../#viajes"><svg class="ic" aria-hidden="true"><use href="#i-volver"/></svg>{E(b['todos'])}</a>
    </div>
    {guia}
  </div>
</section>
</main>
{pie}
{flotantes}
{visor}"""
    guion = "\n".join([
        JS_ARTICULO, "(function(){", '  "use strict";',
        "  var IDIOMA = %s, RAIZ = %s, WHATSAPP = %s;" % (json.dumps(codigo), json.dumps(arriba), json.dumps(numero)),
        "  var T = %s;" % json.dumps({k: js[k] for k in TEXTOS_DEST}, ensure_ascii=False),
        "  var DESTINO = %s, FOTOS = %s;" % (json.dumps({"nombre": t["nombre"], "salidas": f["salidas"]}, ensure_ascii=False),
                                             json.dumps([{**{k: v for k, v in x.items() if k not in CODIGOS}, codigo: x[codigo]} for x in f["fotos"]], ensure_ascii=False)),
        # el pronóstico es el mismo del inicio: se toma de index.html
        pieza(es, r"    function tipo\(c\)\{.*?\n    \}\n(?=    // En Navidad el clima)") if "pronostico(" in leer(clave + ".js") else "",
        leer("comun.js"), leer(clave + ".js"), "})();"]).replace("</", "<\\/")
    url = url_destino(codigo, clave)
    og = "%s/og/destinos/%s.jpg" % (SITIO, clave)
    empresa = {"@type": "TravelAgency", "@id": SITIO + "/#empresa", "name": CFG["nombre"], "url": SITIO + "/"}
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "TouristTrip", "name": t["titulo"], "description": t["desc"], "image": og, "url": url, "provider": empresa,
         "itinerary": {"@type": "ItemList", "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "item": {"@type": "TouristAttraction", "name": x[codigo][0]}} for i, x in enumerate(f["lugares"])]}
         if f.get("lugares") else {"@type": "Place", "name": t["nombre"] + (", " + t["pais"] if t.get("pais") else "")}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": d["blog"]["inicio"], "item": "%s/%s" % (SITIO, carpeta(codigo))},
            {"@type": "ListItem", "position": 2, "name": b["viajes"], "item": "%s/%s#viajes" % (SITIO, carpeta(codigo))},
            {"@type": "ListItem", "position": 3, "name": t["nombre"], "item": url}]}]}
    alternas = "".join('<link rel="alternate" hreflang="%s" href="%s">\n' % (c, url_destino(c, clave)) for c in CODIGOS)
    alternas += '<link rel="alternate" hreflang="x-default" href="%s">\n' % url_destino("es", clave)
    return envoltorio(d, es, arriba, contenido, titulo=t["titulo"], desc=t["desc"], url=url, alternas=alternas, og=og, og_alt=t["alt"], ld=ld,
                      tipo="website", css=leer("comun.css") + leer(clave + ".css"), js=guion)


# ── 404 ──────────────────────────────────────────────────────────────────────
def pagina_404(es):
    """GitHub Pages la muestra en cualquier dirección, por eso todas sus rutas parten desde la raíz del sitio."""
    base = urlparse(SITIO).path + "/"
    css = gi.subir(pieza(es, r'@font-face\{font-family:"Overpass".*?\n') + estilos(es).split("/* ============ Menú superior")[0], base)
    dibujo = '<svg class="logo" viewBox="0 0 1000 436" role="img" aria-label="Mark Travels"><use href="#logo"/></svg>'
    fondo = '<svg class="m m--i" viewBox="0 0 1200 481"><use href="#monte"/></svg><svg class="m m--d" viewBox="0 0 1200 481"><use href="#monte"/></svg>'
    return f"""<!DOCTYPE html>
<html lang="es-CL" data-theme="dark">
<head>
<meta charset="UTF-8">
<!-- Página generada por tools/blog_estatico.py. No editar a mano. -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Esta ruta no existe | Mark Travels</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#10161c">
<link rel="icon" href="{base}favicon.ico" sizes="48x48">
<script>{TEMA_SOL_JS}TEMA_APLICAR(document.documentElement);</script>
{pieza(es, r"<script>/[*] Sin menú contextual.*?</script>")}
<style>
{css}main{{position:relative;isolation:isolate;overflow:hidden;min-height:100dvh;display:grid;align-content:center;justify-items:center;gap:22px;text-align:center;padding:40px var(--px) 26vh;background:var(--cielo)}}
.logo{{width:clamp(170px,24vw,250px);color:var(--logo-ar)}}
h1{{font-size:clamp(2.3rem,6.4vw,4.6rem);line-height:1.02;letter-spacing:-.034em}}
main p{{max-width:44ch;color:var(--tx);font-size:1.14rem}}
.m{{position:absolute;bottom:-1px;width:clamp(560px,62vw,1100px);overflow:visible;z-index:-1}}.m--i{{right:calc(50% + 6vw);--m-c:var(--m2-c)}}.m--d{{left:calc(50% - 4vw)}}
</style>
</head>
<body>
{simbolos(es, dibujo + fondo)}
<main>
  {fondo}
  {dibujo}
  <h1 id="t">Esta ruta no existe</h1>
  <p id="p">La página que buscas cambió de lugar o ya no está.</p>
  <a class="btn btn--rojo" id="a" href="{base}">Volver al inicio</a>
</main>
<script>
(function(){{
  var m = /\\/(en|pt)\\//.exec(location.pathname), t = {{
    en: ["This route does not exist", "The page you are looking for has moved or is no longer here.", "Back to the home page"],
    pt: ["Esta rota não existe", "A página que você procura mudou de lugar ou não existe mais.", "Voltar ao início"]
  }}[m && m[1]];
  if(!t) return;
  document.documentElement.lang = m[1]; document.title = t[0] + " | Mark Travels";
  ["t", "p", "a"].forEach(function(i, n){{ document.getElementById(i).textContent = t[n]; }});
  document.getElementById("a").href += m[1] + "/";
}})();
</script>
{gi.subir(pieza(es, r'<script src="assets/vistas\.js.*?</script>'), base)}
</body>
</html>
"""


# ── sitemap, robots, llms ────────────────────────────────────────────────────
def sitemap(todos):
    hoy = dt.date.today().isoformat()
    grupos = [({c: "%s/%s" % (SITIO, carpeta(c)) for c in CODIGOS}, hoy)]
    grupos += [({c: "%s/%sblog/%s.html" % (SITIO, carpeta(c), todos[c][k]["slug"]) for c in CODIGOS}, a["fecha"]) for k, a in todos["es"].items()]
    grupos += [({c: url_destino(c, k) for c in CODIGOS}, hoy) for k in todos["destinos"]]
    filas = []
    for urls, fecha in grupos:
        alternas = "".join('\n    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (c, u) for c, u in list(urls.items()) + [("x-default", urls["es"])])
        filas += ["  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>%s\n  </url>" % (u, fecha, alternas) for u in urls.values()]
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(filas) + "\n</urlset>\n")


BOTS = ("GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot")


def robots():
    return ("User-agent: *\nAllow: /\n\n# Buscadores y asistentes de IA\n" + "".join("User-agent: %s\nAllow: /\n" % b for b in BOTS)
            + "\nSitemap: %s/sitemap.xml\n" % SITIO)


def llms(todos):
    L = CFG["llms"]
    s = ["# " + CFG["nombre"], "", "> " + L["resumen"], ""] + ["- " + x for x in L["datos"]]
    s += ["", "## Páginas principales", ""] + ["- [%s](%s/%s): %s" % (n, SITIO, r, t) for n, r, t in L["paginas"]]
    for c, titulo in (("es", "Blog"), ("en", "Blog in English"), ("pt", "Blog em português")):
        s += ["", "## " + titulo, ""] + ["- [%s](%s/%sblog/%s.html): %s" % (a["title"], SITIO, carpeta(c), a["slug"], a["resumen"]) for a in todos[c].values()]
    for c, titulo in (("es", "Viajes"), ("en", "Trips in English"), ("pt", "Viagens em português")):
        s += ["", "## " + titulo, ""] + ["- [%s](%s): %s" % (f[c]["nombre"], url_destino(c, k), f[c]["desc"]) for k, f in todos["destinos"].items()]
    return "\n".join(s) + "\n"


# ── Imágenes para compartir ──────────────────────────────────────────────────
def og_recortes(tipo, portadas):
    """Recorta cada portada a 1200x630 en og/<tipo>/. Solo rehace la imagen si la portada cambió (og/<tipo>/huellas.json)."""
    registro = RAIZ / "og" / tipo / "huellas.json"
    antes = json.loads(registro.read_text()) if registro.exists() else {}
    ahora, nuevas = {}, 0
    for nombre, archivo in portadas.items():
        salida, portada = RAIZ / "og" / tipo / (nombre + ".jpg"), RAIZ / archivo
        ahora[nombre] = hashlib.sha1(portada.read_bytes()).hexdigest()
        if salida.exists() and antes.get(nombre) == ahora[nombre]:
            continue
        from PIL import Image, ImageOps
        salida.parent.mkdir(parents=True, exist_ok=True)
        im = ImageOps.fit(Image.open(portada).convert("RGB"), (1200, 630), Image.LANCZOS)
        if tipo == "destinos":      # el recorte pierde la marca de agua de la foto: lleva la suya
            im = marca_agua.poner(im, .11)
        im.save(salida, quality=84, optimize=True, progressive=True)
        nuevas += 1
    registro.parent.mkdir(parents=True, exist_ok=True)
    registro.write_text(json.dumps(ahora, indent=0) + "\n")
    return nuevas


def og_inicio():
    """og-image.jpg de cada idioma: la escena del inicio (montañas, camino, van y emblema) a 1200x630."""
    import functools
    import http.server
    import threading
    from playwright.sync_api import sync_playwright

    class Mudo(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Mudo, directory=str(RAIZ)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        try:
            b = p.chromium.launch()
        except Exception:
            b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        for c in CODIGOS:
            pg = b.new_page(viewport={"width": 1200, "height": 630})
            pg.goto("http://127.0.0.1:%d/%sindex.html?fija=0" % (srv.server_address[1], carpeta(c)))
            pg.add_style_tag(content="""
              .nav,.flotantes,.hero__cta,.letrero,.cartel,.bus{display:none!important}
              .hero{min-height:630px!important;height:630px;--calz:112px!important;--vw:500px!important;--sw:1080px!important}
              .hero__in{width:auto!important;max-width:none!important;margin:0!important;padding:54px 64px 0!important;grid-template-columns:minmax(0,1fr) 330px!important;gap:40px!important;align-items:start!important}
              .hero h1{font-size:62px!important}.hero .sub{font-size:23px!important;max-width:34ch!important;margin-top:18px!important}
              .sello{font-size:22px!important;margin-bottom:18px!important}.sello .ic{width:28px!important;height:28px!important}
              .emblema{max-width:330px!important}.van{left:300px!important}""")
            pg.wait_for_timeout(5200)
            pg.screenshot(path=str(RAIZ / carpeta(c) / "og-image.jpg"), type="jpeg", quality=88)
            pg.close()
        b.close()
    srv.shutdown()


def letreros():
    """Letrero de la carretera: por cada destino de DESTINOS, sus puntos intermedios y sus kilómetros, desde tools/destinos/distancias.csv.
    Desde 250 km de Santiago, tres puntos en orden (separados con ">"); más cerca, uno.
    Deja el resultado en index.html (var LETREROS y el texto inicial del letrero)."""
    import csv
    ruta = RAIZ / "index.html"
    es = ruta.read_text(encoding="utf-8")
    clave = lambda x: "".join(l for l in unicodedata.normalize("NFD", x.lower()) if not unicodedata.combining(l)).strip()
    with open(RAIZ / "tools" / "destinos" / "distancias.csv", encoding="utf-8") as f:
        filas = {clave(x["nombre"]): x for x in csv.DictReader(f)}
    sale = {}
    for k, d in gi.leer_js(es, "var DESTINOS = ").items():
        for luz in ("dia", "noche"):                         # fotos del inicio: mínimo dos de día y dos de noche; con más, se turnan
            if d.get("inicio") and len(d["inicio"].get(luz, [])) < 2:
                sys.exit("Fotos del inicio de «%s»: faltan fotos de %s, el mínimo son 2 (DESTINOS, inicio)" % (d["es"]["nombre"], luz.replace("dia", "día")))
            for f in d.get("inicio", {}).get(luz, []):
                if not (RAIZ / "img" / "viajes" / (f["f"] + ".webp")).exists():
                    sys.exit("Fotos del inicio de «%s»: no existe img/viajes/%s.webp" % (d["es"]["nombre"], f["f"]))
        nombre = d.get("letrero") or d["es"]["nombre"]       # "letrero" en la ficha: solo si el viaje se llama distinto que en la lista
        x = filas.get(clave(nombre))
        v = [filas.get(clave(p)) for p in x["intermedio"].split(">")] if x and x["intermedio"] else []
        km = lambda f: int(f["kilometros_desde_santiago"])
        if x and v and all(v) and len(v) != (3 if km(x) >= 250 else 1):
            sys.exit("Letrero de la carretera: «%s» está a %d km y debe llevar %d intermedio(s) en tools/destinos/distancias.csv" % (nombre, km(x), 3 if km(x) >= 250 else 1))
        if x and v and all(v) and [km(f) for f in v + [x]] != sorted({km(f) for f in v + [x]}):
            sys.exit("Letrero de la carretera: los intermedios de «%s» no van de más cerca a más lejos de Santiago" % nombre)
        if not x or not v or not all(v):
            sys.exit("Letrero de la carretera: a «%s» le falta %s en tools/destinos/distancias.csv" % (nombre, "su punto intermedio" if x else "su fila"))
        sale[k] = [z for f in v + [x] for z in (f["nombre"], km(f))]
    js = "var LETREROS = " + json.dumps(sale, ensure_ascii=False) + ";"
    nuevo, n = re.subn(r"var LETREROS = \{.*?\};", lambda m: js, es, count=1)
    a = next(iter(sale.values()))
    nuevo, m = re.subn(r'(<div class="letrero"><span class="senal">).*?(</span></div>)', lambda g: g[1] + "<span>%s</span><b>%d</b><span>%s</span><b>%d</b>" % tuple(a[:2] + a[-2:]) + g[2], nuevo, count=1)
    if n != 1 or m != 1:
        sys.exit("Letrero de la carretera: no encontré LETREROS o el letrero en index.html")
    if nuevo != es:
        ruta.write_text(nuevo, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--og-home", action="store_true", help="rehace og-image.jpg")
    args = ap.parse_args()
    marcas = marca_agua.main({f["foto"] + ".webp" for f in gi.leer_js((RAIZ / "index.html").read_text(encoding="utf-8"), "var DESTINOS = ").values()})
    if marcas:
        print("Marca de agua nueva en %d imágenes" % marcas)
    letreros()      # antes que los idiomas: cambia index.html
    gi.main()
    es = (RAIZ / "index.html").read_text(encoding="utf-8")
    base = gi.leer_js(es, "const ARTICLES = ")
    todos = {c: gi.articulos(c, base) for c in CODIGOS}
    todos["destinos"] = gi.leer_js(es, "var DESTINOS = ")
    todos["js"] = {"es": gi.leer_js(es, "var T = "), **{c: dic(c)["js"] for c in gi.IDIOMAS}}
    todos["saltar"] = {"es": "Saltar al contenido", **{c: dic(c)["textos"]["saltar"] for c in gi.IDIOMAS}}
    for c in CODIGOS:
        fichas = {} if c == "es" else dic(c)["articulos"]
        for k, a in todos[c].items():
            a["fecha_txt"] = fecha_larga(a["fecha"]) if c == "es" else fichas[k]["fecha_txt"]
    n = 0
    for c in CODIGOS:
        landing = (RAIZ / carpeta(c) / "index.html").read_text(encoding="utf-8")
        destino = RAIZ / carpeta(c) / "blog"
        destino.mkdir(parents=True, exist_ok=True)
        vigentes = set()
        for k, a in todos[c].items():
            (destino / (a["slug"] + ".html")).write_text(pagina(c, k, todos, landing, es), encoding="utf-8")
            vigentes.add(a["slug"] + ".html")
            n += 1
        for f in destino.glob("*.html"):     # páginas de artículos que ya no existen
            if f.name not in vigentes:
                f.unlink()
    for c in CODIGOS:
        landing = (RAIZ / carpeta(c) / "index.html").read_text(encoding="utf-8")
        destino = RAIZ / carpeta(c) / CARPETA_DEST[c]
        destino.mkdir(parents=True, exist_ok=True)
        for k in todos["destinos"]:
            (destino / (k + ".html")).write_text(pagina_destino(c, k, todos["destinos"], todos, landing, es), encoding="utf-8")
        for f in destino.glob("*.html"):     # destinos que ya no existen
            if f.stem not in todos["destinos"]:
                f.unlink()
    imagenes = og_recortes("blog", {a["slug"]: a["cover"] for a in todos["es"].values()})
    imagenes += og_recortes("destinos", {k: f["foto"] + ".webp" for k, f in todos["destinos"].items()})
    if args.og_home or not all((RAIZ / carpeta(c) / "og-image.jpg").exists() for c in CODIGOS):
        og_inicio()
    (RAIZ / "404.html").write_text(pagina_404(es), encoding="utf-8")
    (RAIZ / "sitemap.xml").write_text(sitemap(todos), encoding="utf-8")
    (RAIZ / "robots.txt").write_text(robots(), encoding="utf-8")
    (RAIZ / "llms.txt").write_text(llms(todos), encoding="utf-8")
    import autoria
    import seguridad
    print("Aviso de autoría en %d archivos" % autoria.main())
    print("Regla de seguridad en %d páginas" % seguridad.main())      # siempre al final: usa la huella de cada script
    print("%d páginas de artículo, %d de destino, %d imágenes nuevas; 404, sitemap, robots y llms actualizados" % (n, 3 * len(todos["destinos"]), imagenes))


if __name__ == "__main__":
    main()
