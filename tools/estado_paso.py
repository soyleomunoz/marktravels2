#!/usr/bin/env python3
"""Último aviso oficial de Argentina sobre el paso Los Libertadores (Cristo Redentor) -> assets/paso.json

Lee la página de alertas de la Comisión Nacional de Fronteras y guarda título, fecha y enlace del aviso más reciente.
Nunca deduce "abierto" o "cerrado": la web solo muestra lo que dice el aviso, con su fecha.
Si la página no se puede leer, no toca el archivo: la web deja de mostrar el aviso cuando pasa de 48 horas sin revisar.
Uso: python3 tools/estado_paso.py [archivo.html]   (con un archivo, lee ese HTML en vez de la página)
"""
import html, json, re, sys, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

SITIO = "https://www.argentina.gob.ar"
PAGINA = SITIO + "/jefatura/comision-nacional-de-fronteras/alertas-de-pasos-internacionales"
SALIDA = Path(__file__).resolve().parent.parent / "assets/paso.json"
MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()


def texto(t):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).strip()


def avisos(pagina):
    """Avisos de la página que hablan de este paso: (fecha, título, enlace), en el orden en que aparecen."""
    salida = []
    for trozo in re.split(r'(?=<a\b[^>]*href="(?:https://www\.argentina\.gob\.ar)?/noticias/)', pagina)[1:]:
        trozo = trozo.split("</a>")[0]
        ruta = re.search(r'href="(?:https://www\.argentina\.gob\.ar)?(/noticias/[a-z0-9-]+)"', trozo)
        titulo = re.search(r"<h[2-5]\b[^>]*>(.*?)</h[2-5]>", trozo, re.S)
        todo = texto(trozo)
        fecha = re.search(r"(\d{1,2}) de (%s) de (\d{4})" % "|".join(MESES), todo, re.I)
        if not (ruta and titulo and fecha) or not re.search(r"cristo redentor|libertadores", todo, re.I):
            continue
        dia = "%s-%02d-%02d" % (fecha[3], MESES.index(fecha[2].lower()) + 1, int(fecha[1]))
        salida.append((dia, texto(titulo[1])[:160].rstrip(" ."), SITIO + ruta[1]))
    return salida


def main():
    if len(sys.argv) > 1:
        pagina = Path(sys.argv[1]).read_text(encoding="utf-8")
    else:
        pedido = urllib.request.Request(PAGINA, headers={"User-Agent": "marktravels.cl (aviso del paso Los Libertadores)"})
        pagina = urllib.request.urlopen(pedido, timeout=40).read().decode("utf-8", "replace")
    lista = avisos(pagina)
    if not lista:
        raise ValueError("la página no trae avisos de este paso: puede haber cambiado su diseño")
    dia, titulo, url = max(lista, key=lambda a: a[0])  # con la misma fecha queda el primero, que es el más nuevo
    ahora = datetime.now(timezone.utc)
    nuevo = {"fecha": dia, "titulo": titulo, "url": url}
    try:
        viejo = json.loads(SALIDA.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        viejo = {}
    igual = all(viejo.get(k) == v for k, v in nuevo.items())
    if igual and ahora - datetime.fromisoformat(viejo["revisado"].replace("Z", "+00:00")) < timedelta(hours=20):
        print("Sin cambios:", dia, titulo)
        return
    nuevo["revisado"] = ahora.strftime("%Y-%m-%dT%H:%M:%SZ")
    SALIDA.write_text(json.dumps(nuevo, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("Actualizado:", dia, titulo)


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # la web sigue funcionando con los enlaces oficiales
        print("::warning::No se pudo leer el aviso del paso: %s" % e)
