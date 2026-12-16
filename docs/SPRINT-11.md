# Sprint 11 - Recuperacion de estabilidad y reconstruccion del recorrido 3D

**Objetivo:** estabilizar la camara de entrada y el avatar; validar un unico puente como prototipo antes de extender cambios.

## Resultados y tareas

| ID | Resultado | Tarea | Estado |
|---|---|---|---|
| SP11-01 | Auditoria | Identificar regresiones con Git, codigo, documentacion y GLB. | Completada: no hay commits del controlador funcional posteriores al Sprint 1; Sprint 9 documenta Mixamo conducido por velocidad horizontal. |
| SP11-02 | Experiencia inicial y camara | Sincronizar el primer encuadre inmersivo con la disponibilidad del avatar y conservar Orbit de preview. | Parcial: la camara inmersiva se posiciona una vez detras del avatar, acorta la distancia dentro de SIMON Suite para mantener la vista en el interior y evita que cristales transparentes fuercen una posicion exterior. Validacion visual pendiente por el usuario. Preview no se modifico. |
| SP11-03 | Movimiento y animaciones | Usar el clip Mixamo para caminar y evitar competencia del clip estatico; conservar controles y giro. | Parcial: el GLB contiene `Bip001|mixamo.com|Layer0` (1,167 s) y `Bip001|Take 001|BaseLayer` (67,292 s, pistas estaticas). El action Mixamo permanece reproduciendose y su peso sigue suavemente la velocidad horizontal de Rapier; la pose procedural solo se aplica cuando el peso de caminata es casi cero. Validacion manual pendiente. |
| SP11-04 | Salto y estabilidad fisica | Mantener cuerpo dinamico, capsula, gravedad, raycast y salto de pulsacion unica. | Parcial: no se alteraron parametros fisicos en esta revision; se conserva el objetivo de 5,2 m/s. Aterrizaje y continuidad requieren validacion manual. |
| SP11-05 | Puentes de acceso a Ventas, Compras e Inventario | Separar cubiertas transitables de barandas, medir uniones y ajustar los accesos revisados. | Parcial: las tres cubiertas ajustadas conectan sus plataformas con el borde cercano del camino. Se abrieron las barandas correspondientes y se retiraron los postes de las bocas. Falta validar los recorridos con el avatar en navegador; el puente central a SIMON Suite no se cambio. |
| SP11-06 | Conservar funcionalidades | Preservar Orbit preview, estaciones, demos y navegacion. | Parcial: las fachadas de Ventas, Compras e Inventario miran hacia sus puentes; anclas y colliders siguen sus orientaciones. Se recolocaron los rotulos de Compras e Inventario. El edificio SIMON Suite usa colision de sus mallas reales en el primer nivel, y los estantes/mostrador tienen colliders junto a sus geometrías visuales. Validación visual y física pendiente por el usuario. No se modificaron preview ni demos. |
| SP11-07 | Build | Revisar TypeScript y compilar. | Completada: `npm.cmd run build` paso; Vite mantiene el aviso de chunk grande. |
| SP11-08 | Conectar Skyport moviendo la isla | Parcial: la isla se alineó con la punta terminal existente de la carretera (x≈0, z≈39); se amplió el collider circular de soporte para cubrir el deck, y el acceso perimetral quedó orientado hacia esa punta. Se aumentó el rótulo BIENVENIDO y la emisión local de la plataforma. La carretera no se deformó ni se añadió un puente. Validación visual y de tránsito pendiente por el usuario. |

## Validacion pendiente

En `npm run dev`, comprobar la primera apertura de `/experiencia`, el seguimiento de camara, reposo/caminata con WASD y flechas, direccion visual, salto/aterrizaje y el paso del puente prototipo desde el camino a Ventas. No cerrar el resultado del puente hasta resolver o confirmar visualmente el desnivel medido. No extender el collider prototipo a los otros puentes antes de esa validacion.
