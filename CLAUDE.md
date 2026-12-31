# Mark Travels · landing

Sitio estático (HTML, CSS y JS puros, sin frameworks) para GitHub Pages: https://marktravels.cl/
(dominio en NIC Chile, DNS en Cloudflare, archivo `CNAME`: no borrarlo). Desarrollado por GestixPro (Leonardo Muñoz). Responder y comentar en español de Chile.
Cambios puntuales, con la ubicación exacta, sin reescribir archivos completos.

## Empresa (datos reales, no inventar otros)

- Servicios: transporte de pasajeros, de personal, encomiendas y traspasos, turismo (hoy viajes a Mendoza) y viajes
  especiales o particulares dentro y fuera de Chile. Santiago, Chile.
- Registro Sernatur N° 110049. Flota propia: bus y vans (la foto de `#flota` es la real de la empresa).
- Uno de sus principales clientes: supermercados Líder (traslado de personal, encomiendas y traspasos). Solo el nombre, sin su logo.
- Software propio de gestión de transporte: versión web y app móvil para Android y iPhone.
- Recibe conductores con vehículo propio o para vehículos de la empresa.
- WhatsApp +56 9 3745 9478, vigente desde el 27 dic 2026 (`WHATSAPP` al inicio del script de index.html). Instagram https://www.instagram.com/marktravels.cl/
- Faltan para la política de privacidad: razón social, RUT, domicilio y correo. No inventarlos.
- Las imágenes de servicios, empresas, software, conductores, van, bus y portadas del blog son ilustrativas (hechas en Canva).
  Si llegan fotos o capturas reales, reemplazarlas con el mismo nombre de archivo y proporción.

## Qué se edita y qué se genera

index.html es la única fuente. Después de cualquier cambio, un solo comando:

    python3 tools/blog_estatico.py              # agrega --og-home si cambió la escena del inicio

Genera `en/`, `pt/`, `blog/`, `en/blog/`, `pt/blog/`, `og/blog/`, `404.html`, `sitemap.xml`, `robots.txt` y `llms.txt`:
**nunca editarlos a mano**. La acción "Generar idiomas y blog" hace lo mismo en cada push, por si alguien lo olvida.
Necesita Node.js (y Pillow para portadas nuevas; Playwright solo para `--og-home`).

- `tools/generar_idiomas.py`: arma /en/ y /pt/. `tools/idiomas/en.json` y `pt.json` tienen los textos (`textos`), los del
  JavaScript (`js`, igual a `var T`), las fichas de los artículos, el menú Compartir y las páginas de artículo (`blog`).
  Los cuerpos de los artículos y la política están en `tools/idiomas/en/` y `pt/`. `es.json` solo tiene lo de las páginas de artículo.
- Texto nuevo en index.html: ponerle `data-i="clave"` (o `data-ia="atributo:clave"`) y agregar la clave en en.json y pt.json.
  Si falta alguna, el comando se detiene y dice cuál.
- Las páginas de artículo y el 404 toman de index.html el menú, el pie, los íconos, los colores y los bloques de CSS por el
  nombre de su comentario (`/* ==== Menú superior ==== */`, Artículos, Blog, Pie de página, Botones flotantes): no renombrarlos.

## Artículo nuevo del blog

Cada lunes lo publica la tarea programada "Blog semanal Mark Travels", que sigue `tools/blog-semanal.md`.

1. En `const ARTICLES` de index.html, agregarlo AL INICIO (slug, fecha, lectura, cat, cta, cover, alt, title, resumen, html con
   subtítulos `<h3>` y las fuentes al final). `cta`: `viaje` (salida a Mendoza), `paseo` (paseo en grupo), `personal`, `conductor` o nada (WhatsApp).
2. Su tarjeta en `#blog-grid`: la más reciente va como `nota nota--g` (la grande) y la anterior pasa a tarjeta normal.
   La grilla muestra 3 notas: la más antigua sale de la grilla (su página sigue publicada).
3. Portada propia de 1400x735 en `img/blog/<slug>.jpg` y otra de 700 px en `img/blog/<slug>-700.webp`. Nada genérico: las
   actuales usan la estela roja, blanca y verde de la marca. Diseño editable en Canva: "Portadas del blog – Mark Travels".
4. Traducción: ficha en `articulos` de en.json y pt.json, y cuerpo en `tools/idiomas/en/<clave>.html` y `pt/<clave>.html`.
5. Correr el comando y subir todo.

## Diseño

- Referencia: el banner de la marca (emblema MARK, montañas, cintas roja, blanca y verde sobre negro azulado). El logo, las
  montañas y las cintas están trazados como SVG al inicio del body; no editar sus puntos a mano.
- Tipografía Overpass (basada en la letra de las señales de carretera), alojada en assets/fonts. Íconos: Phosphor (MIT).
- Tema con 3 opciones (pedido de Leonardo, 24 dic 2026). El botón de tema rota Real -> Claro -> Oscuro y muestra el activo
  (sol con nube, sol o luna); aviso breve al cambiar. Real (por defecto) sigue al sol de Santiago (`TEMA_SOL` en el <head>,
  sin API ni ubicación) con clima, luna y luz de amanecer/atardecer. Claro y Oscuro son fijos, como antes del clima (sin nubes,
  lluvia, relámpagos ni luz de la hora; en oscuro, estrellas y luna enteras). `mark-tema` = "light" o "dark" guarda la elección
  fija; sin valor es Real. `TEMA_APLICAR` pone data-theme y data-modo (real|claro|oscuro) en el <html>. Las páginas de artículo
  y el 404 usan la misma función (`TEMA_SOL_JS` en blog_estatico.py) y el mismo botón.
- Logo por modo: en oscuro, letras AR blancas y disco del emblema oscuro; en claro, la versión para fondo blanco: AR blancas con
  borde oscuro (--logo-borde) y disco claro con la frase en oscuro (--disco, --emb-frase).
- Clima real (pedido de Leonardo, 24 dic 2026): el inicio consulta MET Norway (gratis, sin clave) con las coordenadas de
  Santiago, sin pedir ubicación, y pone `data-clima` en `.escena`: pocas, nubes, nublado, llovizna o lluvia (despejado no
  pone nada). Nubes (símbolo `#nube`, detrás de las montañas) y lluvia (capa `.lluvia`, detrás del texto). Se guarda 3 horas
  en localStorage `mark-clima`. Si la API falla, el inicio queda como siempre. Con movimiento reducido, todo queda quieto.
  Para revisar un clima a mano: `?clima=lluvia` (o despejado, pocas, nubes, nublado, llovizna).
  Con `?pruebas=1` aparece un panel de pruebas (abajo al centro) con un botón por clima, Real (vuelve al clima real) y Día / noche;
  los enlaces internos conservan ?pruebas=1. Sin ese parámetro nadie lo ve (lo crea el JavaScript, no está en el HTML).
  También se abre y se cierra con 5 toques o clics en el logo del menú en menos de 3 s (en la portada; pedido de Leonardo, 27 dic 2026); muestra el aviso
  "Easter Egg Activado" o "Easter Egg Desactivado" y queda recordado en localStorage `mark-pruebas`. Al cerrarlo todo vuelve al clima real.
  Amanecer y atardecer (de -30 a +30 min de la salida o la puesta real): `.cielo-hora` pinta el cielo cada 20 s, de noche al naranjo
  más fuerte justo a la salida o la puesta y de ahí al cielo del otro tema (pintarHora). Estrellas y luna se apagan o aparecen con --noche;
  El paso entre oscuro y claro dura 6 s (pedido de Leonardo, 25 dic 2026), centrado en la salida o la puesta: `temaLento()` pone
  `.tema-lento` en el <html>, que anima los colores registrados con @property y funde las imágenes de día y noche de van y bus.
  La barra de desplazamiento acompaña con --barra y --barra-f (scrollbar-color).
  Color nuevo en los dos temas: sumarlo a esa lista. Los botones de tema y del panel (Día / noche, Real) siguen con el cambio corto.
  `.velo-texto` (color del tema, según --brillo) mantiene legible el texto en los tonos medios. En el panel, Amanecer y Atardecer
  reproducen la hora completa en 20 s (con movimiento reducido, solo el momento de la salida o la puesta), con cuenta regresiva de 20 a 0
  justo arriba del panel; los botones de clima no la detienen
  (Día / noche, Luna y Real sí). Con tormenta, otro contador hasta el próximo rayo al lado. Ambos iguales en claro y oscuro.
  Día / noche y Luna del panel cambian el modo solo en pantalla (window.TEMA_PRUEBA), sin guardar mark-tema. Al cerrar el panel se borran
  mark-pruebas y mark-tema, se quitan ?pruebas y ?clima de la dirección y vuelven el modo de la hora real, el clima, el viento, la luz y la luna reales.
- Cielo completo (pedido de Leonardo, 24 dic 2026): luna de noche con su fase real (cálculo local, iluminada a la izquierda al
  crecer, como se ve en Santiago); luz de amanecer y de atardecer 30 min antes y después de la salida y la puesta del sol
  (`data-luz` en `.escena`, usa `TEMA_SOL(t).ev`); relámpagos solo con tormenta eléctrica real (símbolo con "thunder" →
  `data-clima="tormenta"`, un destello cada 5 a 12 s al azar, nunca con movimiento reducido; con el panel de pruebas abierto, cuenta regresiva
  hasta el próximo rayo arriba del panel); viento real (`wind_speed_10m`) en
  `--viento`, que acelera las nubes e inclina la lluvia. El panel de pruebas suma Tormenta, Viento, Amanecer, Atardecer y Luna
  (va pasando por las fases y vuelve a la real).
- Noche (pedido de Leonardo, 24 dic 2026): en modo oscuro, `svg.estrellas` (190 puntos en tres grupos que titilan a
  distinto ritmo) en la parte alta del cielo, detrás de nubes, montañas y texto; más tenues detrás del texto y con cielo
  cubierto. Quietas con movimiento reducido. No existe en modo claro.
- Colores por modo en `[data-theme="dark"]` y `[data-theme="light"]`. Rojo solo para acciones; verde de señal
  (`--senal`) para la "señal de ruta", que se repite en el sitio. Contraste AA en los dos modos.
- Formas: botones redondeados completos, tarjetas 22px, campos 12px, señales 10px.
- Inicio: van en marcha con ruedas, luces y estela; montañas y barandas a distintas velocidades; bus que cruza y letrero.
  Se detiene fuera de pantalla y queda quieto con `prefers-reduced-motion`.
- `#flota` en celular (pedido de Leonardo, 24 dic 2026): la foto, más ancha que la pantalla, se recorre sola de izquierda a
  derecha y vuelve (34 px/s, pausa de 1,8 s en cada extremo) solo mientras se ve (IntersectionObserver + requestAnimationFrame).
  Si la persona la arrastra, se pausa y sigue 3 s después. Con movimiento reducido queda centrada. En computador no se mueve.
- `#mendoza`: la van recorre el perfil de altura según el scroll y gira hacia Santiago cuando se sube (`P` = kilómetro y altitud aproximada).
- Celular (760 px o menos, pedido de Leonardo, 23 dic 2026): WhatsApp, "Desarrollado por GestixPro" y subir no se ven en el
  inicio (clase `en-inicio` en <html>, puesta en el <head>); aparecen cuando `#servicios` llega al 65 % de la pantalla y se
  ocultan al volver arriba. El botón de modo claro u oscuro va en el menú superior también en celular (bajo 380 px se achican
  logo, idiomas y botones para que quepan).
- Sin listeners de scroll: todo con IntersectionObserver. Los hover solo con mouse. Sin guiones largos en los textos.
- El punto medio va como `<span class="pto">·</span>`: en Overpass ese signo no tiene ancho propio.

## Reglas fijas de GestixPro

- Cada artículo termina con la publicidad de GestixPro, con su propio WhatsApp (`GX_WHATSAPP` = 56975233425), nunca el del
  cliente. Sus clics no cuentan como eventos de medición.
- Botón Compartir solo dentro del artículo, nunca en las tarjetas. El bloque "GestixPro · Compartir" es estándar: no modificarlo.
- Clic derecho bloqueado y sin desplazamiento horizontal en todas las páginas. Crédito de GestixPro en la última fila del pie.

## Publicidad y medición

`TRACKING` al inicio del script: vacío (no se carga nada ni aparece el aviso de cookies). Con IDs, aparece el aviso, nada se
carga antes de "Aceptar" y la política muestra la versión que corresponde.

## Dominio (marktravels.cl, comprado el 26 dic 2026)

- DNS en Cloudflare, sin proxy (nube gris): 4 registros A en `@` (185.199.108.153 a 185.199.111.153) y CNAME `www` a `soyleomunoz.github.io`.
- Todas las URL absolutas salen del `<head>` de index.html y de `site` en tools/blog.config.json.
- IndexNow (`tools/indexnow.py`, su acción y la clave `<32 hex>.txt` de la raíz) corre en cada push. No borrar la clave.

- Nieve (pedido de Leonardo, 24 dic 2026): `data-clima="nieve"` con símbolos "snow" o "sleet"; copos que caen inclinados según el
  viento, con cielo cubierto; botón Nieve en el panel y ?clima=nieve.
- Celular en horizontal (pedido de Leonardo, 24 dic 2026): `(max-height:500px) and (pointer:coarse)` cuenta como celular: flotantes
  ocultos en el inicio y panel de pruebas completo en varias filas. El panel nunca es un carrusel de una línea, tampoco en computador.
- Viento visible con cielo despejado (pedido de Leonardo, 24 dic 2026): desde un factor de 1,3 (unos 9 km/h) el hero lleva `data-rafaga`:
  hojas y polvo (`.rafagas`) cruzan sobre la carretera, más rápido con más viento, y las aves del emblema se mecen (aves-viento).
  Sin efecto en Claro u Oscuro fijos ni con movimiento reducido.
- Panel de pruebas con Real activo: además de Real quedan marcados, con el relleno normal, el clima, el viento y la luz reales del momento,
  cuando el dato ya llegó; se actualiza cada 2 s y al llegar el clima. Apretar Real borra toda elección manual (tema, luz, clima, viento,
  luna), detiene reproducciones y contadores y aplica la hora real (tema de día o de noche según el sol).
- Aves (pedido de Leonardo, 24 dic 2026): en claro las aves del emblema van oscuras (--emb-ave) para verse sobre el disco claro.
  Solo existen las aves del logo: las dos sueltas que había en celular se quitaron (pedido de Leonardo, 27 dic 2026). No volver a agregarlas.
- Panel: la luna manual solo existe de noche. Al pasar a día con Día / noche o con Real, Luna se desmarca y vuelve la luna real; Luna de día pasa a noche.
- Luna (pedido de Leonardo, 24 dic 2026): más grande (computador clamp(80px,7.2vw,116px) al 51%, celular 68px); z-index 2, sobre las nubes. En celular
  vertical va arriba a la derecha; en horizontal va al 38% desde la derecha, lejos de la cinta. Nada del contenido debe taparla.
- Panel de pruebas, botón Aplicar con visto (pedido de Leonardo, 24 dic 2026): a la derecha, a la altura de los contadores. Oculta el panel y deja
  aplicado lo elegido (window.PRUEBA_FIJADA). Con eso activo, el botón de tema del menú no rota el modo: vuelve todo a lo real (evento
  mt-volver-real). Reabrir el panel con 5 toques en el logo también sirve, y ahí Real vuelve a lo real. Recargar la página vuelve a lo real.
- Aviso de tema: al elegir Real dice solo "Tema real: según la hora y el clima". El segundo mensaje con la hora ("Anochece a las" o "Amanece a las") se quitó
  en la portada y en el blog (pedido de Leonardo, 27 dic 2026). No volver a agregarlo.
- La lluvia y la nieve ya no se mueven al inclinar el celular (pedido de Leonardo, 27 dic 2026): se quitaron el botón de visitantes, el del panel y el uso del sensor.
  Solo el viento las inclina. No volver a agregarlo.
- Nieve acumulada en las cimas (pedido de Leonardo, 25 dic 2026): con clima nieve (real o del panel) las dos cordilleras muestran nieve en las puntas, que aparece y se va en 2,4 s. Son dos capas del símbolo #monte (nieve y sombra) generadas por tools/nieve_cimas.py desde la silueta, sin cambiarla; colores --m-nieve y --m-nieve-s por tema.
- Botón flotante "Desarrollado por GestixPro" (pedido de Leonardo, 25 dic 2026): en escritorio visible siempre; en celular oculto solo en el inicio y visible en el resto. Ya no se aparta al ver los botones de enviar.
- Eventos Navidad y Año nuevo (pedido de Leonardo, 27 dic 2026): se activan solos todos los años con la fecha de Chile (`eventoPorFecha()` en index.html):
  solo la noche antes, durante y la noche después: Navidad desde el atardecer del 24 hasta el amanecer del 27 de diciembre (noches del 24, 25 y 26) y Año nuevo
  desde el atardecer del 31 hasta el amanecer del 3 de enero (noches del 31, 1 y 2). El contador del 31 parte también al atardecer. `ponerEvento()` crea los elementos y pone `data-evento` en `.escena`;
  fuera de fecha no se crea nada ni se descargan sus imágenes (`img/eventos/`, recortes de Canva: diseño "Navidad (recortes) – Mark Travels").
  Navidad: Viejo Pascuero en trineo con renos (`.trineo`, solo escritorio, desde 861 px; pasa cerca bajo los botones y por detrás del emblema, y vuelve pequeño a lo
  lejos), la nieve que ya existía (reemplaza al clima real mientras dura), árboles en el camino, letrero "¡Feliz Navidad!" y van con árbol y regalos en el techo,
  corona y luces. Año nuevo: fuegos artificiales en canvas (`lanzarFuegos()`, detrás de las montañas, baja la cantidad si el equipo va lento), globos y luces doradas
  en la van y letrero "Próximo destino 2027". El 31 de diciembre, contador (`contar()`) hasta la medianoche de Chile; al llegar a cero, ráfaga de 45 s y "¡Feliz 2027!",
  que queda hasta que termina el evento. El año se calcula solo. Textos en ES/EN/PT en `EV_T`.
  Panel: botones "Navidad" y "Año nuevo" (este pone la noche y una muestra del contador de 20 s); otro toque o Real los quita. También ?evento=navidad o nuevo.
  Con movimiento reducido todo queda quieto.
- Eventos solo de noche (pedido de Leonardo, 27 dic 2026): `actualizarFiesta()` pone `--fiesta` en `.escena`: 0 de día, 1 de noche, y entre medio durante la hora
  rojiza (sube al atardecer, baja al amanecer). Cada adorno parte en su `--desde`: luces, corona, carga o globos, árboles, fuegos y trineo; la nieve desde 0,3. De día, en el tema Real,
  solo se ve el saludo (y el contador el 31). Con Claro u Oscuro fijos (botón del menú) no se muestra nada de la festividad, tampoco el saludo. El letrero cambia de texto fuera de pantalla (`cambiarSenal`).
  Panel: Navidad enciende noche, nieve y pocas nubes (quedan marcados Nieve y Pocas nubes); Año nuevo, noche y despejado. Con uno encendido, los demás botones quedan bloqueados, menos Real y la otra festividad: se puede pasar directo de Navidad a Año nuevo y al revés. Real, u otro toque en el
  mismo botón, deja el clima y la hora del momento sin la festividad (`volverReal("")`) y marca el clima actual, por ejemplo Despejado. El evento de la fecha vuelve al cerrar el panel o recargar. Anochecer permite ver la aparición gradual en 20 s.
  No correr `--og-home` en fechas de evento: la imagen para compartir saldría con los adornos.
- Saludo con el logo (pedido de Leonardo, 27 dic 2026): "Feliz Navidad te desea" o "Feliz Año Nuevo te desea" (EN "Happy New Year from", PT "Feliz Ano Novo da") seguido del logo circular del inicio (`EV_T.desea`; EN "Merry Christmas from",
  PT "Feliz Natal da"). Va en arco alrededor del disco (`.saludo-arco`, dentro del emblema), en computador y también en celular (pedido de Leonardo, 27 dic 2026):
  ahí la letra se calcula en `arco()` (--arco, 15 a 17 px reales) y el logo se corre 15 px para que quepa.
- Cambios graduales (pedido de Leonardo, 27 dic 2026): nada aparece ni desaparece de golpe. Las capas del clima (nubes, lluvia, nieve, cielo gris, luna y estrellas) se funden en
  1,8 s con `transition` de display (`allow-discrete`) y `@starting-style`. Al quitar o cambiar un evento, sus elementos pasan a `.ev-sale`, se desvanecen y se borran a los 1,9 s (los fuegos
  dejan de lanzarse y terminan, el contador se pliega). Desde el panel, encender o quitar un evento cambia entre día y noche con `temaLento` (6 s).
  El velo que baja las cimas nevadas detrás del texto es `.escena::before`. `data-nieve-evento` en `.escena` = nieve de Navidad: solo 2 nubes, luna y estrellas visibles.
- Panel de pruebas agrupado (pedido de Leonardo, 27 dic 2026; reemplaza la fila única de botones que describen las notas anteriores): cuatro botones fijos, Real, Hora, Clima y
  Festividades, más una X para cerrar. Los tres últimos muestran lo que está puesto ("Clima: Lluvia") y abren su grupo encima, uno a la vez; el grupo no se cierra al elegir.
  Hora: Día, Noche, Amanecer, Anochecer y fases de la luna. Clima: una opción, y aparte el interruptor que se suma (Viento).
  Con una festividad encendida se bloquean Hora y Clima y muestran lo que ella fija; Real y Festividades siguen activos. Relleno en la barra = elegido a mano.
  Festividad nueva: sumarla en `FECHAS` (panelPruebas: mes y día en que parte, clave y nombre) y en `ponerEvento()`. Los botones van siempre
  por fecha del año y se ordenan solos: Fiestas Patrias, Navidad, Año nuevo (pedido de Leonardo, 27 dic 2026). Aplicar y los contadores se ubican solos sobre el panel (ResizeObserver).
- Fiestas Patrias (pedido de Leonardo, 27 dic 2026): `evento = "patrias"`, todos los años del 11 al 26 de septiembre (una semana antes del 18 y una después del 19; pedido de la reunión del 27 dic, Leonardo dijo "Sí, hazlos" el 28 dic), días completos
  con la fecha de Chile, de día y de noche (`--fiesta` siempre en 1) y con cualquier clima. Solo en el tema Real; con Claro u Oscuro fijos no se muestra.
  Elementos: fonda, pareja de cueca (`.cueca`, dos imágenes que bailan; solo en computador, no en celular: pedido de Leonardo, 27 dic 2026) y dos banderas chilenas que flamean (`mastil()`, 16 franjas de un SVG; estrella y cuartel azul al lado del mástil)
  al borde del camino; volantines en el cielo (`volantines()`, SVG; solo 2 y grandes, en computador y en celular, más rápidos con viento, ocultos con tormenta); van con banderines (`banderines()`, con
  ampolletas encendidas de noche) y carga en el techo; letrero "¡Felices Fiestas Patrias!" y saludo "Felices Fiestas Patrias te desea" (EV_T, ES/EN/PT). Sin alcohol: es una empresa de transporte.
  Imágenes en `img/eventos/` (fonda, huaso, china, carga-patrias), hechas en Canva: diseño "Eventos (recortes) – Mark Travels", página 2 (antes "Navidad (recortes)").
  Panel: Festividades > Fiestas Patrias no bloquea Hora ni Clima; si se viene de Navidad o Año nuevo, parte con la hora y el clima del momento. También ?evento=patrias.
- Inicio en celular vertical, justo al alto visible (pedido de Leonardo, 27 dic 2026): la van y el camino se ven completos y la base del camino coincide con el borde de abajo del navegador.
  Chrome en iPhone cuenta en vh y dvh lo que tapan sus barras, así que `AJUSTAR_INICIO()` (script justo después de `</section>` del inicio) mide el alto real, lo pone en `--alto`, elige
  `data-ajuste` en `.hero` (0 holgado a 4 pantallas muy bajas: emblema, textos y botones más compactos; los dos botones del inicio van siempre en una sola línea en celular) y calcula `--vw` para que la van quepa bajo los botones.
  Solo con ancho de hasta 860 px y pantalla vertical. No crece al esconderse las barras, para que nada salte. Se vuelve a llamar al cambiar la festividad o el contador. En celular no usar vh en el inicio: usar var(--alto).
- Estrella fugaz (pedido de Leonardo, 27 dic 2026): `.fugaz` en `.escena`, solo con el tema Real, de noche y despejado (sin `data-clima`). Cruza toda la pantalla de derecha a
  izquierda, detrás de montañas, logo y texto (`revisarFugaz()`, `lanzarFugaz()`). Con el panel de pruebas abierto, contador "Próxima estrella fugaz" en el
  mismo lugar que el del rayo. Nunca con movimiento reducido, con Claro u Oscuro fijos ni con otro clima.
- Estrella fugaz, mejoras (pedido de Leonardo, 27 dic 2026; reemplaza el ritmo de la nota anterior): `lanzarFugaz()` crea cada estrella (tenue, mediana o grande, estela verdosa o celeste,
  siempre de derecha a izquierda; un tercio de las tenues y medianas es corta e inclinada), con destello final y la estela que queda un instante. Visitantes: la primera a los 5 s y
  después cada 20 a 45 s. Con el panel abierto, cada 8 a 20 s. Lluvia de estrellas todos los años (`hayLluvia()`: 4 al 7 de mayo y 12 al 15 de diciembre): cada 4 a 9 s, a veces de a dos,
  y una ráfaga de 4 o 5 seguidas cerca de una vez por minuto (`rafagaFugaz()`; con la lluvia activa, "Lanzar ahora" lanza una ráfaga);
  se prueba en Clima > Sumar > Lluvia de estrellas (solo de noche y despejado).
- Contadores del rayo y de la estrella: botón "Lanzar ahora" (pedido de Leonardo, 27 dic 2026); la estrella sale mediana o grande y el contador parte de nuevo. Los rayos, de a uno.
- Menú de prueba semitransparente (pedido de Leonardo, 27 dic 2026): con el mouse fuera (clase `tenue`) baja la opacidad del menú, Aplicar y los contadores; encima, completo. En celular, al tocar
  fuera o 5 s después del último toque. El pincho (Phosphor push-pin), al lado de la X, lo fija siempre visible y queda en localStorage `mark-panel-fijo`.
- Aurora boreal (pedido de Leonardo, 27 dic 2026): clima "Aurora boreal" solo en el menú de prueba (Clima), porque en Chile no se ven: el clima real nunca la pone. `aurora()` crea un lienzo
  chico con tres cortinas que ondulan (unos 30 cuadros por segundo, se detiene fuera de pantalla, quieta con movimiento reducido) sobre las estrellas y detrás de luna, montañas y texto; más suave
  detrás del titular. Elegirla de día pasa a la noche; pasar a Día la quita. Se combina con estrellas fugaces, lluvia de estrellas, viento y fases de la luna.
- Fuente del clima: MET Norway, api.met.no (cambio del 27 dic 2026). Open-Meteo se quitó porque su plan gratis no permite uso comercial: no volver a usarlo. `pronostico()` guarda el pronóstico
  hora por hora 3 horas en localStorage (mínimo que piden) y toma la hora actual. Hay que citar la fuente: enlace en `#mza-clima` y en la política de privacidad (es, en, pt).
- Clima en Mendoza (pedido de Leonardo, 27 dic 2026): tarjeta `#mza-clima` (`.clima`) al costado derecho del texto y sobre el gráfico; en celular, bajo el botón. Temperatura y estado de ahora,
  máxima y mínima de las próximas 24 horas y pronóstico cada 3 horas. El fondo cambia (`data-cielo`: vacío = día, noche, gris, gris-noche). Íconos a color Meteocons (MIT) en `img/clima/`, solo los del
  estado del tiempo que muestra. Se pide al acercarse a la sección; si falla, no aparece. Textos `ahora`, `mza_rango` y `climas` en T.
- Botón de pausa `#pausa` (pedido de Leonardo, 27 dic 2026): sobre "Desarrollado por GestixPro". En celular, en el inicio, ocupa el lugar de ese sello (ahí está oculto). Clase `pausa` en <html>,
  localStorage `mark-pausa`; el CSS detiene `.escena` y la van de Mendoza (menos `.van__llega`, la entrada de la van) y los lienzos, estrellas, rayos y foto de la flota preguntan con `parado()`.
  Animación infinita nueva con JavaScript: preguntar también con `parado()`. No se muestra con movimiento reducido.
- Festividades que venden (pedido de Leonardo, 27 dic 2026): línea `.ev-venta` con enlace a cotizar (EV_T.venta, ES/EN/PT); elige Especiales y deja el motivo en Detalles. En celular reemplaza
  la bajada del inicio mientras dura. Festividad nueva: agregar también su texto en `venta`.
- Menú de prueba en archivo aparte (pedido de Leonardo, 27 dic 2026): `assets/panel-pruebas.js` y `.css`, que descarga `abrirPanel()` solo al abrirlo. `panelPruebas()` ya no existe en index.html.
  El panel usa las variables del clima con `K.` (lista en `abrirPanel()`); si necesita otra, sumarla ahí. Al cambiar esos archivos, subir `V` en `abrirPanel()`.
- Rendimiento en celular (27 dic 2026): nieve con caída y vaivén en una sola animación (dos anidadas pasaban al procesador), fuegos a 30 cuadros por segundo con estela más simple, aurora a 20.
- Menú de prueba, submenús (pedido de Leonardo, 27 dic 2026; cambia lo anterior): al elegir una opción de Hora, Clima o Festividades el submenú se cierra, y para elegir otra hay que volver a abrirlo.
  Real siempre lo cierra. Viento y Lluvia de estrellas (se suman) lo dejan abierto. Al ponerse transparente el menú, el submenú se esconde (`plegado`) y reaparece tal como estaba al volver.
  Aplicar es un ícono verde (`.pruebas__ok`) dentro de la barra, a la derecha del pincho y la X; ya no flota aparte.
- Sin estrellas fugaces en Año nuevo (pedido de Leonardo, 27 dic 2026): `revisarFugaz()` las apaga con `evento === "nuevo"`.
- Festividades sin mezclas (pedido de Leonardo, 27 dic 2026; cambia lo anterior): elegir una festividad quita todo lo que se estaba probando. Fiestas Patrias sigue de día o de noche, según lo que se
  estaba viendo (pedido de Leonardo, 27 dic 2026), con el clima real (después se pueden cambiar); Navidad, noche con nieve; Año nuevo, noche despejada. Aurora boreal y Lluvia de estrellas nunca van con una festividad: al elegirlas, la festividad se quita.
- Viento en dos botones (pedido de Leonardo, 27 dic 2026): Viento suave (14 km/h) y Viento fuerte (45), uno a la vez; tocar el que está marcado lo apaga y queda sin viento (vientoMano "nada"); Real devuelve el del momento. Siempre queda marcado el que está soplando:
  suave desde unos 9 km/h (cuando se empieza a ver) y fuerte desde 20; bajo eso, ninguno. `nivelViento()` en panel-pruebas.js.
- Barra del menú de prueba en tres secciones (pedido de Leonardo, 27 dic 2026): pincho y mover | Real, Hora, Clima y Festividades | cerrar y aplicar, separadas por una línea vertical. Con Mover se arrastra
  (o con las flechas del teclado) y se recuerda en localStorage `mark-panel-pos`; aparece "Volver a su lugar" solo cuando no está en su posición original. En la mitad de arriba de la pantalla
  el submenú y los contadores se abren hacia abajo (`abajo`). En celular (560 px o menos) la barra va en dos filas.
- Menú de prueba recién abierto (pedido de Leonardo, 27 dic 2026): queda visible siempre, aunque el mouse esté fuera, hasta elegir la primera opción (`usado`). Abrir un submenú, mover la barra
  o Lanzar ahora no cuentan. Vale cada vez que se abre.
- Menú de prueba solo en la sección principal (pedido de Leonardo, 27 dic 2026): sin `en-inicio` en <html> (al llegar a Servicios) el menú y los contadores se esconden por completo; al volver aparecen como estaban.
- Contadores (pedido de Leonardo, 27 dic 2026): el botón se llama "Lanzar". La estrella fugaz suma "Cancelar", que la apaga en el clima que se está viendo (`fugazNo`) y quita la Lluvia de estrellas; vuelve al
  elegir un clima, Real o Lluvia de estrellas, o al cerrar el menú. La tormenta no lo lleva: siempre hay rayos.
- Estrella fugaz y Lluvia de estrellas en Clima > Sumar (pedido de Leonardo, 27 dic 2026): una u otra, nunca juntas; otro toque la apaga. Solo de noche y despejado (o con aurora): si no, se ven atenuadas y al tocarlas
  aparece el aviso "Solo de noche y despejado". La estrella fugaz viene activada cuando se dan las condiciones y vuelve al elegir hora, clima o Real. `lluviaMano`: null = según la fecha.
- Clima > Sumar, ajustes (pedido de Leonardo, 27 dic 2026): tocar cualquier opción activa la apaga. Con aurora boreal las estrellas vienen apagadas y se pueden sumar. Con Lluvia de estrellas el contador dice
  "Próxima lluvia de estrellas" y cuenta hasta la próxima ráfaga (`rafagaProx`): con el menú abierto, cada 18 a 30 s; para visitantes, cerca de una vez por minuto.
- Rayos (pedido de Leonardo, 27 dic 2026): `destello()` los pone en cualquier parte del ancho del inicio, lejos del anterior, con inclinación y largo distintos, hacia un lado o hacia el otro.
- Volantines (pedido de Leonardo, 27 dic 2026): siempre por delante de las montañas (z-index 3, justo antes de `.letrero`), detrás del camino, la van y el texto.
- Teclado en el menú de prueba (pedido de Leonardo, 27 dic 2026): Esc desactiva el Easter Egg (antes solo cerraba el submenú) y Enter confirma lo elegido y cierra, igual que el visto verde. Solo con el menú a la vista;
  no actúan al escribir en un campo ni con una ventana abierta. Si se llegó a un botón con Tab, Enter aprieta ese botón.
- Nombre del menú (pedido de Leonardo, 27 dic 2026): el menú de prueba, panel de pruebas o modo clima de estas notas se llama **Easter Egg**. Usar siempre ese nombre al hablar con Leonardo y en los textos del sitio.
- Botón de tema y Easter Egg (pedido de Leonardo, 27 dic 2026): el botón de tema tiene prioridad. Con el Easter Egg abierto, apretarlo lo desactiva, borra lo elegido (hora, clima, viento, estrellas, luna, festividad)
  y pasa al tema que sigue (Claro). Si ya se había confirmado con el visto o Enter, vuelve todo a Real, como antes.
- Huevos de Pascua (pedido de Leonardo, 27 dic 2026): dos huevos pequeños (`.huevos`, rojo y verde, dentro de `.nav__logo`) a la derecha del logo mientras el Easter Egg está activo y a la vista; se van al cerrarlo o confirmarlo.
  Van con posición absoluta para no mover el menú; en los anchos donde el selector de idioma queda pegado al logo, van uno sobre el otro. Están en assets/panel-pruebas.js y .css.
- San Valentín (pedido de Leonardo, 27 dic 2026, idea de Marco): `evento = "valentin"`, todos los años del 13 al 15 de febrero, días completos con la fecha de Chile, de día y de noche (`diaYNoche()`, igual que Fiestas Patrias)
  y con cualquier clima. Globos de corazón detrás de la van, flores y regalos en el techo, luces rojas y rosadas, corazones que suben por el cielo (`corazones()`), letrero y saludo (ES/EN/PT).
  Imágenes `globos-corazon.webp` y `carga-valentin.webp`, hechas en Canva ("Eventos (recortes) – Mark Travels", página 4). También ?evento=valentin.
- Enlace de las festividades (pedido de Leonardo, 27 dic 2026, idea de Marco): dice "Reserva ahora" (EN "Book now", PT "Reserve agora") en todas. No nombrar la van: el viaje puede ser en van, bus u otro vehículo.
- Enfoque en turismo (pedido de Leonardo, 27 dic 2026, idea de Marco; publicado el 27 dic 2026): la portada vende salidas con fecha y el arriendo del bus; empresas, encomiendas y conductores van más abajo.
  (Salidas y fotos: ver "Viajes y destinos" al final.)
  Tarjeta del clima: dos lugares, Mendoza y Paso Los Libertadores (`LUGARES`); muestra el tiempo, no si el paso está abierto. Fotos de destinos hechas en Canva ("Imágenes del sitio – Mark Travels", páginas 11 a 14).
- Salidas y fotos: agregar solo fechas confirmadas por Mark Travels y fotos reales.
- Galería real (28 dic 2026): viaje a Mendoza del 5 dic 2026, fotos y videos que entregó Leonardo; confirmó que todos aceptaron salir. En `img/viajes/`. Tocar una foto o el video lo abre en grande (`#visor`): se pasa al siguiente en la misma ventana con flechas, teclado o deslizando, y el video va completo y con sonido (`termas-completo.mp4`; pedido de Leonardo, 28 dic 2026).
  `termas.mp4` es la muestra de la cuadrícula: sin sonido (los navegadores no dejan partir solo con sonido) y solo mientras se ve. `mara.mp4` (guía coordinadora) es un recorte: se sacó la parte que anunciaba el viaje del 5 de diciembre como futuro.
- Niños en las fotos (pedido de Leonardo, 28 dic 2026): sus caras van siempre difuminadas, también las de niños ajenos al grupo que salen al fondo. Revisar cada foto nueva antes de publicarla.
- Estado del paso Los Libertadores (pedido de Leonardo, 28 dic 2026): en la tarjeta `#mza-clima`, botón "¿Está abierto el paso a Mendoza?" y pestaña del paso. **La web nunca dice "abierto" o "cerrado" por su cuenta**:
  no hay un dato oficial en tiempo real y un error pondría en riesgo a alguien. Muestra la época del año (`T.paso_epoca`), el último aviso oficial de Argentina con su fecha y los canales oficiales de Chile (WhatsApp y X de la
  Unidad de Pasos Fronterizos). El aviso sale de `assets/paso.json`, que actualiza cada 2 horas la acción "Aviso del paso Los Libertadores" (`tools/estado_paso.py`): no editarlo a mano. Si pasa 48 horas sin revisar, no se muestra;
  un aviso que no es de cierre deja de mostrarse a las 3 semanas. Si falla el clima, la tarjeta aparece igual con la información del paso.
- Camino del inicio en fila (pedido de Leonardo, 28 dic 2026): lo que pasa de derecha a izquierda (adornos de la festividad, letrero y bus) nunca se encima. `enFila()` les da el turno cada 200 ms: agrega `.al-paso` al
  siguiente solo si hay espacio con todos los que van en pantalla; el bus, más rápido, sale solo si no alcanza a nadie. Orden = el del HTML. Elemento nuevo del camino: sumarlo al selector de `enFila()` y no darle animación ni retraso propios.
- Viajes y destinos (pedido de Leonardo, 28 dic 2026): Mendoza dejó de ocupar la portada y es un viaje más. La portada tiene una sola sección `#viajes`, con una tarjeta por destino y la de proponer otro; el resto va en la
  página del destino (`destinos/<clave>.html`, `en/destinations/`, `pt/destinos/`), que arma `pagina_destino()` en tools/blog_estatico.py. Mara (`#guia`) quedó en la portada, porque acompaña todos los viajes.
  Destino nuevo: una ficha en `DESTINOS` (index.html, con los textos en es, en y pt), su foto `<foto>.webp` (1600 px) y `<foto>-800.webp`, y correr el comando. Sin fecha, la tarjeta ofrece "Avísenme"; con fecha en `salidas`, "Reserva ahora".
  Solo destinos y fechas confirmados: Brasil y otros van como opción para proponer, no como viaje. Desde 4 destinos aparece solo el filtro En Chile / Fuera de Chile.
  Lo común a todas las páginas está en tools/destinos/comun.css, comun.js y visor.html; lo propio de un destino, en `<clave>.html` (partes costado y ruta), `.css` y `.js`. El clima y el estado del paso ahora están en tools/destinos/mendoza.*.
  `#mendoza` y `#galeria` llevan a la página de Mendoza, y `#salidas` a `#viajes`.
- Fotos de viajes (pedido de Leonardo, 28 dic 2026): las sube él; Mara se las comparte. No hace falta una página para que ella las suba.
- Viajes, todo junto (pedido de Leonardo, 28 dic 2026): el viaje, "¿A dónde quieres ir?" y Mara (`#guia`, ahora una tarjeta) van en la misma sección `#viajes`. `.viajes__lado` agrupa proponer y Mara: con un viaje quedan uno
  sobre otro a la derecha; con más viajes ocupan lo que sobra de la fila (`acomodar()`).
- Fondos alternados (pedido de Leonardo, 28 dic 2026): cada sección de la portada alterna --bg2 y --bg, partiendo con --bg2 en `#viajes`: viajes, flota, empresas, cotizar y blog con --bg2; arriendo, servicios, software, conductores
  y preguntas con --bg. Si se agrega, quita o mueve una sección, revisar que el turno se mantenga. Las tarjetas van con el color contrario al de su sección.
- Alineación (pedido de Leonardo, 28 dic 2026): fotos y tarjetas parten y terminan en la línea de la columna (`.wrap`); la foto de `#empresas` ya no se sale hacia la izquierda. No usar márgenes negativos para sacarlas.
- Video de Mara (pedido de Leonardo, 28 dic 2026): la tarjeta muestra una foto con botón de reproducir (`#ver-mara`) y el video se abre en una ventana (`#video-mara`, `.hoja--video`), grande y completo, con sonido y sin botón de
  pantalla completa. `mara.mp4` se rehízo desde el original en 720x1280 y termina quieto en el cuadro que eligió Leonardo (la voz alcanza a terminar); `mara.webp` es ese mismo cuadro.
- Mara arriba y "¿A dónde quieres ir?" abajo, dentro de `.viajes__lado` (pedido de Leonardo, 28 dic 2026; cambia el orden de la nota "Viajes, todo junto").
- Regla de seguridad (pedido de Leonardo, 28 dic 2026): cada página lleva una Content-Security-Policy en un <meta>, que pone `tools/seguridad.py` al final de `tools/blog_estatico.py`. El navegador solo ejecuta los scripts del sitio
  (autorizados por su huella) y solo se comunica con el propio sitio y api.met.no. **Si se cambia un <script> de cualquier página, y no se corre el comando, ese
  script queda bloqueado** hasta que la acción lo corrija. No editar el <meta> a mano ni usar onclick="..." u otros atributos on*. TRACKING se autoriza solo al completarlo; otra dirección externa se agrega en `politica()`.
- Encomiendas próximamente (reunión con Marco del 27 dic 2026; Leonardo: "Sí, hazlos", 28 dic): la tarjeta de Servicios lleva `.serv--pronto` y la etiqueta `.pronto` (data-i "pronto"), sin botón de cotizar; en Empresas, etiqueta `.pronto--linea`; la opción Encomiendas salió del formulario; meta, FAQ a1, pie y JSON-LD ya no la ofrecen. Para volver a activarla: quitar la etiqueta, devolver el botón con data-servicio="encomiendas" y el radio del formulario.
- **Mendoza sin viñedos (regla general, pedido de Leonardo, 28 dic 2026, por indicación de Mara):** nunca usar imágenes de viñedos para Mendoza, ni en la web ni en publicaciones, historias, videos o anuncios. Quedan a 30-45 minutos y su
  visita no está incluida: quien viaja cree que sí al ver la foto. Usar las fotos reales del viaje (`img/viajes/`), la cordillera, el camino o la ciudad. La regla es solo para los viñedos de Mendoza. Tampoco nombrarlos en los textos del viaje ni del blog (28 dic 2026). En general, no mostrar nada que el viaje no incluya.
- **Flota, no "vans propias" (regla general, pedido de Leonardo, 28 dic 2026):** la empresa tiene buses y vans, así que en la web, publicaciones, historias y anuncios se dice "flota propia" (EN "own fleet", PT "frota própria"). Nunca solo
  "vans propias" ni "nuestro bus": un viaje no se amarra a un vehículo. Sí se puede nombrar buses y vans juntos (sección Flota, servicios) o cada uno cuando el tema es ese vehículo, como el artículo de licencias.
- Lugares del viaje (confirmados por Mara, 28 dic 2026): el de Mendoza incluye Termas de Cacheuta, dique Potrerillos, chocolatería Chocolezza, Parque General San Martín, Cerro de la Gloria, centro de la ciudad, plaza Independencia y avenida
  Arístides Villanueva. Van en `lugares` de la ficha en DESTINOS y salen en "Lugares que visitamos" de la página del destino; también en el artículo de Mendoza. En publicaciones y anuncios, nombrar solo estos. Destino nuevo: sin `lugares` confirmados, la sección no aparece.
- Menú superior con tres botones circulares (pedido de Leonardo, 28 dic 2026; reemplaza el botón de tema que rotaba Real, Claro y Oscuro): junto a "Cotizar servicio" van, en este orden, idioma (`.idiomas`, un <details> que abre Español, English y
  Português), claro/oscuro (`data-tema`, sol o luna según lo que se ve) y Tema real (`data-tema-real`, relleno = activado). Tema real parte activado en la primera visita (sin `mark-tema`). Elegir claro u oscuro lo apaga y queda fijo; apagar Tema real
  deja el tema que se está viendo. Si ya se había confirmado con el visto, Tema real vuelve todo a lo real. El código está en index.html y, para las demás páginas, en JS_ARTICULO de tools/blog_estatico.py: cambiar ambos.
- Lugar del Easter Egg en computador (pedido de Leonardo, 28 dic 2026): desde 1160 px va abajo, al centro de la pantalla y a la altura de los botones flotantes. En pantallas más angostas sigue como antes, para no tapar "Desarrollado por GestixPro". La posición movida a mano ahora se guarda en `mark-panel-lugar`.
- Botón elegido a la vista (pedido de Leonardo, 28 dic 2026): de los dos botones de tema, siempre uno relleno: Tema real si está activado, o claro/oscuro si la persona lo eligió. El de idioma muestra ES, EN o PT (`idioma_cod`), sin relleno.
- Easter Egg y tema (pedido de Leonardo, 28 dic 2026; reemplaza "Botón de tema y Easter Egg"): al abrirse respeta el tema que tenía la persona, sin pasar a Tema real. Con Claro u Oscuro fijos muestra "Sin clima" y, al elegir una opción, activa Tema real
  solo mientras se prueba y sin cambiar lo claro u oscuro que se ve (`probarReal()`); al cerrarlo vuelve el tema elegido (`mark-tema`). Cambiar de tema con los botones de arriba borra lo elegido, pero el menú sigue en pantalla hasta que la persona lo cierre
  (`cerrarPanel(true)`). El botón Real del menú hace lo mismo que Tema real.
- Tema simulado (pedido de Leonardo, 28 dic 2026): elegir algo en el Easter Egg apaga Tema real y pone `data-simulado` en <html> (`revisarSimulado()` en index.html lo calcula con las variables elegidas a mano). Ninguno de los dos botones de tema queda relleno, el primer
  botón de la barra dice "Simulado" en vez de "Real" y, al confirmar con el visto, los huevos siguen junto al logo como señal. Termina con Tema real, con claro u oscuro, con la X, al recargar o al deshacer lo elegido; con la X, al recargar o al deshacer vuelve el tema de antes.
  Abrir el menú sin elegir nada no es simular. Las festividades por fecha son parte de Tema real: el botón Real del menú ahora también las muestra; quitarlas en su fecha es simular. Por dentro, `data-modo` sigue en "real": el CSS del clima no cambia.
- Botón Real / Simulado del Easter Egg (pedido de Leonardo, 28 dic 2026; reemplaza la etiqueta sobre el borde): relleno, dice lo que se está viendo. Tocarlo en Simulado vuelve a lo real, y otra vez en Real vuelve a lo simulado con las mismas opciones
  (`memoria`, `recordar()` y `volverSimulado()` en panel-pruebas.js; dura mientras el menú esté abierto). Con claro u oscuro fijos dice "Claro" u "Oscuro" (pedido de Leonardo, 28 dic 2026), y tocarlo activa Tema real. Siempre va relleno.
  Regla única (pedido de Leonardo, 28 dic 2026): alterna entre Real y lo último que había puesto, sea Simulado, Claro u Oscuro (`memoria.fijo`). Sin nada anterior sigue en Real y muestra un aviso breve. Opción nueva que se elija a mano: sumarla a `recordar()` y `volverSimulado()`.
- San Valentín, más adornos (pedido de Leonardo, 28 dic 2026): por el camino pasan, en este orden, un arco de rosas con forma de corazón, una pareja en un mirador y un puesto de flores (`caminoAmor()`; en celular, sin el puesto), con ampolletas que se encienden de noche (`focos()`).
  En el cielo, solo en computador (1024 px o más) y con cielo limpio, un corazón cada 36 s (`cieloAmor()`), solo de noche: aparecen las estrellas y se unen de a una, como una constelación (reloj `--cons` en el CSS). `ubicarCielo()` lo pone a la izquierda del título, grande; si ahí no cabe (menos de unos 1.620 px de ancho), entre el título y el logo.
  El letrero dice siempre "Próximo destino: juntos" (ES/EN/PT), porque el saludo va en el cartel de la avioneta. Sin Cupido, alcohol, cenas ni hoteles: no mostrar algo que el viaje no incluye. Imágenes en `img/eventos/` (arco-rosas, pareja-mirador, puesto-flores, avioneta), Canva "Eventos (recortes) – Mark Travels", página 5.
- Huevos en movimiento (pedido de Leonardo, 28 dic 2026): mientras se ven, cada 7 s se balancean y dan un saltito, primero el rojo y enseguida el verde (`huevo-salto-a` y `-b` en panel-pruebas.css). Quietos con el botón de pausa y con movimiento reducido.
- Avioneta de San Valentín (pedido de Leonardo, 28 dic 2026): ya no dibuja el corazón, porque el giro no parecía un vuelo normal. De día cruza toda la pantalla remolcando un cartel que ondea, "¡Feliz San Valentín!" (EV_T.valentin, 24 franjas), y suelta
  pétalos (`petalosAmor()`): unos caen al camino y se van con él, otros quedan un momento sobre la van. Vuelve de derecha a izquierda, más lejos y por detrás de lo que hay en el camino, con el cartel visto por el revés, letras invertidas (pedido de Leonardo, 28 dic 2026). Todo en ciclos de 28 s que calzan entre sí: si cambia `sv-x`, ajustar el cálculo de `--t` en `petalosAmor()`. Solo en computador, no con tormenta.
- Luces del arco de rosas y del puesto de flores (pedido de Leonardo, 28 dic 2026): apagadas de día (vidrio sin luz) y encendidas solo de noche, con ampolletas grandes y resplandor (`focos()`). A las dos imágenes se les borró la luz que traían pintada: si se vuelven a exportar de Canva, repetirlo.
- Constelaciones (pedido de Leonardo, 28 dic 2026): clima solo del Easter Egg (Clima > Constelaciones), como la aurora: el clima real nunca lo pone, elegirlo de día pasa a la noche y nunca va con una festividad. El dibujo está en `assets/constelaciones.js`, que se descarga solo al
  elegirlo (`constelaciones()` en index.html; al cambiar ese archivo, subir `VC`). **Las montañas son iguales en todos los temas y climas: nunca moverlas ni cambiarles la altura; todo lo del cielo va detrás de ellas, aunque quede tapado en parte** (pedido de Leonardo, 28 dic 2026). Vía Láctea y figuras tenues sin nombre en todo el cielo, hasta el camino, y, de a una cada 12 s, ocho constelaciones que se trazan estrella por estrella con su nombre y un dato (ES/EN/PT): Orión (con Las Tres Marías
  marcadas), Cruz del Sur, Escorpión, Can Mayor, Tauro, Sagitario, Leo y Géminis. Posiciones reales, giradas como se ven desde Chile: no enderezarlas. Planetas (Saturno, Marte, Júpiter y Venus): se turnan con las constelaciones en el lugar más visible, entre el título y el logo (en celular, a la derecha del logo); en pantallas anchas la constelación va a la izquierda del título y el planeta en el hueco.
  Satélites cada 17 s, uno de cada tres es un tren. La luna se oculta salvo que se elija una fase. `medir()` busca dónde cabe cada cosa sin tapar título ni logo. Con el menú abierto, contador con botón "Siguiente". Se combina con estrella fugaz y lluvia de estrellas.
- Día y Noche del Easter Egg durante el amanecer o el anochecer reales (28 dic 2026): con `TEMA_PRUEBA` puesto, `luzHorizonte()` no pinta el cielo rojizo; Aurora boreal y Constelaciones pasan a noche cerrada. Real lo devuelve.
- Lienzos (canvas): no usar `ctx.filter` (blur, etc.): Safari y Chrome en iPhone no lo aplican y queda un cuadro a la vista, como pasó detrás del texto en Constelaciones (28 dic 2026). Usar degradados.
- Constelaciones, fila "Ver" (pedido de Leonardo, 28 dic 2026): con ese clima puesto, Clima muestra Todo, Constelaciones, Planetas, Vía Láctea y Andrómeda (`VISTAS` en panel-pruebas.js, `cieloVista` en index.html, `ver()` en constelaciones.js). Elegir Constelaciones deja el submenú abierto para que se vea la fila; elegir una vista lo cierra, y la barra
  muestra su nombre ("Clima: Andrómeda"). El cambio es con fundido. Se recuerda al alternar Simulado y Real; vuelve a Todo al cerrar el menú o recargar. En las galaxias queda fija la galaxia y se turnan tres datos cada 12 s, sin contador. La Vía Láctea cruza todo el cielo con su centro en el lugar más visible; Andrómeda se pinta de frente una vez
  (`pintarDisco()`) y se dibuja inclinada, girando muy lento, con M32 y M110. En Todo, Andrómeda también tiene su turno. Para revisar: `?clima=constelaciones&ver=via` (o andromeda, planetas, constelaciones).
- Accesos rápidos del Easter Egg (pedido de Leonardo, 28 dic 2026): en la barra, sin abrir submenús, un selector sol/luna (`.pruebas__dn`) que pasa de día a noche con un toque, igual que Hora > Día o Noche, y una escoba (`.pruebas__txt`) que despeja la pantalla: esconde o devuelve, todo junto, el logo grande, los textos y los botones del inicio (`.hero__logo` y `.hero__txt`, clase `sin-textos` en <html>; el menú de arriba queda).
  Con aurora o constelaciones, pasar a día las quita y volver a la noche las devuelve. Con Navidad o Año nuevo el selector queda bloqueado, igual que Hora. Los textos vuelven al cerrar el menú o al recargar; con el visto verde quedan como estén. Solo existen en el Easter Egg: los visitantes no los ven.
  La barra es más larga: ahora va abajo al centro desde 1300 px de ancho (antes 1160).
- **Easter Egg minimalista (pedido de Leonardo, 28 dic 2026; reemplaza lo que las notas anteriores dicen de la forma del menú):** una sola fila de íconos, también en celular: pincho | día o noche, escoba | Real o Simulado, Hora, Clima, Festividades | cerrar y visto. El pincho fija el menú con un toque y lo mueve al arrastrarlo (o con las flechas); "Volver a su lugar" aparece solo si se movió.
  Los tres grupos son cuadrículas de íconos con su nombre (`CELDAS` en panel-pruebas.js). Las variantes de una misma cosa van en un solo ícono: otro toque pasa a la que sigue, los puntos muestran cuántas hay y el nombre cambia. Clima tiene 9: Despejado, Nubes (3), Lluvia (2), Tormenta, Nieve, Aurora, Espacio (5, antes Constelaciones y su fila "Ver"), Viento (2 y se apaga) y Estrellas (2 y se apaga).
  Hora: Amanecer, Anochecer y Luna (5); Día y Noche están en la barra. Las celdas con variantes dejan el grupo abierto; las demás lo cierran. Los botones de siempre (`data-p`, `data-ver`) siguen ocultos en `.pruebas__motor` y las celdas los aprietan: la lógica no cambió. Opción nueva: su botón en el motor y su lugar en `CELDAS`, de preferencia como variante, sin sumar filas.
  Contadores en una línea, con botones de ícono (lanzar o siguiente, y cancelar). Abajo al centro desde 1060 px de ancho.
- Descripción de los íconos del Easter Egg (pedido de Leonardo, 28 dic 2026): al pasar el mouse aparece al instante un recuadro propio (`.pruebas-tip`), sin la espera del `title` del navegador. Todo botón nuevo del menú o de los contadores lleva `data-tip` (las celdas, su texto en `DICE`) y nunca `title`, para que no salgan dos. No aparece al tocar en celular.
- **Espacio, cambios (pedido de Leonardo, 29 dic 2026; reemplaza lo que digan las notas anteriores de Constelaciones):**
  Montañas: **nunca se detienen, porque su avance hace parecer que la van se mueve** (corrección de Leonardo, 29 dic 2026). Cada vez que aparece un planeta, una constelación o una galaxia parten de nuevo con su valle más ancho en ese lugar (`abrir()`), con un fundido de 2,4 s entre la posición vieja y la nueva, y siguen avanzando; con el tiempo pueden taparlo. Nunca cambian de forma ni de altura, no retroceden y el cielo va detrás. En celular vertical no hace falta: el lugar está más arriba que las cimas.
  Lugar único para planetas y galaxias, grande: `buscarLugar()` encuentra el círculo más grande libre entre el texto y el logo. Constelaciones, en el mismo espacio (al lado del título o en el valle, donde quepan más grandes), sin otras figuras: solo la que se muestra lleva líneas.
  Nada muestra su nombre ni su descripción por sí solo: aparece una ficha (`.cielo-ficha`, por delante de todo) al pasar el mouse por encima, o al tocar en celular; los nombres de las estrellas, Las Tres Marías, M32 y M110 también. Los satélites nunca se describen. La Vía Láctea va casi horizontal (`gi`). Lluvia: primero Llovizna y después Lluvia.
- Alturas en Espacio y luna (pedido de Leonardo, 29 dic 2026): todas las constelaciones parten arriba, a la misma altura (la de Orión); los planetas van con su centro a la altura de la luna (`alto` en constelaciones.js) y las galaxias también (`gal`; pedido de Leonardo, 29 dic 2026). Luna un poco más grande: clamp(92px,8.4vw,136px) en computador y 78px en celular (reemplaza los tamaños de la nota "Luna").
- Luna y planetas de cerca (pedido de Leonardo, 29 dic 2026): con el Easter Egg activo (también después del visto), doble clic sobre la luna, Saturno, Marte, Júpiter o Venus lo acerca hasta ver cerca de un cuarto de él, como si estuviera muy próximo a la Tierra; en celular, doble toque. Otro doble clic o Esc
  lo aleja (el siguiente Esc cierra el Easter Egg). Los visitantes no lo tienen. Está en `assets/planetas.js`, que descarga `astros()` al abrir el menú (al cambiarlo, subir su `?v=`). Esfera real en WebGL2 con los mapas de `img/planetas/` (Solar System Scope, CC BY 4.0: el crédito sale en la ficha y en LICENCIA.txt; no quitarlo);
  se descargan solo al pasar el mouse o acercarse. Va detrás de cintas, montañas, logo y camino, y `destino()` calcula el tamaño para no tocar los textos; con la escoba se ve más grande. Mientras tanto Espacio queda detenido en ese planeta (`detener()`). Si cambia el clima, la hora o la festividad, o se cierra el menú, se desvanece.
- Imagen real también en tamaño chico (pedido de Leonardo, 29 dic 2026): la luna y los planetas ya no son dibujos, para que al acercarse no se note un cambio. La luna chica la ven todos los visitantes: `lunaReal()` en index.html le pone la luz de la fase a `img/planetas/luna-chica.webp` (16 KB), girada como se ve desde Chile (el norte hacia la derecha, como al ponerse).
  Los planetas chicos de Espacio los entrega `chico()` de assets/planetas.js, con los mismos mapas y la misma fórmula de luz que de cerca; el dibujo antiguo queda solo si el navegador no tiene WebGL2. Si se cambia la fórmula de luz o el giro de la luna en un archivo, cambiarlo en el otro.
- Pasar al siguiente de cerca (pedido de Leonardo, 29 dic 2026): con uno en grande, el contador muestra su nombre y el botón Siguiente (o flechas izquierda y derecha del teclado), y el que sigue también aparece en grande, en el orden luna, Saturno, Marte, Júpiter, Venus, en cualquier clima nocturno. Solo se achica con doble clic o Esc. En Espacio, al achicarse queda ese mismo planeta;
  si en ese cielo no hay versión chica, se pierde a lo lejos.
- Cerrar o confirmar el Easter Egg (pedido de Leonardo, 29 dic 2026; reemplaza "vuelve el tema de antes"): cancelar (X, Esc o 5 toques en el logo) deja siempre la web en Tema real, aunque antes hubiera claro u oscuro fijo. Confirmar (visto verde o Enter) la deja en estado simulado con lo elegido.
- Huevos solo con el menú a la vista (pedido de Leonardo, 29 dic 2026; reemplaza "al confirmar, los huevos siguen junto al logo"): se van al cancelar, al confirmar y al bajar de la sección principal.
- Luna de cerca para los visitantes (pedido de Leonardo, 29 dic 2026): el doble clic (o doble toque) que acerca y aleja la luna funciona para todos, con su ficha al pasar el mouse. `miraLuna()` descarga assets/planetas.js después de cargar la página y solo de noche; las imágenes grandes, recién al acercarse. Los planetas y pasar al siguiente siguen siendo solo del Easter Egg (`K.todo()`).
- La escoba del Easter Egg también esconde las cintas roja y verde del inicio (`.hero .cinta`; pedido de Leonardo, 29 dic 2026).
- Clima del Easter Egg, 8 íconos en dos filas de 4 (pedido de Leonardo, 29 dic 2026): Llovizna, Lluvia y Tormenta van en el mismo ícono, en ese orden; con Tormenta puesta, el ícono muestra el rayo.
- Estación Espacial en Espacio (pedido de Leonardo, 29 dic 2026): vista `estacion` ("Estación", sexta variante del ícono Espacio y con su turno en Todo). La Estación Espacial Internacional gira muy lento y un astronauta con mochila a chorro la rodea en 46 s, por delante (grande) y por detrás (chico). Son fotogramas renderizados en Blender con modelos 3D de la NASA
  (`img/estacion/`, versiones `-m` para celular; cómo rehacerlos en tools/estacion/LEEME.md), no dibujos: `estacion()` en constelaciones.js funde cada cuadro con el siguiente. Va en el espacio libre entre el título y el logo (`lugarE()`), y con la escoba crece y pasa al centro. Ficha propia para cada uno, con el crédito "Modelos 3D: NASA". Para revisar: `?clima=constelaciones&ver=estacion`.
- Rayo solo con tormenta (pedido de Leonardo, 29 dic 2026: "no debe ocurrir jamás"): al pasar de claro u oscuro a Tema real aparecía un rayo, porque la clase `ve` del destello quedaba puesta y la animación se repetía al volver a mostrarse la capa. Ahora se quita al terminar, y `.relampago` no se muestra sin `data-clima="tormenta"`.
- Leyendas al instante también en el menú principal y en el botón de pausa (pedido de Leonardo, 29 dic 2026): `data-tip` con CSS (`::after`), nunca `title`. El bloque está en "Menú superior", así que las demás páginas lo heredan.
- Estrellas fugaces (corrección de Leonardo, 29 dic 2026; reemplaza "con destello final y la estela que queda un instante"): nunca se detienen; siguen avanzando mientras se apagan de a poco y se achican. No volver a poner un final quieto: parecía que chocaban contra una pared.
- Fichas de la luna, los planetas, la estación y el astronauta (pedido de Leonardo, 29 dic 2026; reemplaza lo anterior): solo el nombre y qué se puede hacer (doble clic para acercarte; de cerca, doble clic o Esc para alejarte y flechas para cambiar de planeta). Sin datos ni créditos: el crédito a Solar System Scope (CC BY 4.0, obligatorio) y a la NASA está en la política de privacidad, en los tres idiomas. No quitarlo de ahí.
- Estación Espacial de cerca (pedido de Leonardo, 29 dic 2026): doble clic la agranda y otro (o Esc) la achica; `ampliar()` y `lugarG()` en constelaciones.js. De cerca usa `estacion-hd.webp` (un cuadro en alta resolución) y, en computador, `astronauta-hd.webp`, que se descargan recién ahí. Con la escoba ocupa casi todo el ancho.
- Doble toque en celular (pedido de Leonardo, 29 dic 2026: costaba que la luna se agrandara): hasta 0,65 s y 80 px entre los dos toques, y basta con que uno caiga en el astro; mientras se acerca o se aleja, los toques de más no lo devuelven. El mapa de la luna (`luna-m.webp`) se baja solo con la página cargada, para partir altiro, y el detalle (`-cerca-m.webp`) durante el acercamiento.
- Sin ficha en celular para la luna, los planetas, la estación y el astronauta (pedido de Leonardo, 29 dic 2026), ni chicos ni grandes. Las constelaciones y galaxias sí muestran la suya al tocarlas.
- Video de Mara sin controles al abrir (pedido de Leonardo, 29 dic 2026): los del navegador oscurecían la imagen. Usa controles propios (`.vmando`: pausa, avance, tiempo y sonido), escondidos hasta que la persona hace clic en el video (o usa Tab); se van solos a los 3,5 s. Si el navegador no deja partir solo, aparecen con el botón de reproducir. No volver a poner el atributo `controls`.
- X del video de Mara (pedido de Leonardo, 29 dic 2026): solo la X blanca con sombra, sin círculo ni borde rojo. El borde rojo era el foco automático al abrir: ahora el foco parte en la ventana.
- Botón para subir (pedido de Leonardo, 29 dic 2026): una vez que aparece se ve siempre hasta el final de la página, también sobre los formularios (antes se escondía ahí en celular). No volver a apartarlo.
- Medios de pago (pedido de Leonardo, 29 dic 2026, por indicación de Marco): por ahora solo transferencia bancaria. Se eliminaron Flow y PayPal de todo el sitio: logos, textos, franja del pie, pregunta "chileno o extranjero" del
  formulario, política de privacidad y las páginas pagar/, pago/ y pagos/. No volver a mostrarlos. Todo quedó en el historial, en el commit 9898081, por si se retoma. La pregunta frecuente q7 dice que se paga por transferencia y que los datos
  de la cuenta se envían por WhatsApp. Marco quedó de enviarlos: no publicarlos en la web ni en el repo sin que Leonardo lo pida, y nunca inventarlos.
- Espacio al azar (pedido de Leonardo, 29 dic 2026; reemplaza lo anterior sobre el orden y las vistas): elegir Espacio siempre parte mostrando de todo, no la última vista usada (por eso aparecía siempre la estación). En Todo sale al azar y nunca dos seguidos del mismo tipo: cada ronda lleva un planeta,
  una galaxia (Vía Láctea o Andrómeda), una constelación y la estación, en orden al azar. En Planetas y en Constelaciones también al azar, y nada se repite hasta que hayan pasado los demás. También cambia con qué parte cada vez (`bolsa()`, `entrada()` y `armar()` en constelaciones.js).
  La marca de la estación es `iss`, nunca `e`: ese nombre lo usan las constelaciones para sus estrellas, y por eso en vez de cada constelación se veía la estación.
  La Vía Láctea ahora tiene su turno en Todo (`brillar()` funde un segundo cielo con ella brillante). Se sumaron Mercurio, Urano y Neptuno, chicos y de cerca (mapas de Solar System Scope, CC BY 4.0). La Tierra no va: el cielo se mira desde ella.
- X del Easter Egg en rojo (pedido de Leonardo, 29 dic 2026): fondo rojo de la marca con la X blanca, para que contraste con el visto verde.
- Cambio de vista en Espacio (corrección de Leonardo, 29 dic 2026): lo elegido no se asoma antes de tiempo. En `ver()`, `vista` cambia recién en el relevo (0,3 s), y el cielo viejo y el nuevo se funden en 0,9 s junto con lo que aparece.
- Estación Espacial sin acercamiento (pedido de Leonardo, 29 dic 2026; reemplaza "Estación Espacial de cerca" y el tamaño de la nota "Estación Espacial en Espacio"): va en el mismo lugar que los planetas y con un tamaño parecido, también con la escoba, y ya no se agranda con doble clic. Su ficha dice solo el nombre. Se borraron las imágenes `-hd`. No volver a agrandarla.
- Ícono Hora del Easter Egg (pedido de Leonardo, 29 dic 2026): queda marcado solo con algo elegido dentro de él: una luna distinta de la real, o Amanecer o Anochecer mientras se reproducen. Pasar de día a noche con el sol/luna de la barra no lo marca. Elegir cualquier festividad devuelve la luna real y lo desmarca.
- Submenú del Easter Egg (pedido de Leonardo, 29 dic 2026): un clic o toque en cualquier parte fuera del menú lo cierra (`afuera()`), también con el menú fijo. Al solo sacar el mouse se sigue escondiendo y reaparece al volver.
- Estrella fugaz (pedido de Leonardo, 29 dic 2026): mantiene su brillo hasta el 82 % del recorrido y se apaga recién casi al final, sin detenerse.
- Aurora boreal sin luna (pedido de Leonardo, 29 dic 2026; reemplaza "se combina con fases de la luna"): con aurora la luna nunca se ve. Elegir Aurora borra la fase elegida, y tocar Luna con aurora puesta solo muestra el aviso "Con aurora boreal no hay luna".
- Submenú del Easter Egg, cierre automático (pedido de Leonardo, 29 dic 2026): se cierra solo a los 5 s sin elegir nada (`esperaGrupo()`), también con el menú fijo. La cuenta parte de nuevo al elegir, mover el mouse o tocar dentro del menú.
- Estrella fugaz en Espacio (pedido de Leonardo, 29 dic 2026): en Espacio y en todas sus vistas viene apagada, igual que con aurora; solo se activa a mano con Estrellas. Al volver a entrar a Espacio parte apagada otra vez.
- Letrero de la carretera (pedido de Leonardo, 29 dic 2026): muestra siempre dos líneas, el punto intermedio y el destino, con sus kilómetros desde Santiago, y se actualiza con los viajes anunciados. Los datos son la lista que entregó Leonardo, en `tools/destinos/distancias.csv` (con tildes; la columna `intermedio`
  dice por dónde se pasa y siempre queda más cerca de Santiago que el destino). `letreros()` en blog_estatico.py arma `var LETREROS` en index.html desde DESTINOS: no editarlo a mano. Al anunciar un viaje basta su ficha en DESTINOS; si su nombre o su intermedio falta en la lista, el comando se detiene y lo dice.
  Con fechas futuras muestra solo esos viajes, el más cercano primero; sin fechas, todos los destinos. Con varios, uno distinto en cada pasada. En las festividades sigue el saludo. Peñaflor y Talagante no tienen intermedio en la lista: preguntarlo antes de anunciarlos, no inventarlo.
- Marca de agua en las fotos (pedido de Leonardo, 29 dic 2026): todas las fotos reales (`img/viajes/`, la de la flota, `mara.webp` y la imagen para compartir de cada destino) llevan el logo de Mark Travels, pequeño y tenue, en la esquina inferior derecha, dentro de la misma imagen. Lo pone `tools/marca_agua.py`,
  que corre con el comando de siempre y con la acción de GitHub: una foto nueva se sube a `img/viajes/` sin marca y queda marcada sola, con su versión `-800`. Cada archivo se marca una vez (anotado en su campo Copyright): para rehacer una foto, reemplazarla por la original, no por la ya marcada.
  Si la galería recorta una foto, revisar que la marca se vea (`object-position` a la derecha y abajo, o `RECORTES`). Las ilustraciones hechas en Canva no la llevan.
- Marca de agua en los videos (pedido de Leonardo, 29 dic 2026): los `.mp4` de `img/viajes/` (termas, termas-completo y mara) y sus portadas llevan la misma marca, durante todo el video. La pone el mismo `tools/marca_agua.py` (necesita ffmpeg; la acción de GitHub lo instala si hay un video nuevo).
  Un video nuevo se sube sin marca y queda marcado solo. Para cambiar uno, subir el original, no el ya marcado: cada pasada le baja un poco la calidad.
  En video es un poco más marcada (`OPACIDAD_VIDEO`), porque sobre las termas casi no se notaba. El botón de reproducir de la galería va abajo a la izquierda para no taparla.
- Fotos del próximo destino delante de la van (pedido de Leonardo, 29 dic 2026): solo en computador (1024 px o más, con mouse). Dos fotos solapadas que se alternan cada 7 s, siempre del destino final que muestra el letrero, nunca del intermedio, y cambian junto con él (`senalClave`, evento `mt-destino`). De día las lleva un dron; de noche las muestra un
  proyector. **Los dos salen del mismo lugar, adelante sobre el techo** (`.px-techo`, 57 % del largo de la van). Con lluvia, nieve, tormenta o viento fuerte el dron no vuela y de día también va el proyector. También con Claro (dron) u Oscuro (proyector) fijos. En las festividades y en Espacio se guardan. Código en `assets/proximo.js` y `.css`, que se descargan solo en computador:
  al cambiarlos, subir `VP` en index.html. `medir()` busca el tamaño que cabe sin tapar el logo; el letrero y el bus pasan por delante. Tocar las fotos lleva a la página del destino.
  Botón `#ver-fotos` sobre el de pausa: muestra u oculta (el dron aterriza, el proyector se apaga) y se recuerda en localStorage `mark-fotos`.
  Destino nuevo: agregar `inicio` en su ficha de DESTINOS (dos fotos de día y dos de noche, horizontales 4:3, en `img/viajes/`, de lugares que el viaje incluye). Sin `inicio` usa las dos primeras fotos horizontales de `fotos`; sin fotos no muestra nada. Imagen que no sea propia: `ref: true` (agrega "Imagen referencial"),
  con licencia de uso y sin la marca de agua (excluirla en tools/marca_agua.py). Dron y proyector: `img/proximo/`, Canva "Eventos (recortes) – Mark Travels", página 6; las hélices van en imagen aparte para que giren.
- Pantalla fija para computadores y celulares antiguos (pedido de Leonardo, 29 dic 2026): si el equipo no puede con las animaciones, el inicio se detiene con todos los elementos en buena posición. Script `pantalla-fija` del `<head>` (`window.QUIETO`; blog_estatico.py lo copia a artículos y destinos): `QUIETO.matches` = movimiento reducido pedido por la persona o pantalla fija;
  usarlo siempre en vez de `matchMedia`. En CSS basta escribir la regla en `@media (prefers-reduced-motion:reduce)`: el script la hace valer también en pantalla fija. La medición está en index.html (`detener()`): con el inicio a la vista, menos de 20 cuadros por segundo durante 3 s seguidos. En computador y en celular (Leonardo dijo "Si", 29 dic 2026). Se recuerda 7 días en
  localStorage `mark-fija` y después se mide de nuevo. El botón de pausa ofrece "Reanudar animaciones": guarda "no" y no se vuelve a detectar. Para revisar: `?fija=1` (y `?fija=0` para no medir). Elemento nuevo del inicio o festividad nueva: darle su lugar quieto y revisarlo así.
  En celular quieto: el letrero va sobre la van, a la derecha, solo sin festividad y con 700 px de alto o más; bajo eso se esconden también el árbol, la fonda y el arco, para que nada toque los botones.
- Navegadores antiguos (caso real de Leonardo, 29 dic 2026: Windows 7, que llega hasta Chrome 109): en modo claro no se veían las letras A y R del logo. Las variables registradas con @property (`--logo-borde`, `--logo-bw`) no pueden llevar un respaldo de otro tipo (`var(--logo-borde,none)`): ese Chrome anula toda la regla. Tampoco usar CSS anidado (Chrome 112 o más).
  Para probar con ese navegador: paquete de npm `@sparticuz/chromium@109` con Playwright (`executable_path`). Revisar con capturas de la pantalla, no de la página completa: ahí las tarjetas de Servicios salen encimadas sin estarlo.
- Fotos del próximo destino separadas de la van (pedido de Leonardo, 29 dic 2026): nunca la tocan, ni quietas, ni al mecerse, ni al cambiar de lugar. `frenteVan()` en assets/proximo.js conoce la silueta (`SIL`: capó y parabrisas en diagonal) y deja `AIRE` px. `medir()` busca
  el tamaño más grande que cumple; si falta espacio, solapa más las fotos o las sube un poco. Si cambia la imagen de la van, revisar `SIL`.
- Van y fotos centradas (pedido de Leonardo, 29 dic 2026): en computador, la van sin fotos va al centro (50 %); cuando aparecen las fotos retrocede suavemente (`correr()` en assets/proximo.js, propiedad `translate`) para que van y fotos, juntas, queden al medio de la pantalla. Sin fotos (festividades, Espacio
  o botón) vuelve al centro. `medir()` calcula todo con la van ya corrida; nunca pasa sobre "Desarrollado por GestixPro". Logo del inicio un 10 % más chico en computador (`.emblema`: min(360px,39.6vh)). En pantalla fija con festividad la van sigue en 56 %, porque los adornos quietos van a su izquierda; `--sx` ubica el letrero quieto.
- Dron o proyector, siempre con sus fotos (pedido de Leonardo, 29 dic 2026; reemplaza "con lluvia, nieve, tormenta o viento fuerte va el proyector" y "botón para mostrar u ocultar las fotos"): con luz de día o tema claro, **siempre** el dron con fotos de día; de noche o tema oscuro, **siempre** el proyector con fotos de noche, con cualquier clima.
  El equipo nunca se ve sin fotos: se sacan y se guardan juntos. El botón `#ver-fotos` muestra el dibujo del equipo que toca (`i-dron`, `i-camara`, Phosphor) y lo saca o lo guarda; doble clic en el equipo (`.px-ap`) también lo guarda. Textos px_dron_* y px_cine_*.
  Luz del proyector: el haz termina justo en las esquinas (arriba, la de la foto de adelante; abajo, la de la primera que toca), y por eso esas fotos no se mecen. Polvo como en el cine: `polvo()` y `pintarPolvo()`, un lienzo chico a 25 cuadros por segundo, solo de noche; se detiene con la pausa y queda quieto en pantalla fija.
- Orden de capas del camino (pedido de Leonardo, 29 dic 2026; reemplaza "el letrero pasa por delante"): todo lo que cruza por la orilla de la carretera (letrero, barandas, hojas, adornos) pasa por detrás de la van y de las fotos. Solo el bus azul pasa por delante de las fotos. `.px` y `.bus` llevan z-index 4 y la orilla 3: elemento nuevo del camino, z-index 3.
- Botón del dron o proyector (`#ver-fotos`): al costado derecho del botón de pausa, a la misma altura (pedido de Leonardo, 29 dic 2026; antes iba encima).
- Dron y proyector, movimiento (pedido de Leonardo, 29 dic 2026): al entrar o recargar siempre salen, con sus fotos (ya no se recuerda si se guardaron: `mark-fotos` no se usa). El dron sale rápido, en un solo trazo (`volar()`: sube, se inclina hacia donde va y frena), y sus fotos quedan a la vista cerca de 2 s después. Sale **mientras la van retrocede**, sin esperar que llegue a su lugar (pedido de Leonardo, 29 dic 2026).
  Ya en su lugar se mece cada cierto rato, con maniobras al azar que no se repiten seguidas (`idea()`, `ondear()`); las fotos lo siguen menos de la mitad y un poco después. **El viento nunca afecta al dron.**
  De noche, el haz y las fotos llevan el mismo rebote que la van (animación `rebote` también en `.px`, con el mismo centro, al compás con `compas()`): si cambia `rebote` o su duración en index.html, cambiarla en proximo.css.
- Luna y nubes (pedido de Leonardo, 29 dic 2026; reemplaza "luna z-index 2, sobre las nubes"): las nubes pasan **siempre por delante** de la luna, chica o de cerca, y ella se ve a través (nubes de noche con --nube-o .55; con cielo cubierto la luna baja a --velo .65). Con una nube encima, el doble clic la acerca igual, también con lluvia, tormenta o nieve.
  Sin nubes la luna sigue en z-index 2; con nubes, 1. Las estrellas van en 0, detrás de la luna. `.astro` se inserta antes de `.nubes`.
- Bus detrás de las fotos (pedido de Leonardo, 29 dic 2026; reemplaza "solo el bus azul pasa por delante de las fotos"): con el dron o el proyector afuera, nada del camino tapa las fotos. `.bus` lleva z-index 3 y `.px`, 4.
- Hilos del dron (pedido de Leonardo, 29 dic 2026): cuatro, uno a cada esquina de arriba de cada foto, y todos se juntan en un solo punto, el gancho del dron (`colgar()`). Cuando las fotos se cruzan, los hilos siguen sus esquinas: por eso el cruce del dron se mueve cuadro a cuadro con `cruzar()` y no con `mover()`.
  La foto de adelante se abre hacia la derecha y ninguna sube sobre el gancho, para que los hilos siempre se vean. Cada juego de hilos lleva el mismo z-index que su foto.
- Logo del inicio, otro 10 % más chico en computador (pedido de Leonardo, 29 dic 2026; reemplaza "min(360px,39.6vh)"): `.emblema` en min(324px,35.6vh). El saludo de las festividades va dentro del mismo SVG, así que se achica junto con el logo y mantiene su separación. En celular queda igual: ahí el logo ya es pequeño.
- Inicio en computador con pantalla baja (pedido de Leonardo, 29 dic 2026): con 820 px de alto o menos los textos van más juntos y la van se ajusta al alto (`74vh`), para que la van y el camino se vean completos, con o sin festividad. Con 740 px o menos, en festividades se esconde la bajada (como en celular),
  el logo baja un poco para que el saludo no toque el menú y la cuenta regresiva del 31 va al lado de los botones. Globos de Año nuevo más chicos ahí. Festividad o texto nuevo del inicio: revisar en 1366x657, 1280x585 y 1536x730.
- Estrellas fugaces con pocas nubes y lluvia de estrellas cualquier noche (pedido de Leonardo, 29 dic 2026; reemplaza "solo de noche y despejado"): con el tema Real, de noche, salen con cielo despejado y también con pocas nubes (`data-clima="pocas"`), siempre por detrás de las nubes; con más nubes, no.
  Una de cada cuatro visitas ve lluvia de estrellas (`lluviaSuerte`, se sortea al cargar) y el resto, estrellas sueltas; del 4 al 7 de mayo y del 12 al 15 de diciembre, siempre lluvia. En Aurora y Espacio siguen apagadas, y en Año nuevo no hay.
- Letrero que avanza (pedido de Leonardo, 29 dic 2026; reemplaza "muestra siempre dos líneas" y "uno distinto en cada pasada"): `siguienteSenal()`. Al entrar o recargar, la primera pasada muestra los kilómetros reales y cada una de las siguientes, menos (entre 3 y 5 % del total, mínimo 3 km), igual para todos los destinos. Pasado el punto intermedio queda solo el destino, y al llegar
  dice "Bienvenidos a ..." (`T.llegada`) y parte de nuevo. Con varios destinos, cada uno va 4 pasadas seguidas y luego sigue el próximo, desde sus kilómetros reales. En pantalla fija se ven los reales. LETREROS nunca cambia: siempre son los reales.
- Señales de curva y de velocidad máxima (pedido de Leonardo, 29 dic 2026): `.cartel--curva` (rombo amarillo) y enseguida `.cartel--vel` (más pequeña). Cambian en cada pasada según `CURVAS` en index.html: dibujo, reflejado o no, km/h y placa "Curvas peligrosas" (`T.curvas`). La velocidad siempre corresponde a la curva anterior.
  En Claro, Oscuro, Real y Simulado; **nunca con una festividad**, tampoco de día. No salen en pantalla fija. Orden del camino: letrero, curva, velocidad, bus.
- Luna de cerca con Oscuro fijo (corrección, 29 dic 2026): al atardecer o al amanecer reales no se podía agrandar, porque `lunaChica()` miraba la hora real y no la luna que se está viendo. Ahora lee --velo y --noche de la propia luna. Con Oscuro fijo, luna y estrellas van siempre enteras (`!important`), aunque el cielo real esté nublado.
- Señales oficiales de Chile (pedido de Leonardo, 29 dic 2026; reemplaza los dibujos propios de curvas): `img/senales/pg-1a.svg` a `pg-6b.svg`, del Manual de Señalización de Tránsito (CONASET), dominio público (ver LICENCIA.txt). No redibujarlas ni cambiarles color o proporción. `CURVAS` usa el código oficial. La velocidad máxima sigue la señal RR-1 (mismo rojo y grosor, km/h de la curva: PG-2 y PG-5 llevan 40, PG-6 30).
  La placa "Curvas peligrosas" va solo bajo zona de curvas (PG-3). Señal nueva: buscar primero la oficial chilena.
- Dron que cabe por la abertura del techo (pedido de Leonardo, 29 dic 2026): el cuerpo con las patas mide siempre un poco menos que la abertura (`.px-base`, 9 % del largo de la van; no cambiarla, es la misma del proyector): por eso `dw` = 19,5 % del largo de la van. Al salir asoma plegado y ahí abre brazos y hélices; al guardarse los recoge antes de bajar (clase `plegado`, `sacar()` y `meter()`).
  Son tres imágenes del mismo tamaño en `img/proximo/`: dron-cuerpo, dron-brazos y dron-aspas (reemplazan a dron y dron-helices); el CSS recorta cada brazo. Si se cambia el dron, separar las piezas igual.
- Proyector que cabe por la abertura del techo (pedido de Leonardo, 29 dic 2026): conserva su tamaño, pero el lente se recoge dentro de la caja para salir y guardarse, con la misma clase `plegado`. La caja va centrada en la abertura y mide 8,9 % del largo de la van (la abertura, 9 %).
- Leyenda y cambio de fotos del próximo destino (pedido de Leonardo, 29 dic 2026): al poner el mouse sobre las fotos aparece al instante, junto al puntero, "Conoce <destino>" y que con un clic se ven los viajes realizados ahí (`.px-ley`, textos `px_ley`, `px_ley_ver` y, si el destino aún no tiene viajes en `hechos`, `px_ley_sin`: no decir que ya fuimos). Mientras tanto las fotos no cambian.
  En `inicio` de cada ficha van mínimo 2 fotos de día y 2 de noche (si faltan, el comando se detiene y lo dice), y todas las que se quieran sobre eso, cada lista por su cuenta. Siempre se ven 2: con 3 o más, la que pasa atrás se reemplaza por la que sigue (`proxima()`, `colocar()`). Mendoza tiene 3 y 3. Foto nueva: horizontal 4:3, de un lugar que el viaje incluye y con las caras de niños difuminadas.
- Luz del proyector difuminada (pedido de Leonardo, 29 dic 2026; reemplaza "el haz termina justo en las esquinas"): el haz se dirige a las esquinas de las fotos, pero se apaga de a poco y llega en cero a cada una (`difuminar()`, un degradado por foto; las vetas del polvo igual). Las fotos de noche llevan los cuatro bordes difuminados. Nunca un corte recto entre la luz y las fotos.
- Valla de GestixPro en el camino (pedido de Leonardo, 29 dic 2026): `.valla`, letrero publicitario con el logo oficial (Syne, "Pro" en #00c2e0), los colores de GestixPro (#050d1f, #091836, #0a4bda, #1e6fff) y "Sitios web, software y apps" (no "páginas web"; pedido de Leonardo, 29 dic 2026) (`valla_sub`, `valla_txt`, ES/EN/PT). Un clic abre https://gestixpro.cl/ en otra pestaña. Focos arriba, encendidos con el tema oscuro.
  Va en la fila después de la velocidad máxima (`enFila()`) y pasa por detrás de la van y de las fotos, como todo lo de la orilla (z-index 3). Nunca tapa los botones del inicio: `cabeValla()` no la deja salir si no cabe bajo ellos (celulares de poca altura). Igual que las señales, no sale en festividades ni en pantalla fija.
  `.hero__in` lleva `pointer-events:none` y sus elementos `auto`, para que se pueda tocar. Si cambia el logo de GestixPro, cambiarlo también aquí.
  Sale poco, para no molestar (pedido de Leonardo, 29 dic 2026): la primera vez a los 45 s de entrar y después una vez cada 3 minutos (`vallaProx`, `VALLA_CADA`). Es la única publicidad del inicio: no sumar otra.
- Año nuevo, contador dentro del logo (pedido de Leonardo, 30 dic 2026; reemplaza el letrero "Faltan para 2027" bajo los botones, que se eliminó): `.cuenta-logo`, en el SVG del emblema, bajo la marca, que sube 40 unidades (`.e-marca`). Muestra solo los números, sin "Faltan para"; al llegar a cero dice "¡Feliz 2027!" (dorado de noche) y queda hasta el fin del evento.
  En celular vertical el logo crece un poco mientras dura, para que se lea. Los fuegos artificiales pasan por delante de la luna, chica o de cerca (`.escena:has(.fuegos)`), y siguen detrás de las montañas.
- Año nuevo, todos los letreros (pedido de Leonardo, 30 dic 2026; excepción a "nunca con una festividad", solo para Año nuevo): pasan el de los kilómetros, las curvas, la velocidad máxima y la valla de GestixPro, con el mismo ritmo que en claro u oscuro. El letrero de los kilómetros se turna, una pasada cada uno, con "Próximo destino 2027",
  también después de la medianoche: "¡Feliz 2027!" va solo en el logo (Leonardo pidió volver al texto anterior, 30 dic 2026). En pantalla fija, siempre el de la festividad. En las otras festividades todo sigue igual.
- Valla de GestixPro, "Haz clic aquí" (pedido de Leonardo, 30 dic 2026): en la esquina inferior derecha, botón blanco con ícono (`.con-mouse`); en pantallas táctiles dice "Toca aquí" (`.con-dedo`). Textos `valla_clic` y `valla_toca`.
- San Valentín, cambios (pedido de Leonardo, 30 dic 2026; reemplaza lo anterior sobre el corazón del cielo y el vuelo): se eliminó el corazón que se formaba con estrellas; no volver a agregarlo. La avioneta hace el mismo recorrido, alturas y tiempos que el Viejo Pascuero (`sv-x` y `sv-y` siguen a `trineo-x` y `trineo-y`, 27 s): cruza cerca, sube por detrás del logo y vuelve chica por lo alto,
  de derecha a izquierda, con el cartel rojo sin texto (`sv-texto`). Los pétalos caen desde la altura de la avioneta en cada punto (`alto()`): si cambia el recorrido, ajustar `u` y `alto()` en `petalosAmor()`. Los corazones suben a lo largo de toda la carretera (17 en computador, 9 en celular), más tenues detrás de los textos.
- Avioneta de San Valentín detrás de los letreros (pedido de Leonardo, 30 dic 2026): pasa siempre por detrás de todo lo de la carretera (letrero, arco, pareja, puesto y bus), de ida y de regreso, y por delante de las montañas. Se inserta antes de `.letrero`, como el trineo.
- Avioneta de San Valentín también de noche (pedido de Leonardo, 30 dic 2026; reemplaza "de día"): mismo recorrido, cartel y pétalos, con un poco menos de luz. Pasa siempre por delante de la luna, chica o de cerca; de noche, al volver, baja un poco para cruzarla (`--luna-y`, 74 % de `sv-y`: si se mueve la luna, ajustarlo). Sigue sin salir con tormenta ni en celular.
- Fonda de Fiestas Patrias sin bruma (pedido de Leonardo, 30 dic 2026): de noche solo brillan sus ampolletas, con un halo pequeño en cada una (`.fonda::before`). No volver a poner un resplandor general detrás.
- Letreros en todas las festividades (pedido de Leonardo, 30 dic 2026; reemplaza "nunca con una festividad" y "en las otras festividades todo sigue igual"): además de los adornos pasan el de los kilómetros, las curvas, la velocidad máxima y la valla de GestixPro. El letrero verde se turna, una pasada cada uno, entre el saludo de la festividad (primero) y los kilómetros.
  La valla de GestixPro tiene prioridad: cuando le toca, sale antes que lo demás. En una festividad, la primera vez a los 20 s y después cada 3 minutos. Si no cabe bajo los botones, `cabeValla()` la baja y, si hace falta, la achica hasta un 74 %. Festividad nueva: no esconder los letreros.
- Navidad con un solo árbol, el grande (pedido de Leonardo, 30 dic 2026): se eliminó el pequeño (`.pino--2`). No volver a agregarlo.
- Letrero de la fonda (pedido de Leonardo, 30 dic 2026): tabla de madera pintada en el mesón (`img/eventos/letrero-fonda.webp`) con un nombre distinto en cada pasada, al azar y sin repetir hasta que hayan salido los seis (`NOMBRES_FONDA`, `nombreFonda()`): Tiquitiqui Trip, Cueca sobre Ruedas, Donde Don Mark, Aquí Me Bajo Yo, La Suegra Va Atrás y El Huaso Perdido. En celular la tabla va en el techo, porque la baranda la taparía en el mesón. Los mismos en los tres idiomas. Sin alcohol.
  Letra: `assets/fonts/fonda-mark.woff2`, recorte de Lobster (OFL) que trae solo las letras de esos nombres: si se agrega uno, volver a recortarla con las letras nuevas.
- Derechos y autoría (pedido de Leonardo, 30 dic 2026): `LICENSE` (todos los derechos reservados, en español e inglés, con las excepciones de terceros) y un aviso al comienzo de cada página y de cada archivo de `assets/`, que pone `tools/autoria.py` dentro del comando de siempre: cambiarlo ahí, no a mano.
  La consola del navegador también muestra el crédito de GestixPro. Material nuevo de terceros: sumarlo a `LICENSE`.
- Valla de GestixPro, texto nuevo (pedido de Leonardo, 30 dic 2026; reemplaza "Sitios web, software y apps", la dirección gestixpro.cl y "Haz clic aquí"): logo GestixPro, "Agencia Digital", "¿Tu negocio sin web?" (`valla_txt`) y el botón "La quiero" (`valla_btn`), en ES/EN/PT. El clic lleva directo al portafolio: https://gestixpro.cl/#portafolio (si cambia ese id en gestixpro, cambiarlo aquí).
- **Videos, todos iguales (regla general, pedido de Leonardo, 30 dic 2026):** en la tarjeta de Mara, en las galerías de los destinos y en cualquier video nuevo, en los tres idiomas. Foto quieta con el botón redondo blanco abajo a la izquierda (`.g-play`, ícono `i-sigue`), nunca al medio, para no tapar caras ni subtítulos.
  Con el mouse encima se ven los primeros 3 segundos, sin sonido y una vez (`muestraVideo()`, en index.html y en tools/destinos/comun.js), y vuelve la foto. En celular, con movimiento reducido o en pantalla fija, solo la foto. El clic abre el video completo con sonido. Las muestras son recortes de 3 s: `mara-muestra.mp4` y `termas.mp4` (antes un ciclo de 15 s que se movía solo).
- Botón de WhatsApp de la tarjeta de Mara (30 dic 2026): mismo ancho en los tres idiomas; el texto debe caber en 222 px (por eso en portugués dice "Consultar uma viagem").
- Cotización, "¿Cómo nos conociste?" (pedido de Leonardo, 30 dic 2026): lista opcional `#c-conocio`, después de Detalles (Instagram, Google, ChatGPT u otra IA, Facebook, un amigo o familiar, un viaje anterior y otro medio). Si la persona elige, sale como última línea del mensaje de WhatsApp ("Los conocí por", `T.l.conocio`); si no, no aparece. Nada se guarda en el sitio. Opción nueva: textos `f_con_*` en es, en y pt.
- Letrero de la carretera con varios intermedios (pedido de Leonardo, 30 dic 2026; reemplaza "Pasado el punto intermedio queda solo el destino" y "Bienvenidos a ..."): los destinos a 250 km o más de Santiago llevan tres puntos intermedios y los más cercanos, uno. Se ve de a uno: cuando sus kilómetros llegan a 0 entra el que sigue, siempre con el destino final debajo; pasado el último queda solo el destino.
  Al llegar a 0 el destino, "¡Gracias por viajar con Mark Travels!" (`T.llegada`, ES/EN/PT) y parte de nuevo. En `distancias.csv`, columna `intermedio`, van en orden y separados con ">" (Mendoza: Los Andes > Uspallata > Potrerillos); el comando se detiene si la cantidad o el orden no calzan. `LETREROS` = nombre, km, nombre, km..., y al final el destino.
- Un solo clic (pedido de Leonardo, 30 dic 2026; reemplaza todo "doble clic" y "doble toque" de estas notas): la luna y los planetas se acercan y se alejan con un clic o un toque, y el dron y el proyector se guardan con un clic. `clic()` en planetas.js actúa al soltar, no al deslizar la página, y el segundo clic de quien hace doble clic por costumbre no deshace el primero. No volver a usar doble clic.
- Botón `#ver-fotos` con pulso (pedido de Leonardo, 30 dic 2026): cuando la persona guarda el dron o el proyector, un anillo muy tenue sale del botón cada 3 s (clase `llama`, `px-llama` en proximo.css), para mostrar que con él vuelven. Se detiene con el mouse encima, con la pausa y con movimiento reducido.
- Valla de GestixPro, orden (pedido de Leonardo, 30 dic 2026): logo a la izquierda, la pregunta centrada y el botón a la derecha. El botón dice "Lo quiero", con "o" (reemplaza "La quiero").
- Botón de pausa con pulso (pedido de Leonardo, 31 dic 2026): con las animaciones en pausa, `#pausa` lleva el mismo anillo tenue que el de las fotos (`llama` en index.html, igual a `px-llama`: si cambia uno, cambiar el otro). Es lo único que se mueve durante la pausa; por eso ahí no late el de las fotos. También al volver a entrar con la pausa recordada.
- Satélites para todos (pedido de Leonardo, 31 dic 2026; reemplaza "los satélites solo en Espacio"): con Tema real, de noche y cielo despejado o pocas nubes, cruza un satélite cada 45 a 90 s y uno de cada tres es un tren de nueve en fila (`lanzarSatelite()`, `programarSatelite()`; con el Easter Egg abierto, cada 18 a 30 s).
  Mismas condiciones que la estrella fugaz (`puedeFugaz()`): no salen en Año nuevo, con pausa, pantalla fija ni movimiento reducido. Tampoco en Aurora; en Espacio siguen los propios, de assets/constelaciones.js. Pasan detrás de nubes, luna, montañas, logo y textos. Sin ficha ni descripción.
- Año nuevo, 2 noches antes y 2 después (pedido de Leonardo, 31 dic 2026; reemplaza "desde el atardecer del 31"): desde el atardecer del 30 de diciembre hasta el amanecer del 3 de enero (noches del 30, 31, 1 y 2). La cuenta regresiva del logo también parte el 30 (hasta unas 27 horas y media). El 31 de día se ven el saludo y la cuenta. No correr `--og-home` en esas fechas. Navidad sigue igual.
- Fechas de los eventos (pedido de Leonardo, 31 dic 2026; reemplaza las de todas las notas anteriores): todos van 2 antes y 2 después, menos Fiestas Patrias. Se cambian en `eventoPorFecha()`.
  Navidad: del atardecer del 23 al amanecer del 27 de diciembre (noches del 23, 24, 25 y 26). Año nuevo: del atardecer del 30 de diciembre al amanecer del 3 de enero (noches del 30, 31, 1 y 2). San Valentín: del 12 al 16 de febrero, días completos, de día y de noche. Fiestas Patrias: del 11 al 26 de septiembre, días completos.
- Fuegos artificiales variados (pedido de Leonardo, 31 dic 2026): doce tipos en `TIPOS` (`lanzarFuegos()`): bola, crisantemo, doble, sauce, anillo, palma, espiral, giran (molinetes que dan vueltas), abejas, nube (polvo que titila y cruje, con humo), cruceta y flores (varios estallidos chicos). `sacar()` los reparte al azar: salen todos antes de repetirse y nunca dos iguales seguidos.
  Para que se vean naturales: siete colores (algunos cambian a mitad de camino), distintos tamaños, chispas que se apagan a distinto tiempo, cohetes que suben algo inclinados o serpenteando, y ritmo irregular, a veces dos casi juntos. La trayectoria de cada tipo está en `donde()`. Tipo nuevo: su fila en `TIPOS`, sus chispas en `nuevo()` y su camino en `donde()`; sin `ctx.filter`.
- Elegir los fuegos artificiales (pedido de Leonardo, 31 dic 2026): en el Easter Egg, Festividades, con Año nuevo puesto aparece una segunda fila (`.pruebas__fuegos`): Fuegos anteriores (los cinco tipos de antes, en `assets/fuegos-antes.js`, que se descarga solo si se eligen) o Fuegos actuales (los doce de `lanzarFuegos()`). El cambio es con fundido, no cuenta como simular y queda guardado en ese navegador (localStorage `mark-fuegos`), también al cerrar el menú, confirmar o recargar.
  Los visitantes que nunca eligieron ven los de `FUEGOS_WEB` (hoy "nuevos"): cambiar ahí ("antes") cuando Leonardo decida cuáles van para todos. Al elegir Año nuevo el submenú queda abierto. Si cambia `eventoPorFecha()`, corregir también las fechas de `DICE` en panel-pruebas.js.
- Menú Clima del Easter Egg en tres partes (pedido de Leonardo, 31 dic 2026; reemplaza "8 íconos en dos filas de 4"): arriba **Clima** (Despejado, Nubes, Lluvia, Nieve, Aurora: se elige uno); abajo **Sumar al clima** (Viento, Estrellas, Satélites: se encienden y apagan) y, aparte y al final, **Espacio** (celda ancha "Explorar", con sus seis vistas). Las partes están en `PARTES` y las celdas en `CELDAS.clima`, en ese orden. Espacio se queda en este menú: un ícono más en la barra dejaría los botones muy chicos en celular.
  Satélites (`SATS`, `elegirSatelite()`, `satMano`): Satélites (solos y trenes, lo que viene puesto), Satélite solo, Tren y apagado. El elegido pasa altiro y después cada 15 a 21 s. Solo de noche, despejado o con pocas nubes; con Aurora se suman a mano; en Espacio no, porque ya trae los suyos. Vuelven a lo normal al elegir clima u hora, con Real o al cerrar. Ícono: Tabler (Phosphor no tiene satélite).
- Fotos del próximo destino también en las festividades (pedido de Leonardo, 31 dic 2026; reemplaza "En las festividades y en Espacio se guardan"): en todas, igual que siempre: dron de día, proyector de noche, fotos del destino del letrero, y la van se corre para dejar espacio. Solo en Espacio se guardan.
  La carga del techo debe terminar antes del 52 % del largo de la van, para no tapar la abertura (`.px-base`): por eso la de Navidad mide 45,5 % en computador. Los pétalos de San Valentín que caen sobre la van la siguen con `--corre`. `.escena.px-fuera` = fotos afuera: en pantalla fija esconde el letrero (en Año nuevo va a la izquierda) y pone el trineo más lejos. Festividad nueva: revisar con el dron, el proyector y `?fija=1`.
- Árboles del camino según la estación (pedido de Leonardo, 31 dic 2026; aprobó la muestra): álamos y árboles de copa redonda en `assets/arboles.js` (se descarga después de cargar la página; al cambiarlo, subir `VA`) e `img/arboles/` (`alamo-` y `copa-` + primavera, verano, otono, invierno; hechos en Canva, fondo quitado). Van detrás de letreros, van y fotos y delante de las montañas (`.arboles`, z-index 2),
  más lentos que los letreros (150 y 95 px/s) y en grupos irregulares con tramos vacíos (`GRUPOS`, `hueco`). `medir()` limita el alto para que nunca toquen botones ni logo; si no caben (celulares de poca altura), no salen. En celular, solo la fila de cerca y grupos de uno o dos.
  La estación sale de la fecha de Chile (`estacion()` en index.html: 21 mar, 21 jun, 23 sep, 21 dic); en Fiestas Patrias, siempre primavera. En Claro, Oscuro, Tema real y Simulado; hojas (otoño) y pétalos (primavera) que caen, solo en Tema real. En festividades, menos árboles; ni en Navidad de noche (está el árbol grande) ni en Espacio. En pantalla fija, dos grupos quietos (uno en celular), sin festividad.
  Easter Egg: Hora > Estación (cuatro variantes y se apaga; cuenta como simular). Para revisar: `?estacion=otono` (o primavera, verano, invierno).
