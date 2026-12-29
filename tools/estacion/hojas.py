from PIL import Image, ImageEnhance
import math, os
def hoja(carpeta, n, col, w, h, sal, qm, q):
    k = Image.new('RGBA', (w * col, h * math.ceil(n / col)))
    for i in range(n):
        a = Image.open(f'/tmp/bl/{carpeta}/{i:03d}.png').convert('RGBA'); al = a.getchannel('A')
        a = ImageEnhance.Brightness(ImageEnhance.Contrast(a.convert('RGB')).enhance(1.12)).enhance(1.08); a.putalpha(al); k.paste(a, ((i % col) * w, (i // col) * h))
    k.save(f'img/estacion/{sal}.webp', quality=q, alpha_quality=88, method=6)
    k.resize((round(w * qm) * col, round(h * qm) * math.ceil(n / col)), 3).save(f'img/estacion/{sal}-m.webp', quality=q, alpha_quality=88, method=6)
if __name__ == '__main__' and not os.environ.get('SOLO_HD'):
    hoja('iss', 41, 5, 760, 420, 'estacion', .75, 74)
    hoja('as', 180, 15, 200, 232, 'astronauta', .75, 76)
print({f: os.path.getsize('img/estacion/' + f) for f in os.listdir('img/estacion')})
print({f: os.path.getsize('img/estacion/' + f) for f in os.listdir('img/estacion')})
