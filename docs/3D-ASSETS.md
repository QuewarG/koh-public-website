# Recursos 3D de KOH / SIMON

## Estructura y uso

- `assets/3d/source/KOH_Simon_Path_Prototype.blend`: escena editable de Blender; sus imágenes están empaquetadas.
- `assets/3d/source/models/`: los seis GLB fuente que importa el generador del prototipo.
- `assets/3d/archive/KOH_Simon_Path_Prototype.glb`: exportación conservada del prototipo; no la carga la aplicación.
- `tools/blender/build_path_scene.py`: script para volver a generar la escena, una exportación prototipo y un render.
- `assets/3d/previews/`: destino de renders generados; está excluido de Git.
- `public/models/simon-world.glb`: modelo que carga la aplicación web. No se genera con el script del prototipo ni se reemplaza por su exportación.

El proyecto Blender separa ambiente, modelos, recorrido, cámaras e iluminación. La escena de prototipo representa un recorrido visual con plataformas y puentes; no contiene las físicas, colisiones, controles ni demos de la aplicación.

## Abrir y regenerar

Se requiere Blender 4.5 o posterior.

1. Abre `assets/3d/source/KOH_Simon_Path_Prototype.blend`.
2. Usa la cámara activa (teclado numérico `0`) para ver el encuadre. Pulsa `F12` para renderizar y `Esc` para volver a la escena.
3. Para regenerar desde la raíz del repositorio:

   ```bash
   blender --background --python tools/blender/build_path_scene.py
   ```

El script carga los GLB desde `assets/3d/source/models/`, guarda el `.blend` en `source/`, exporta el GLB a `archive/` y escribe el render en `previews/`. El GLB de archivo no es una salida optimizada para producción web.

El recorrido prototipo se construyó como una curva de camino en Blender después de revisar que `green_path_fly-through.glb` contenía piezas desconectadas y un objeto de prueba. Se mantienen los modelos fuente usados por la escena; no se conservó ese GLB de referencia descartado.

## Referencias académicas

La organización de ambiente, modelos, recorrido, cámaras e iluminación toma como referencia conceptual las sesiones 7 y 8 del repositorio académico; no copia implementaciones ni depende de React:

- [Sesión 7](https://github.com/Univalle-Code/diseno-experiencias-web-3d/tree/master/sesion-7/sesion-7-final)
- [Sesión 8](https://github.com/Univalle-Code/diseno-experiencias-web-3d/tree/master/sesion-8/sesion-8-start)

## Atribución de modelos (CC BY 4.0)

Modelos usados con transformaciones, cambios de escala y recontextualización:

- **City Building Downtown 02** — jimbogies: [Sketchfab](https://sketchfab.com/3d-models/city-building-downtown-02-7fbeffa5e541493ba65a0ec27dd295ef)
- **Science Centre of Colorina** — Dreaming Dogg: [Sketchfab](https://sketchfab.com/3d-models/science-centre-of-colorina-56aae120274c42a18dc6834a60f6af31)
- **Magic Tree** — Igor Zukowicz: [Sketchfab](https://sketchfab.com/3d-models/magic-tree-ba0869cea1944722825abf4d18a6ae41)
- **Chibi Bald Business Man Walk** — sameka: [Sketchfab](https://sketchfab.com/3d-models/chibi-bald-business-man-walk-09b57673f1764047bbf67a143932c45f)
- **Stylized Bridge** — glezova: [Sketchfab](https://sketchfab.com/3d-models/stylized-bridge-dea55cb580e44d458e84d4455eda5de8)
- **FREE SkyBox In The Cloud** — Paul: [Sketchfab](https://sketchfab.com/3d-models/free-skybox-in-the-cloud-b270497defe24f9cb497b9a075eeb28f)
