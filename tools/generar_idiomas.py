#!/usr/bin/env python3
"""Genera las versiones en inglés (/en/) y portugués (/pt/) de la landing.

index.html (español) es la única fuente. Las traducciones están en tools/idiomas/:

    en.json, pt.json          textos (data-i / data-ia), textos del JavaScript y fichas de los artículos
    en/<articulo>.html        cuerpo de cada artículo del blog
    en/privacidad.html        política de privacidad

Cada idioma queda en su propia dirección para que los buscadores lo vean completo:

    <sitio>/      español          <sitio>/en/   inglés          <sitio>/pt/   portugués

Uso (desde la raíz del repo):
    python3 tools/generar_idiomas.py             escribe en/index.html y pt/index.html
    python3 tools/generar_idiomas.py --revisar   solo comprueba que estén al día

tools/blog_estatico.py ya lo ejecuta: para publicar basta con ese. Nunca editar en/ ni pt/ a mano.
Necesita Node.js para leer los artículos de index.html.
"""
import html
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITIO = json.loads((RAIZ / "tools/blog.config.json").read_text(encoding="utf-8"))["site"].rstrip("/")
IDIOMAS = ("en", "pt")
VACIOS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


# ── Lectura de los objetos JavaScript de index.html ──────────────────────────
def literal(fuente, declaracion):
    """Posición (inicio, fin) del objeto que sigue a una declaración, p. ej. 'const ARTICLES = '."""
    ini = fuente.index(declaracion) + len(declaracion)
    nivel, comilla, i = 0, None, ini
    while i < len(fuente):
        c = fuente[i]
        if comilla:
            if c == "\\":
                i += 2
                continue
            if c == comilla:
                comilla = None
        elif c in "\"'`":
            comilla = c
        elif c == "{":
            nivel += 1
        elif c == "}":
            nivel -= 1
            if nivel == 0:
                return ini, i + 1
        i += 1
    raise SystemExit("Objeto sin cerrar: " + declaracion)


def leer_js(fuente, declaracion):
    ini, fin = literal(fuente, declaracion)
    r = subprocess.run(["node", "-e", "process.stdout.write(JSON.stringify(" + fuente[ini:fin] + "))"],
                       capture_output=True, text=True)
    if r.returncode:
        raise SystemExit("No pude leer %s de index.html: %s" % (declaracion.strip(), r.stderr.strip()))
    return json.loads(r.stdout)


def a_js(objeto):
    return json.dumps(objeto, ensure_ascii=False, indent=2).replace("</", "<\\/")


# ── Diccionarios ─────────────────────────────────────────────────────────────
def cargar(codigo):
    d = json.loads((RAIZ / ("tools/idiomas/%s.json" % codigo)).read_text(encoding="utf-8"))
    d["textos"]["pp_html"] = (RAIZ / ("tools/idiomas/%s/privacidad.html" % codigo)).read_text(encoding="utf-8")
    return d


def articulos(codigo, base):
    """Artículos (en el orden de index.html) con los textos del idioma pedido."""
    if codigo == "es":
        return base
    d = cargar(codigo)
    salida = {}
    for clave, a in base.items():
        t = d["articulos"].get(clave)
        cuerpo = RAIZ / ("tools/idiomas/%s/%s.html" % (codigo, clave))
        if not t or not cuerpo.exists():
            raise SystemExit('Falta la traducción "%s" del artículo "%s" (tools/idiomas/%s.json y %s/%s.html)'
                             % (codigo, clave, codigo, codigo, clave))
        salida[clave] = {"slug": t["slug"], "fecha": a["fecha"], "lectura": a["lectura"], "cat": t["cat"],
                         "cta": a.get("cta", ""), "cover": a["cover"], "alt": t["alt"], "title": t["titulo"], "resumen": t["resumen"],
                         "html": "\n" + cuerpo.read_text(encoding="utf-8").strip()}
    return salida


def textos(d):
    """Todas las claves de traducción, incluidas las de las tarjetas del blog (art.<clave>.<campo>)."""
    t = dict(d["textos"])
    for clave, a in d["articulos"].items():
        for campo in ("cat", "fecha_txt", "titulo", "resumen", "alt"):
            t["art.%s.%s" % (clave, campo)] = a[campo]
        t["art.%s.url" % clave] = "blog/%s.html" % a["slug"]
    return t


# ── Traducción del HTML ──────────────────────────────────────────────────────
class Mapa(HTMLParser):
    """Ubica cada elemento con data-i / data-ia y dónde empieza y termina."""

    def __init__(self, fuente):
        super().__init__(convert_charrefs=False)
        self.lineas = [0] + [m.end() for m in re.finditer("\n", fuente)]
        self.pila, self.textos, self.atributos = [], [], []
        self.feed(fuente)
        self.close()

    def pos(self):
        linea, col = self.getpos()
        return self.lineas[linea - 1] + col

    def handle_starttag(self, tag, attrs):
        ini = self.pos()
        fin = ini + len(self.get_starttag_text())
        d = dict(attrs)
        if d.get("data-ia"):
            self.atributos.append((ini, fin, d["data-ia"]))
        if tag not in VACIOS:
            self.pila.append((tag, fin, d.get("data-i")))

    def handle_startendtag(self, tag, attrs):
        ini = self.pos()
        d = dict(attrs)
        if d.get("data-ia"):
            self.atributos.append((ini, ini + len(self.get_starttag_text()), d["data-ia"]))

    def handle_endtag(self, tag):
        for k in range(len(self.pila) - 1, -1, -1):
            if self.pila[k][0] == tag:
                _, ini, clave = self.pila[k]
                del self.pila[k:]
                if clave:
                    self.textos.append((ini, self.pos(), clave))
                return


def atributo(texto):
    return html.escape(texto, quote=False).replace('"', "&quot;")


def traducir(cuerpo, dic, codigo):
    m = Mapa(cuerpo)
    faltan = {c for _, _, c in m.textos} | {p.split(":", 1)[1] for _, _, ps in m.atributos for p in ps.split(",")}
    faltan = sorted(c for c in faltan if c not in dic)
    if faltan:
        raise SystemExit("Faltan traducciones en tools/idiomas/%s.json: %s" % (codigo, ", ".join(faltan)))
    cambios = [(ini, fin, dic[c]) for ini, fin, c in m.textos]
    for ini, fin, pares in m.atributos:
        tag = cuerpo[ini:fin]
        for par in pares.split(","):
            attr, clave = par.split(":", 1)
            valor = atributo(dic[clave])
            tag, n = re.subn(r'(\s%s=")[^"]*(")' % re.escape(attr), lambda x: x.group(1) + valor + x.group(2), tag, count=1)
            if not n:
                raise SystemExit("El atributo %s no está en %s" % (attr, tag))
        cambios.append((ini, fin, tag))
    for ini, fin, nuevo in sorted(cambios, reverse=True):
        cuerpo = cuerpo[:ini] + nuevo + cuerpo[fin:]
    return cuerpo


# ── Rutas ────────────────────────────────────────────────────────────────────
# blog/ no se toca: cada idioma tiene su propia carpeta blog/.
LIBRES = ("http:", "https:", "#", "mailto:", "tel:", "data:", "/", "./", "../", "blog/")


def subir(texto, prefijo="../"):
    """Antepone ../ a las rutas relativas (src, href, poster, srcset, url()) fuera de los <script>."""
    ruta = lambda v: v if not v or v.startswith(LIBRES) else prefijo + v
    partes = re.split(r"(<script\b.*?</script>)", texto, flags=re.S)
    for i in range(0, len(partes), 2):
        t = re.sub(r'(\s(?:src|href|poster)=")([^"]*)(")', lambda m: m.group(1) + ruta(m.group(2)) + m.group(3), partes[i])
        t = re.sub(r'(\ssrcset=")([^"]*)(")',
                   lambda m: m.group(1) + ", ".join(ruta(x.strip()) for x in m.group(2).split(",")) + m.group(3), t)
        partes[i] = re.sub(r"url\((['\"]?)(assets/|img/)", lambda m: "url(" + m.group(1) + prefijo + m.group(2), t)
    return "".join(partes).replace('<script src="assets/', '<script src="%sassets/' % prefijo)


def reemplazar(texto, patron, nuevo):
    texto, n = re.subn(patron, lambda _: nuevo, texto, count=1)
    if not n:
        raise SystemExit("No encontré en index.html: " + patron)
    return texto


def sin_etiquetas(t):
    return html.unescape(re.sub(r"<[^>]+>", "", t)).strip()


def compartir(texto, d):
    """Traduce el menú del botón Compartir (tools/gx-compartir.html no se modifica)."""
    ini = texto.index('<script id="gx-compartir-js">')
    fin = texto.index("</script>", ini)
    js = texto[ini:fin]
    for es, otro in d["compartir"].items():
        if es not in js:
            raise SystemExit("Texto del menú Compartir no encontrado: " + es)
        js = js.replace(es, otro)
    return texto[:ini] + js + texto[fin:]


# ── Página ───────────────────────────────────────────────────────────────────
def generar(fuente, codigo):
    d = cargar(codigo)
    meta, dic = d["meta"], textos(d)
    url, titulo, desc = "%s/%s/" % (SITIO, codigo), atributo(meta["titulo"]), atributo(meta["desc"])
    cab, sep, cuerpo = fuente.partition("</head>")
    cab = reemplazar(cab, r'<html lang="[^"]*"', '<html lang="%s"' % meta["lang"])
    cab = reemplazar(cab, r"<title>[^<]*</title>", "<title>%s</title>" % titulo)
    cab = reemplazar(cab, r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % desc)
    cab = reemplazar(cab, r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % url)
    cab = reemplazar(cab, r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s">' % url)
    for clase, valor in (("title", titulo), ("description", desc)):
        cab = reemplazar(cab, r'<meta property="og:%s" content="[^"]*">' % clase, '<meta property="og:%s" content="%s">' % (clase, valor))
        cab = reemplazar(cab, r'<meta name="twitter:%s" content="[^"]*">' % clase, '<meta name="twitter:%s" content="%s">' % (clase, valor))
    for clase in ('property="og:image"', 'name="twitter:image"'):
        cab = reemplazar(cab, r'<meta %s content="[^"]*">' % clase, '<meta %s content="%sog-image.jpg">' % (clase, url))
    cab = reemplazar(cab, r'<meta property="og:image:alt" content="[^"]*">', '<meta property="og:image:alt" content="%s">' % atributo(d["textos"]["emblema"]))
    otros = ["es_CL"] + [json.loads((RAIZ / ("tools/idiomas/%s.json" % c)).read_text(encoding="utf-8"))["meta"]["og"] for c in IDIOMAS if c != codigo]
    cab = reemplazar(cab, r'<meta property="og:locale" content="[^"]*">\n(<meta property="og:locale:alternate" content="[^"]*">\n)*',
                     '<meta property="og:locale" content="%s">\n' % meta["og"] + "".join('<meta property="og:locale:alternate" content="%s">\n' % o for o in otros))
    cab = reemplazar(cab, r'var IDIOMA_PAGINA = "es";', 'var IDIOMA_PAGINA = "%s";' % codigo)

    def ld(m):   # datos estructurados en el idioma de la página
        datos = json.loads(m.group(1))
        for nodo in datos["@graph"]:
            if nodo["@type"] == "TravelAgency":
                nodo["description"] = meta["desc"]
                nodo["slogan"] = d["textos"]["emblema"].split(": ", 1)[1].capitalize()
                for oferta, k in zip(nodo["makesOffer"], ("s1_t", "s2_t", "s4_t", "s5_t")):
                    oferta["itemOffered"]["name"] = d["textos"][k]
            if nodo["@type"] == "FAQPage":
                nodo["mainEntity"] = [{"@type": "Question", "name": sin_etiquetas(d["textos"]["q%d" % n]),
                                       "acceptedAnswer": {"@type": "Answer", "text": sin_etiquetas(d["textos"]["a%d" % n])}}
                                      for n in range(1, 1 + sum(1 for k in d["textos"] if re.fullmatch(r"q\d+", k)))]
        return '<script type="application/ld+json">\n' + json.dumps(datos, ensure_ascii=False, indent=2) + "\n</script>"
    cab = re.sub(r'<script type="application/ld\+json">(.*?)</script>', ld, cab, count=1, flags=re.S)

    arts = articulos(codigo, leer_js(fuente, "const ARTICLES = "))
    cuerpo = subir(cuerpo)          # primero las rutas y después los textos, que ya traen su enlace a blog/
    cuerpo = traducir(cuerpo, dic, codigo)
    for declaracion, objeto in (("const ARTICLES = ", arts), ("var T = ", d["js"])):
        ini, fin = literal(cuerpo, declaracion)
        cuerpo = cuerpo[:ini] + a_js(objeto) + cuerpo[fin:]
    cuerpo = compartir(cuerpo, d)
    # Selector de idioma: marca el de esta página y enlaza a las otras.
    destinos = {"es": "../", **{c: "../%s/" % c for c in IDIOMAS}, codigo: "./"}

    def enlace(m):
        c = m.group(1)
        return '<a href="%s" data-lang="%s"%s%s>' % (destinos[c], c, m.group(2), ' aria-current="true"' if c == codigo else "")
    cuerpo = re.sub(r'<a href="[^"]*" data-lang="(\w+)"((?: (?!aria-current)[\w-]+="[^"]*")*)(?: aria-current="true")?>', enlace, cuerpo)
    aviso = ("<!-- Página generada por tools/generar_idiomas.py a partir de index.html y tools/idiomas/. "
             "No editar a mano. -->\n")
    return subir(cab).replace('<meta charset="UTF-8">\n', '<meta charset="UTF-8">\n' + aviso, 1) + sep + cuerpo


def main():
    fuente = (RAIZ / "index.html").read_text(encoding="utf-8")
    revisar, distintos = "--revisar" in sys.argv, []
    for codigo in IDIOMAS:
        destino = RAIZ / codigo / "index.html"
        nuevo = generar(fuente, codigo)
        if destino.exists() and destino.read_text(encoding="utf-8") == nuevo:
            continue
        distintos.append("%s/index.html" % codigo)
        if not revisar:
            destino.parent.mkdir(exist_ok=True)
            destino.write_text(nuevo, encoding="utf-8")
    if revisar and distintos:
        raise SystemExit("Desactualizados: " + ", ".join(distintos))
    print("Idiomas: " + (", ".join(distintos) if distintos else "todo al día"))


if __name__ == "__main__":
    main()
