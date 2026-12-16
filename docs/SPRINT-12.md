# Sprint 12 - Estabilización, organización e integración final KOH / SIMON

## Objetivo

Organizar los recursos 3D del prototipo dentro del repositorio principal, mantener el modelo runtime sin cambios y cerrar discrepancias verificables de controles y renderizado. Las geometrías y físicas no se ajustan sin observación en navegador.

## Historias de usuario

- Como desarrollador, quiero ubicar claramente las fuentes 3D, los modelos usados por Blender y sus exportaciones para mantener el proyecto sin una estructura anidada.
- Como usuario, quiero que la ayuda describa cómo funciona realmente la cámara y que la escena no renderice continuamente mientras una demo la cubre.
- Como equipo, queremos distinguir las comprobaciones realizadas de las validaciones manuales pendientes.

## Tareas técnicas y estado

| ID | Prioridad | Tarea | Estado |
|---|---|---|---|
| SP12-01 | P0 | Reorganizar fuentes Blender, GLB de entrada, exportación de prototipo y documentación sin duplicar recursos. | Implementada; archivos conservados en la nueva estructura. |
| SP12-02 | P0 | Actualizar las rutas del script Blender y documentar sus salidas y atribuciones. | Implementada; ejecución del script con Blender pendiente. |
| SP12-03 | P0 | Preservar el GLB runtime en `public/models/` y comprobar que Vite lo publique. | Implementada; ruta verificada en build. |
| SP12-04 | P0 | Revisar spawn, camino, plataformas, puentes, colliders, edificios y movimiento sin cambios físicos no verificados. | Inspección de código completada; tránsito y colisiones pendientes de prueba manual. |
| SP12-05 | P1 | Alinear la ayuda en pantalla con el control de cámara por arrastre de puntero/táctil. | Implementada; comportamiento pendiente de validación manual. |
| SP12-06 | P1 | Usar render bajo demanda mientras una demo está seleccionada. | Implementada; ahorro real de GPU no perfilado. |
| SP12-07 | P1 | Evaluar carga, sombras, raycasts y rendimiento del mundo y del Hero sin degradar calidad visual. | Revisión estática parcial; perfilado y mediciones pendientes. |
| SP12-08 | P1 | Actualizar README, integrar la documentación del prototipo y registrar los escenarios manuales. | Implementada. |

## Criterios de aceptación

- No queda una carpeta de proyecto independiente `KOH_Simon_Path_Prototype/` en la raíz.
- Se conservan el `.blend`, los GLB fuente, la exportación del prototipo y sus atribuciones; no hay una segunda copia de los modelos.
- El script Blender resuelve rutas desde la raíz del repositorio y escribe en `assets/3d/`.
- La aplicación sigue cargando `public/models/simon-world.glb` y las demos conservan su comportamiento.
- No se modifican la geometría del mundo, los colliders ni los parámetros de movimiento sin pruebas visuales/físicas.
- `npm run build` termina correctamente y los escenarios no verificados quedan identificados como pendientes.

## Validación manual pendiente

1. Abrir la experiencia y revisar el spawn sobre BIENVENIDO.
2. Recorrer desde BIENVENIDO al camino, en ambos sentidos, y cruzar las uniones y puentes existentes.
3. Comprobar que el avatar no cae de las islas y que las colisiones con barandas, edificios y objetos interiores coinciden con su geometría.
4. Probar WASD, flechas, orientación del avatar, movimiento diagonal y salto/aterrizaje.
5. Revisar cámara, animaciones de reposo/caminata/salto y cámara interior de SIMON Suite.
6. Entrar y regresar de Ventas, Compras e Inventario con `E`; revisar sus demos.
7. Verificar la miniatura del Hero y la carga del modelo runtime tras la reorganización.
8. Observar el rendimiento con la experiencia abierta y con una demo seleccionada.
9. Abrir el `.blend` con Blender 4.5+ y ejecutar `tools/blender/build_path_scene.py` para comprobar el flujo de regeneración.

No se ejecutaron pruebas E2E, automatización de navegador, capturas ni pruebas físicas. La compilación no sustituye los escenarios manuales anteriores.
