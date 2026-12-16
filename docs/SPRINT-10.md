# Sprint 10 — Físicas, salto, colisiones y sombras del mundo SIMON

**Proyecto:** KOH Public Website  
**Objetivo:** completar el movimiento físico del avatar, habilitar salto grounded, clasificar colisiones del escenario y mejorar sombras sin alterar el mundo ni las demos.  
**Estado:** correcciones tecnicas aplicadas; validacion fisica, visual y de navegacion manual pendiente.

**Nota:** se incorporaron controles acotados de orbit/pan/zoom solo a preview, pose de reposo procedural sobre los huesos de brazos y colliders segmentados para el edificio central. Las zonas de interaccion se anclan a accesos medidos del GLB; la experiencia completa requiere validacion manual.

**Nota:** el nodo del avatar del GLB tiene frente local +Z y el controlador calcula avance con -Z como frente. La rotacion visual compensa ese desfase sin invertir el movimiento fisico. Los IDs de las estaciones se conectan explicitamente con sus demos React DOM; la entrada y el retorno requieren validacion en navegador.

## Historias

- **HU-01:** Como visitante, quiero caminar y saltar sobre las superficies transitables sin perder la respuesta física del mundo.
- **HU-02:** Como visitante, quiero que las barandas y edificios actúen como obstáculos, mientras los detalles decorativos no bloquean el recorrido.
- **HU-03:** Como visitante, quiero distinguir volumen y profundidad mediante sombras coherentes con la iluminación diurna.

## Tareas

| ID | Tarea | Estado |
|---|---|---|
| SP10-01 | Incorporar Space como accion de salto de pulsacion unica con impulso Rapier. | Parcial: se conserva el impulso de Rapier y la pulsacion unica; velocidad vertical objetivo 6.2 m/s con compensacion de velocidad residual. Validar altura y aterrizaje en navegador. |
| SP10-02 | Detectar suelo con raycast inferior, exclusion del cuerpo propio y normal ascendente. | Parcial: raycast inferior excluye el cuerpo y el diagnostico `?movementDebug=1` informa grounded y collider de contacto; validacion durante juego pendiente. |
| SP10-03 | Auditar superficies y anadir colision selectiva para pasamanos del camino, conservando edificios, limites y mallas transitables. | Parcial: puentes con cubiertas segmentadas y limites laterales simplificados; postes en accesos excluidos. Validacion fisica manual pendiente. |
| SP10-04 | Mantener fuera de colision las guias, inlays, lineas y detalles decorativos. | Parcial: mallas decorativas de los puentes ya no integran el collider de suelo y se excluyen postes junto a las bocas; falta recorrido manual. |
| SP10-05 | Habilitar recepción y emisión selectiva de sombras en el GLB y el avatar. | Parcial: renderer, luz y flags selectivos configurados; falta revisar sombras, legibilidad y rendimiento visualmente. |
| SP10-06 | Compilar y revisar TypeScript sin alterar las demos ni preview. | Completada: `npm.cmd run build` finalizó sin errores TypeScript ni de compilación. |
| SP10-07 | Alinear la orientacion visual del avatar con el eje frontal real y el movimiento. | Parcial: eje +Z del GLB compensado con giro visual; validar WASD, flechas, diagonales y animacion en navegador. |
| SP10-08 | Conectar cada estacion con su demo React DOM y retorno al mundo. | Parcial: mapeo explicito de ventas, compras e inventario a las demos existentes; validar E, cada demo y retorno en navegador. |
| SP10-09 | Permitir manipular la camara de la miniatura sin alterar la experiencia inmersiva. | Parcial: controles Orbit independientes en preview, leyenda eliminada, zoom limitado y pan acotado; validar contencion y boton de inicio visualmente. |
| SP10-10 | Usar las animaciones del GLB y resolver postura de reposo del avatar. | Parcial: clip estatico Take 001 como base, clip mixamo para caminar y pose procedural de hombros en reposo/salto; validar postura y transiciones visualmente. |
| SP10-11 | Impedir el ingreso fisico al edificio principal SIMON Suite sin bloquear el acceso del puente. | Parcial: paredes simplificadas basadas en la envolvente medida y tope interior en el umbral alineado con el puente; validar recorrido en navegador. |
| SP10-12 | Mostrar proximidad y abrir la demo correspondiente en cada estacion. | Parcial: radio ampliado, anclas de acceso de Compras/Inventario, mensaje "Presiona E para explorar" y mapeo a las tres demos; validar E y retorno manualmente. |

## Reglas de aceptación

- Space genera un único impulso al presionar; solo se acepta si un raycast bajo el avatar detecta una superficie con normal Y ≥ 0.55.
- El salto conserva gravedad, cápsula, cuerpo dinámico y resolución de colisiones Rapier; no modifica directamente la posición vertical.
- WASD/flechas conservan movimiento relativo a cámara y giro suave.
- Las cinco plataformas, el camino y los cuatro puentes siguen siendo transitables; barandas y edificios pueden bloquear el paso, los detalles decorativos no.
- Los meshes relevantes reciben sombras y los elementos estructurales seleccionados las proyectan sin habilitar indiscriminadamente todos los objetos como emisores.
- Preview permanece sin cambios; los IDs `ventas`, `compras` e `inventario` se conectan expl?citamente con sus demos React DOM y retorno al mundo. Validar cada entrada y salida manualmente.
- Las pruebas funcionales de salto, continuidad, colisiones y sombras se verifican manualmente en navegador antes de cerrar las tareas parciales.

## Definition of Done

- Build y TypeScript exitosos.
- Pruebas manuales en camino, puentes y plataformas, incluidos salto y aterrizaje.
- Verificación de obstáculos laterales, edificios, estaciones y límites sin barreras decorativas inesperadas.
- Sombras visibles en avatar, estructuras y superficies, con rendimiento aceptable.
- Ninguna demo, navegación o vista preview regresiva.
