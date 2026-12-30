#!/usr/bin/env python3
"""Aviso de autoría y derechos reservados en todas las páginas y en los archivos de assets/ (pedido de Leonardo, 30 dic 2026).

Lo llama tools/blog_estatico.py antes de la regla de seguridad. Si el aviso falta o cambió, lo pone; si está bien, no toca nada.
El texto completo de los derechos está en el archivo LICENSE.
"""
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TEXTO = """(c) 2026 Todos los derechos reservados. Prohibida su copia o uso sin autorización escrita.
All rights reserved. Do not copy or reuse without written permission.
Diseño y desarrollo: Leonardo Muñoz (GestixPro) https://gestixpro.cl/
Marca, fotos y videos: Mark Travels https://marktravels.cl/ Detalle: /LICENSE"""
HTML = "<!--\n%s\n-->\n" % TEXTO
CODIGO = "/*!\n%s\n*/\n" % TEXTO
VIEJO_HTML = re.compile(r"<!--\n\(c\) \d{4} Todos los derechos.*?-->\n", re.S)
VIEJO_CODIGO = re.compile(r"\A/\*!\n\(c\) \d{4} Todos los derechos.*?\*/\n", re.S)


def main():
    import seguridad
    n = 0
    for p, r in seguridad.paginas():
        antes = p.read_text(encoding="utf-8")
        nuevo, k = re.subn(r"(<head>\n)", lambda m: m.group(1) + HTML, VIEJO_HTML.sub("", antes), count=1)
        if not k:
            raise SystemExit("autoria.py: %s no tiene <head> en su propia línea" % r)
        if nuevo != antes:
            p.write_text(nuevo, encoding="utf-8")
        n += 1
    for p in sorted((RAIZ / "assets").glob("*")):
        if p.suffix in (".js", ".css"):
            antes = p.read_text(encoding="utf-8")
            nuevo = CODIGO + VIEJO_CODIGO.sub("", antes)
            if nuevo != antes:
                p.write_text(nuevo, encoding="utf-8")
            n += 1
    return n


if __name__ == "__main__":
    print("Aviso de autoría en %d archivos" % main())
