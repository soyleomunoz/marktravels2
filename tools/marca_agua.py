#!/usr/bin/env python3
"""Marca de agua: el logo de Mark Travels, pequeño y tenue, en la esquina inferior derecha de cada foto.

Lo corre tools/blog_estatico.py (y la acción "Generar idiomas y blog"), así que basta subir la foto a img/viajes/.
Cada foto se marca una sola vez: queda anotado dentro del mismo archivo (campo Copyright). Si falta la versión de 800 px, la crea.
Los videos y sus portadas (<nombre>.mp4 con <nombre>.webp) no se tocan, salvo mara.webp, que también es una foto del sitio.
"""
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
COPYRIGHT, SELLO = 33432, "Mark Travels, marktravels.cl. Con marca de agua"
OPACIDAD = .35
FLOTA = ["flota-noche.webp", "flota-noche-1200.webp", "flota-dia.webp", "flota-dia-1200.webp"]
# Fotos que la galería muestra recortadas: su versión de 800 px va ya recortada (proporción y lado que se conserva), para que la marca no quede fuera
RECORTES = {"mendoza-almuerzo": (4 / 3, 0)}


def poner(im, ancho=.15, derecha=.035, abajo=.035):
    """Devuelve la foto con el logo encima. Blanco con sombra suave; sobre un fondo muy claro, oscuro."""
    from PIL import Image, ImageFilter, ImageStat
    im = im.convert("RGB")
    W, H = im.size
    w = round(W * ancho * (1 if W >= H else 1.35))        # en las verticales, un poco más grande
    logo = Image.open(RAIZ / "tools" / "marca-agua.png").convert("L")
    logo = logo.resize((w, round(w * logo.height / logo.width)), Image.LANCZOS)
    x, y = W - round(derecha * W) - w, H - round(abajo * (W if abajo < .1 else H)) - logo.height
    claro = ImageStat.Stat(im.crop((x, y, x + w, y + logo.height)).convert("L")).mean[0] > 175
    m = max(2, w // 40)
    capa = Image.new("L", im.size, 0)
    capa.paste(logo, (x, y))
    sombra = capa.filter(ImageFilter.GaussianBlur(m)).point(lambda v: round(v * .3))
    im = Image.composite(Image.new("RGB", im.size, (255, 255, 255) if claro else (0, 0, 0)), im, sombra)
    return Image.composite(Image.new("RGB", im.size, (18, 27, 35) if claro else (255, 255, 255)), im, capa.point(lambda v: round(v * OPACIDAD)))


def guardar(im, ruta):
    from PIL import Image
    ex = Image.Exif()
    ex[COPYRIGHT] = SELLO
    op = {".webp": dict(quality=86, method=6), ".png": dict(optimize=True)}.get(ruta.suffix.lower(), dict(quality=88, optimize=True, progressive=True))
    im.save(ruta, exif=ex, **op)


def marcada(ruta):
    from PIL import Image
    with Image.open(ruta) as im:
        return im.getexif().get(COPYRIGHT) == SELLO


def main(otras=()):
    try:
        from PIL import Image, ImageOps
    except ImportError:
        sys.exit("Falta Pillow para la marca de agua: pip install pillow")
    n = 0
    fotos = {f for f in (RAIZ / "img" / "viajes").iterdir() if f.suffix.lower() in (".webp", ".jpg", ".jpeg", ".png")} | {RAIZ / o for o in otras}
    for f in sorted(fotos):
        if not f.exists() or f.stem.endswith("-800") or (f.with_suffix(".mp4").exists() and f.stem != "mara"):
            continue
        chica = f.with_name(f.stem + "-800" + f.suffix)
        if marcada(f):
            continue
        with Image.open(f) as a:
            im = ImageOps.exif_transpose(a).convert("RGB")
        if f.stem != "mara":        # la chica sale de la grande antes de marcarla, y lleva su propia marca, a su escala
            c = im
            if f.stem in RECORTES:
                p, lado = RECORTES[f.stem]
                c = ImageOps.fit(im, (round(im.height * p), im.height), centering=(lado, .5))
            if c.width > 800:
                c = c.resize((800, round(c.height * 800 / c.width)), Image.LANCZOS)
            guardar(poner(c), chica)
            n += 1
        guardar(poner(im), f)
        n += 1
    for f in (RAIZ / "img" / x for x in FLOTA):      # la foto de la flota se desvanece abajo: su marca va un poco más arriba
        if f.exists() and not marcada(f):
            with Image.open(f) as a:
                guardar(poner(a, .055, .035, .125), f)
            n += 1
    return n


if __name__ == "__main__":
    print("%d imágenes con marca de agua nueva" % main())
