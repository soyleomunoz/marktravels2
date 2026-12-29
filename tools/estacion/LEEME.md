# Estación Espacial Internacional y astronauta (Easter Egg, Espacio > Estación)

Las hojas de fotogramas de `img/estacion/` se renderizaron en Blender (Cycles) con modelos 3D de la NASA, libres de derechos de autor:
https://github.com/nasa/NASA-3D-Resources (International Space Station (D) IGOAL y Extravehicular Mobility Unit). El crédito "Modelos 3D: NASA" sale en la ficha: no quitarlo.

1. Bajar los dos `.glb` y quitarles la compresión Draco (con @gltf-transform) a `/tmp/gt/iss.glb` y `/tmp/gt/emu.glb`.
2. `pip install bpy` y correr `r_iss.py` (41 cuadros de 760x420) y `r_as.py` (180 de 200x232). Las rutas de salida están en cada archivo.
   Para verla de cerca, además `r_hd.py` (un cuadro de 2400x1326) y `r_ashd.py` (180 de 340x394).
3. `hojas.py` arma las hojas: `estacion.webp` (5 columnas), `astronauta.webp` (15 columnas) y sus versiones `-m` para celular.
