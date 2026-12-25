# Genera la nieve acumulada de las cimas a partir de la silueta del símbolo #monte de index.html.
# Uso: python3 tools/nieve_cimas.py  -> reemplaza en index.html las dos capas de nieve del símbolo (semilla fija).
# La silueta no cambia: la nieve sigue la cresta y baja con un borde irregular y lenguas por las quebradas.
import math, random, re

P = "index.html"
s = open(P).read()
sym = re.search(r'<symbol id="monte".*?</symbol>', s, re.S)
t = sym.group(0)
d = re.findall(r' d="([^"]*)"', t)[0]
n = list(map(float, re.findall(r"-?\d+\.?\d*", d)))
pts = list(zip(n[0::2], n[1::2]))[:-2]          # sin los dos puntos de la base

def cima(x):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0 or 1)
    return None

rng = random.Random(1225)
LINEA = 172                                      # cota de nieve (y del viewBox, 0 arriba)
lenguas = [(rng.uniform(200, 1060), rng.uniform(9, 26), rng.uniform(6, 30)) for _ in range(30)]
fases = [rng.uniform(0, 6.28) for _ in range(3)]

def espesor(x, y):
    """Más nieve cuanto más alta la cresta; borde irregular con lenguas anchas por las quebradas."""
    if y >= LINEA: return 0
    e = (LINEA - y) * .5 + 3
    e += 5 * math.sin(x / 27 + fases[0]) + 3 * math.sin(x / 11 + fases[1]) + 1.5 * math.sin(x / 4.7 + fases[2])
    e += sum(a * math.exp(-((x - c) / w) ** 2) for c, w, a in lenguas) * min(1, (LINEA - y) / 40)
    return max(2, e)

xs = [x / 2 for x in range(int(pts[0][0] * 2), int(pts[-1][0] * 2))]
filas = []
for x in xs:
    y = cima(x)
    if y is None: continue
    filas.append((x, y, y + espesor(x, y)))

# suavizar el borde inferior
bs = [f[2] for f in filas]
lis = [sum(bs[max(0, i - 2):i + 3]) / len(bs[max(0, i - 2):i + 3]) for i in range(len(bs))]
filas = [(x, y, max(y, b)) for (x, y, _), b in zip(filas, lis)]

def tramos(cond):
    out, cur = [], []
    for i, f in enumerate(filas):
        if cond(i, f):
            cur.append(f)
        elif cur:
            out.append(cur); cur = []
    if cur: out.append(cur)
    return [c for c in out if len(c) > 3]

def camino(trs, abajo):
    p = []
    for tr in trs:
        arriba = " ".join("%.1f %.1f" % (x, y) for x, y, _ in tr)
        bajo = " ".join("%.1f %.1f" % (x, abajo(x, y, b)) for x, y, b in reversed(tr))
        p.append("M" + arriba + " L" + bajo + "Z")
    return "".join(p)

nieve = camino(tramos(lambda i, f: f[2] - f[1] > .6), lambda x, y, b: b)
# sombra: laderas que bajan hacia la derecha (luz desde la izquierda)
def baja(i, f):
    if f[2] - f[1] <= .6: return False
    a = filas[max(0, i - 3)][1]; c = filas[min(len(filas) - 1, i + 3)][1]
    return c - a > 1.2
sombra = camino(tramos(baja), lambda x, y, b: y + (b - y) * .92)

capas = ('<path class="m-nieve" style="fill:var(--m-nieve);opacity:var(--nieve-acu,0)" d="%s"/>'
         '<path class="m-nieve" style="fill:var(--m-nieve-s);opacity:calc(var(--nieve-acu,0) * .9)" d="%s"/>') % (nieve, sombra)
nuevo = re.sub(r'<path class="m-nieve".*?/>', "", t)
nuevo = nuevo.replace("</symbol>", capas + "</symbol>")
s = s[:sym.start()] + nuevo + s[sym.end():]
open(P, "w").write(s)
print("nieve:", len(nieve), "sombra:", len(sombra))
