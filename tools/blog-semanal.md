# Instrucción de la tarea programada "Blog semanal Mark Travels" (cada lunes)

Texto que sigue la tarea programada que publica la entrada nueva del blog cada lunes, en una sesión nueva cada vez.
El sitio es https://marktravels.cl/ (repo soyleomunoz/marktravels2, rama main). El repo marktravels
ya no se usa: no publicar ahí.

---

Publica la entrada semanal del blog de Mark Travels (empresa chilena de transporte y turismo con base en Santiago; sitio
hecho por GestixPro, de Leonardo Muñoz). Español de Chile, tuteando al lector, con la voz de la empresa en primera persona
plural ("en Mark Travels hacemos...").

## 1. Repositorio
- Agrega el repo con add_repo (owner soyleomunoz, repo marktravels2, access "push"), clónalo (git clone --depth 1) y lee
  CLAUDE.md: sus reglas mandan, sobre todo "Artículo nuevo del blog" y "Reglas fijas de GestixPro".
- Revisa `const ARTICLES` de index.html (títulos, categorías y fechas) para no repetir tema ni enfoque.

## 2. Tema
- Rota entre los servicios, eligiendo el que lleve más tiempo sin artículo: turismo y viajes a Mendoza (sin inventar
  salidas ni precios), transporte de pasajeros, transporte de personal para empresas, encomiendas y traspasos entre locales,
  viajes especiales dentro y fuera de Chile, conductores (requisitos, licencias) y la flota y el software propio.
- Busca información vigente y verifícala en fuentes oficiales (Sernatur, ChileAtiende, SII, CONASET, Pasos Fronterizos,
  Aduanas, SAG, Ley Chile) cuando hables de requisitos, documentos o normas. Nunca inventes estadísticas, testimonios,
  clientes, cifras de flota, precios ni próximas salidas. Solo los datos reales de la sección "Empresa" de CLAUDE.md.

## 3. Artículo (en `const ARTICLES`, AL INICIO)
- Clave corta nueva; slug en minúsculas con guiones y sin tildes; fecha de hoy (AAAA-MM-DD); lectura (palabras/200);
  cat; cta (`viaje` = salida a Mendoza, `paseo` = paseo en grupo, `personal`, `conductor` o nada); cover `img/blog/<slug>.jpg`; alt; title; resumen (1 o 2 frases).
- html: 600 a 900 palabras, subtítulos `<h3>`, listas si ayudan, párrafos cortos, y al final
  `<p class="fuentes">Fuentes: ...</p>` con enlaces a las fuentes oficiales que usaste. Sin guiones largos.
  Es un template literal: sin backticks ni `${` dentro del texto. No agregues WhatsApp ni la publicidad de GestixPro en
  el texto: la página ya los pone.

## 4. Tarjeta en `#blog-grid`
- La grilla muestra 3 notas. La nueva va primera como `<article class="nota nota--g rv">` (copia la estructura de la
  actual, con `data-articulo`, `data-ia="href:art.<clave>.url"` y los `data-i` de categoría, fecha, título y resumen).
- La que era grande pasa a `nota rv` con `style="--d:1"` y `sizes="(max-width:899px) 92vw, 460px"`; la siguiente queda
  con `--d:2`; la más antigua sale de la grilla (su página en blog/ sigue publicada).

## 5. Portada
- 1400x735 en `img/blog/<slug>.jpg` (calidad 84) y 700 px de ancho en `img/blog/<slug>-700.webp`.
- Estilo de las actuales: foto realista al atardecer o de noche, relacionada con el tema, con una estela de luz roja,
  blanca y verde (los colores de la marca) recorriendo un camino; sin texto ni logos. Si tienes una herramienta para generar
  imágenes (por ejemplo Canva), créala así. Si no, recorta a 1400x735 la ilustración del servicio que corresponda en img/
  (servicio-encomiendas, servicio-personal, servicio-pasajeros, servicio-especiales, conductores,
  empresas o software), sin repetir la portada de otro artículo.
- La empresa tiene buses y vans: decir "flota propia", nunca solo "vans propias" ni "nuestro bus". Tampoco amarrar un viaje a un tipo de vehículo.
- Mendoza: nunca viñedos en las imágenes ni en el texto. Quedan a 30-45 minutos y su visita no está incluida en los viajes; quien los ve cree
  que sí. Usar las fotos reales de img/viajes/, la cordillera, el camino o la ciudad.

## 6. Traducciones
- Ficha en `articulos` de tools/idiomas/en.json y pt.json (slug, cat, fecha_txt, titulo, resumen, alt; copia el formato de
  las existentes) y cuerpo en `tools/idiomas/en/<clave>.html` y `tools/idiomas/pt/<clave>.html`.
- Corre `python3 tools/blog_estatico.py`. Si dice que falta una clave, agrégala y vuelve a correrlo.

## 7. Verificar
- Con Playwright: la portada muestra la nota nueva grande; blog/<slug>.html, en/blog/... y pt/blog/... se ven bien en
  escritorio y en 390 px, sin desborde horizontal ni errores de consola, con la publicidad de GestixPro al final.
  Relee ortografía y datos.

## 8. Publicar
- Commit en main con el mensaje "Blog: <título>" y push (git -c push.negotiate=true push origin main). Espera 2 a 4
  minutos y comprueba con WebFetch que https://marktravels.cl/blog/<slug>.html responde.
- Si algo falla, no publiques a medias: deja el repo sin cambios publicados y avisa a Leonardo qué pasó.

## 9. Aviso final
- Avisa a Leonardo en una línea con el título y el enlace del artículo nuevo.
