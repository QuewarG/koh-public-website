# Sprint 9 — Integración del nuevo mundo 3D SIMON

**Proyecto:** KOH Public Website  
**Objetivo:** sustituir la representación provisional por el escenario Blender, preservando el controlador, las estaciones, las demos y la navegación existentes.  
**Estado:** Implementación integrada; validación visual y funcional manual pendiente.

## Tareas

| ID | Tarea | Estado |
|---|---|---|
| SP9-01 | Preparar un recurso GLB web optimizado y conservar intactos los archivos originales. | Completada: WebP de alta calidad, imágenes fallback redundantes retiradas y recurso final de 31,1 MB; Three.js carga la extensión sin dependencias npm nuevas. |
| SP9-02 | Sustituir la geometría provisional por el GLB compartido entre preview e immersive. | Parcial: se corrigió la búsqueda de nodos normalizados por GLTFLoader y se ocultó el avatar estático duplicado; falta revisión visual manual. |
| SP9-03 | Adaptar encuadres e iluminación al recorrido longitudinal. | Parcial: exposición/color space explícitos, luz embebida de 1092.8 retirada y cámara con oclusión básica; falta validación visual en escritorio y móvil. |
| SP9-04 | Reubicar las estaciones y conservar sus identificadores e interacción con E. | Parcial: se conservan `ventas`, `compras` e `inventario` y sus anclas; falta comprobar proximidad y acceso a pie. |
| SP9-05 | Integrar el personaje del prototipo sin reemplazar el controlador. | Parcial: se corrigió la búsqueda del nodo riggeado y se conserva el ciclo Mixamo sobre el cuerpo Rapier; falta validar escala, orientación y animación en navegador. |
| SP9-06 | Adaptar colisiones de plataformas, recorrido, puentes, edificios y límites. | Parcial: se corrigió que `visible={false}` impedía a Rapier generar los colliders y se invirtió el winding del camino, cuya cara superior tenía normal hacia abajo. Se mantienen trimesh por superficie, cajas de edificios y límites. La abertura del perímetro del Skyport estaba orientada a +Z, contra la salida del recorrido hacia -Z, y bloqueaba el avance; se orientó hacia -Z. La simulación local del segmento confirma el bloqueo anterior y el paso con la abertura corregida. Contacto puntual confirmado en las diez superficies con geometría GLB real; falta validar el recorrido continuo en navegador. |
| SP9-07 | Preservar el ingreso, salida y retorno de las tres demos DOM. | Parcial: se conservaron los IDs y `ExperiencePage`; falta recorrido manual en las tres estaciones. |
| SP9-08 | Mantener la música ambiental y su ciclo de vida actual. | Parcial: se conserva `AmbientAudioControl` y el recurso existente; falta comprobar reproducción y retorno en navegador. |
| SP9-09 | Compilar y registrar el estado real de la integración. | Completada: `npm.cmd run build` terminó correctamente; la validación visual/funcional queda pendiente. |

## Decisiones técnicas

- `SimonWorldCanvas` sigue compartiendo el componente de mundo entre el Hero y `/experiencia`; preview no monta avatar, física ni controles.
- El GLB visual está en `public/models/simon-world.glb`. `KOH_Simon_Path_Prototype.glb` y el `.blend` originales no se alteraron.
- El GLB usa `EXT_texture_webp` como extensión requerida para evitar duplicar cada textura. Three.js 0.172 contiene soporte para esa extensión.
- Rapier utiliza mallas trimesh únicamente para las cinco plataformas, el camino y los cuatro puentes; usa colliders simples para edificios y perímetros.
- Las demos y `AmbientAudioControl` no se reconstruyeron ni cambiaron sus reglas de negocio.
- El avatar exporta esqueleto y clips. Se usa el clip Mixamo de 1,17 s como ciclo de caminata según la velocidad horizontal de Rapier; el cuerpo físico y el controlador se conservan.
- La causa de que no se cargara el avatar ni los colliders de recorrido era la normalización de nombres de GLTFLoader (`PropertyBinding.sanitizeNodeName`); las consultas ahora normalizan los nombres de Blender antes de resolverlos.
- La escena GLB incluía una luz direccional con intensidad 1092.8. Se excluye esa luz y se conserva la iluminación React de día; el canvas fija ACES, exposición 1 y salida sRGB.
- El spawn anterior en z=38 quedaba al extremo del recorrido. Se reubicó en x=0, z=34 sobre el camino: la superficie medida allí es y=9.58 y el cuerpo aparece a y=9.61, con 3 cm de separación.
- La parte superior del deck Skyport está en y=9.535; el camino en el punto seguro de aparición z=34 está en y=9.58. El cuerpo aparece a 3 cm sobre esa superficie; el pie de la cápsula coincide con el origen del cuerpo.
- `?rapierDebug=1` activa la visualización temporal de Rapier en `/experiencia`; sin ese parámetro se mantiene desactivada.

## Validación pendiente

Probar manualmente en `npm run dev`: preview del Hero en escritorio/móvil, exposición/materiales, encuadres y oclusión de cámara, aparición y escala/animación del avatar, continuidad Skyport-camino-puentes-islas, colisiones y límites, llegada a cada estación con E, entrada/retorno de Ventas/Compras/Inventario y audio al salir de la experiencia.


