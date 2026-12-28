#!/usr/bin/env python3
"""Regla de seguridad (Content-Security-Policy) de todas las páginas del sitio.

El navegador solo ejecuta el código que está en esta lista y solo se comunica con las direcciones autorizadas. Si alguien
lograra meter un script ajeno en una página, el navegador lo bloquea.

- Los <script> escritos dentro de cada página se autorizan por su huella (sha256). Si cambia una letra, cambia la huella:
  por eso hay que correr tools/blog_estatico.py después de cualquier cambio (lo llama al final). La acción
  "Generar idiomas y blog" lo hace sola si alguien lo olvida.
- El puente de pagos (assets/pagos.js) y las herramientas de TRACKING (index.html) se autorizan solos cuando se completan.
- Dirección externa nueva (otra API, un mapa, un video de YouTube): agregarla en politica().
"""
import base64
import hashlib
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MARCA = re.compile(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?')
SCRIPT = re.compile(r"<script\b([^>]*)>(.*?)</script>", re.S | re.I)


def externos():
    """Direcciones que dependen de la configuración: pagos y medición."""
    script, conectar, img = [], ["https://api.met.no"], []
    api = re.search(r'^\s*api:\s*"(https://[^/"]+)', (RAIZ / "assets/pagos.js").read_text(encoding="utf-8"), re.M)
    pagos = [api.group(1)] if api else []
    t = re.search(r"TRACKING = \{(.*?)\}", (RAIZ / "index.html").read_text(encoding="utf-8"), re.S)
    if not t:
        raise SystemExit("seguridad.py: no se encontró TRACKING en index.html")
    lleno = {k for k, v in re.findall(r"""(\w+):\s*["']([^"']*)["']""", t.group(1)) if v}
    if "metaPixelId" in lleno:
        script += ["https://connect.facebook.net"]
        conectar += ["https://www.facebook.com", "https://connect.facebook.net"]
        img += ["https://www.facebook.com"]
    if lleno & {"googleTagId", "googleAdsId"}:
        google = ["https://www.googletagmanager.com", "https://*.google-analytics.com", "https://*.analytics.google.com",
                  "https://www.google.com", "https://www.google.cl", "https://*.doubleclick.net", "https://www.googleadservices.com"]
        script += ["https://www.googletagmanager.com", "https://www.googleadservices.com", "https://*.doubleclick.net"]
        conectar += google
        img += google
    return script, conectar, img, pagos


def politica(html, ruta, ext):
    script, conectar, img, pagos = ext
    if ruta.split("/")[0] in ("pagar", "pago"):     # las páginas de pago solo hablan con el puente
        script, conectar, img = [], pagos, []
    huellas = []
    for atr, cuerpo in SCRIPT.findall(html):
        if "src=" in atr or "ld+json" in atr:
            continue
        h = "'sha256-%s'" % base64.b64encode(hashlib.sha256(cuerpo.encode("utf-8")).digest()).decode()
        if h not in huellas:
            huellas.append(h)
    return "; ".join([
        "default-src 'none'",
        " ".join(["script-src 'self'"] + huellas + script),
        "style-src 'self' 'unsafe-inline'",
        " ".join(["img-src 'self' data:"] + img),
        "font-src 'self'",
        "media-src 'self'",
        "manifest-src 'self'",
        " ".join(["connect-src 'self'"] + conectar),
        "form-action 'self'",
        "base-uri 'none'",
    ])


def paginas():
    for p in sorted(RAIZ.rglob("*.html")):
        r = p.relative_to(RAIZ).as_posix()
        if not re.match(r"(tools|pagos|node_modules|\.)", r):
            yield p, r


def main():
    ext, n = externos(), 0
    for p, r in paginas():
        antes = p.read_text(encoding="utf-8")
        html = MARCA.sub("", antes)
        meta = '<meta http-equiv="Content-Security-Policy" content="%s">\n' % politica(html, r, ext)
        nuevo, k = re.subn(r'(<meta charset="[^"]*">\n)', lambda m: m.group(1) + meta, html, count=1, flags=re.I)
        if not k:
            raise SystemExit("seguridad.py: %s no tiene <meta charset> en su propia línea" % r)
        if nuevo != antes:
            p.write_text(nuevo, encoding="utf-8")
        n += 1
    return n


if __name__ == "__main__":
    print("Regla de seguridad en %d páginas" % main())
