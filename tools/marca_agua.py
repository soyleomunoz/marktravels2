#!/usr/bin/env python3
"""Marca de agua: el logo de Mark Travels, pequeño y tenue, en la esquina inferior derecha de cada foto.

Lo corre tools/blog_estatico.py (y la acción "Generar idiomas y blog"), así que basta subir la foto a img/viajes/.
Cada foto se marca una sola vez: queda anotado dentro del mismo archivo (campo Copyright). Si falta la versión de 800 px, la crea.
Los videos de img/viajes/ (.mp4) llevan la misma marca durante todo el video, y también su portada (<nombre>.webp). Necesitan ffmpeg.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
COPYRIGHT, SELLO = 33432, "Mark Travels, marktravels.cl. Con marca de agua"
OPACIDAD = .35
OPACIDAD_VIDEO = .55     # en video el fondo cambia y tiene más detalle: con menos, no se nota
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


def videos_sin_marca():
    # El sello queda en los datos del propio video, igual que en las fotos
    return [v for v in sorted((RAIZ / "img" / "viajes").glob("*.mp4")) if SELLO.encode() not in v.read_bytes()]


def marcar_video(v, ancho=.15, borde=.035):
    """Vuelve a codificar el video con el logo encima, en el mismo lugar y tamaño que en las fotos. El sonido se copia tal cual."""
    from PIL import Image, ImageFilter
    W, H = map(int, subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                             "-of", "csv=p=0:s=x", str(v)], text=True).strip().split("x")[:2])
    w = round(W * ancho * (1 if W >= H else 1.35))
    logo = Image.open(RAIZ / "tools" / "marca-agua.png").convert("L")
    logo = logo.resize((w, round(w * logo.height / logo.width)), Image.LANCZOS)
    capa = Image.new("L", (W, H), 0)
    capa.paste(logo, (W - round(borde * W) - w, H - round(borde * W) - logo.height))
    marca = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    marca.putalpha(capa.filter(ImageFilter.GaussianBlur(max(2, w // 40))).point(lambda x: round(x * .55)))
    blanca = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    blanca.putalpha(capa.point(lambda x: round(x * OPACIDAD_VIDEO)))
    with tempfile.TemporaryDirectory() as t:
        png, sale = Path(t) / "marca.png", Path(t) / "sale.mp4"
        Image.alpha_composite(marca, blanca).save(png)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(v), "-i", str(png), "-filter_complex", "[0:v][1:v]overlay=format=auto,format=yuv420p[s]",
                        "-map", "[s]", "-map", "0:a?", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-c:a", "copy",
                        "-metadata", "copyright=" + SELLO, "-movflags", "+faststart", str(sale)], check=True)
        v.write_bytes(sale.read_bytes())


def main(otras=()):
    try:
        from PIL import Image, ImageOps
    except ImportError:
        sys.exit("Falta Pillow para la marca de agua: pip install pillow")
    n = 0
    fotos = {f for f in (RAIZ / "img" / "viajes").iterdir() if f.suffix.lower() in (".webp", ".jpg", ".jpeg", ".png")} | {RAIZ / o for o in otras}
    for f in sorted(fotos):
        if not f.exists() or f.stem.endswith("-800"):
            continue
        chica = f.with_name(f.stem + "-800" + f.suffix)
        if marcada(f):
            continue
        with Image.open(f) as a:
            im = ImageOps.exif_transpose(a).convert("RGB")
        if not f.with_suffix(".mp4").exists():        # las portadas de video no llevan versión chica; la chica sale de la grande antes de marcarla, y lleva su propia marca, a su escala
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
    for v in videos_sin_marca():
        try:
            marcar_video(v)
        except FileNotFoundError:
            sys.exit("Falta ffmpeg para poner la marca de agua en " + v.name)
        n += 1
    return n


if __name__ == "__main__":
    if "--faltan-videos" in sys.argv:       # lo usa la acción de GitHub para instalar ffmpeg solo si hace falta
        sys.exit(0 if videos_sin_marca() else 1)
    print("%d archivos con marca de agua nueva" % main())
