# Sprint 13 - Estabilización de físicas, avatar, cámaras y carga 3D

## Objetivo

Estabilizar las colisiones del mundo existente, la orientación y animación del avatar, las cámaras de preview e inmersiva y la carga inicial de `simon-world.glb`, conservando las islas, el recorrido, la conexión BIENVENIDO-carretera y las demos actuales.

## Diagnóstico

- El GLB runtime contiene 2.549 nodos y 1.345 mallas. La escena usa cuatro mallas de cubierta, un collider cilíndrico para Skyport y la cubierta de carretera; tres puentes usan malla filtrada a las caras superiores transitables y el puente central usa segmentos simplificados.
- Los límites circulares de plataforma y los railes/postes del camino protegen bordes y accesos. Las mallas de edificio de SIMON Suite y los muebles del showroom tienen colisión; las tres estaciones restantes usan cajas.
- Los tres troncos añadidos por código no tenían collider. Los postes del camino se preparaban como mallas trianguladas individuales aunque su función solo requiere un volumen aproximado.
- La recuperación al spawn ya existía, pero su umbral permitía que el avatar descendiera hasta `y < 5` desde superficies próximas a `y = 9.5`.
- La orientación local del avatar importado es `+Z`; el controlador se mueve hacia `-Z` cuando la cámara inicia en yaw cero. La compensación de 180° ya estaba aplicada visualmente; se centralizó para que spawn, movimiento y recuperación usen la misma convención.
- Preview crea sus `OrbitControls` dentro de su `Canvas`; la tercera persona usa otra cámara R3F y un estado de órbita local al controlador. No comparten instancia ni estado.
- El modelo se solicitaba al montar el Canvas del Hero y su `Suspense` usaba `fallback={null}`, por lo que la landing podía mostrar un hueco. Los consumidores R3F ya compartían la caché de `useLoader` por cargador y URL.
- El GLB ofrece un clip Mixamo de caminata, uno largo de base y un `ArmatureAction` cuyos huesos no corresponden al rig Mixamo del avatar; no hay un clip de salto inequívoco para este personaje.

## Historias de usuario

- Como visitante, quiero que el avatar permanezca sobre las superficies transitables y encuentre obstáculos físicos en troncos, edificios y límites.
- Como visitante, quiero que una caída fuera del escenario me devuelva al spawn sin alterar el mundo.
- Como visitante, quiero que el avatar mire al recorrido y que su locomoción refleje el movimiento físico.
- Como visitante, quiero que la cámara de la miniatura pueda orbitar sin cambiar la cámara de la experiencia inmersiva.
- Como visitante, quiero ver una pantalla de carga y poder reintentar si el mundo 3D no se descarga.

## Tareas técnicas y estado

| ID | Prioridad | Tarea | Estado |
|---|---|---|---|
| SP13-01 | P0 | Auditar decks, bordes, edificios, camino, cuatro puentes y objetos excluidos de colisión. | Auditoría estática GLB/código completada; contacto físico y continuidad visual pendientes. |
| SP13-02 | P0 | Simplificar los colliders de postes y añadir colisión cilíndrica a los tres troncos procedurales. | Implementada; colisión real pendiente de navegador. |
| SP13-03 | P0 | Recuperar al spawn ante caídas, con umbral más próximo a la altura de las plataformas. | Umbral actualizado a `y < 8.25`; prueba de caída pendiente. |
| SP13-04 | P0 | Alinear la orientación del modelo con el eje de movimiento y la orientación inicial. | Convención de frente centralizada; WASD, flechas y giro visual pendientes de revisión manual. |
| SP13-05 | P0 | Normalizar diagonales y mantener reposo/caminata coherentes con velocidad y salto. | Diagonal ya se normalizaba; velocidad de caminata compartida y escala de animación ligada a Rapier. No existe clip de salto identificado; animación completa pendiente de evaluación visual. |
| SP13-06 | P0 | Mantener separadas cámara Orbit de preview y cámara de tercera persona. | Código inspeccionado: Canvases, cámaras y refs independientes; comportamiento visual pendiente. |
| SP13-07 | P1 | Iniciar la precarga del modelo en la app y mostrar una pantalla de carga hasta el primer frame del mundo. | Implementada con `useLoader.preload` y caché compartida por loader/URL; progreso porcentual no disponible con esta estrategia. |
| SP13-08 | P1 | Mostrar error recuperable y permitir reintentar sin descargar el modelo dos veces. | Implementada con error boundary, limpieza de caché R3F y reintento; descarga interrumpida no probada. |
| SP13-09 | P1 | Compilar TypeScript y preparar escenarios de validación manual. | `npm run build` completado; escenarios físicos y visuales incluidos abajo y pendientes de validación manual. |

## Estrategia de colliders

- Se conservan las mallas de cubierta existentes para Ventas, SIMON Suite, Compras e Inventario, el cilindro de soporte de Skyport y la carretera; no se modifica la geometría visual ni el ajuste de la isla BIENVENIDO.
- Se conservan las cubiertas filtradas de Ventas, Compras e Inventario y los cuboids por perfil del puente a SIMON Suite.
- Se mantienen los límites perimetrales segmentados, los guardarraíles laterales de puentes, las barandas y obstáculos de la carretera, las cajas de Ventas/Compras/Inventario y las mallas del primer nivel de SIMON Suite.
- Los postes repetidos de las barandas se representan con cajas alineadas a sus bounds mundiales; las dos mallas largas de barandas mantienen collider de malla y sus aberturas de acceso existentes.
- Los tres troncos creados proceduralmente reciben cilindros de radio `0.24 m` y semialtura `0.925 m`; no se añaden colliders a copas, piedras, cristales, rótulos ni otros detalles decorativos.
- La recuperación existente al spawn se activa al caer por debajo de `y = 8.25`; no es una validación de huecos ni reemplaza la comprobación de cada unión.

## Cámara, avatar y carga

- Las cámaras continúan separadas por cada instancia de `Canvas`. OrbitControls existe solo en preview; cámara, yaw/pitch y seguimiento pertenecen al controlador inmersivo.
- El yaw de frente del modelo (`+Z` local frente a `-Z` de avance inicial) es una constante compartida por el avatar, el giro al caminar y la recuperación. El cuerpo Rapier mantiene su propia orientación bloqueada.
- La velocidad física y la velocidad de referencia de la animación comparten `5.2 m/s`; la animación de caminata se atenúa cuando el avatar se detiene o tiene velocidad vertical de salto/caída.
- `App` inicia `useLoader.preload` al montar. Avatar, preview, colliders y experiencia usan el mismo `GLTFLoader` y URL, por lo que reutilizan la caché R3F. El overlay se retira al primer frame con la escena lista; ante fallo presenta un botón de reintento que limpia esa entrada de caché.
- El indicador es indeterminado: no se reporta porcentaje de bytes, ya que el método de precarga compartida no expone progreso de transferencia.

## Criterios de aceptación

- La geometría de mundo y la conexión BIENVENIDO-carretera permanecen intactas.
- Hay colliders de suelo en las superficies configuradas, obstáculos físicos en estructuras seleccionadas y recuperación al spawn ante una caída profunda.
- Los troncos bloquean el paso sin colisionar con sus copas decorativas.
- WASD y flechas conservan el movimiento normalizado y el modelo comparte su eje frontal con el movimiento.
- Preview e inmersión conservan cámaras independientes y controles propios.
- La app carga el GLB una sola vez por caché compartida, muestra una espera al inicio y ofrece reintento ante error.
- Las demos no cambian.
- `npm run build` finaliza sin errores TypeScript.

## Validación manual pendiente

1. Abrir la landing en conexión lenta: observar el indicador, la transición al Hero y que la escena no quede vacía.
2. Desconectar/interrumpir la descarga y comprobar el mensaje de error y el reintento.
3. Entrar a `/experiencia`; revisar spawn y orientación hacia la salida de BIENVENIDO.
4. Probar W, S, A, D, flechas y diagonales; observar giro, reposo, caminata, salto y aterrizaje.
5. Recorrer las cinco islas, la carretera y los cuatro puentes en ambos sentidos, revisando uniones y posibles huecos.
6. Probar colisiones con edificios, troncos, railes, postes, barandas y límites; verificar que objetos decorativos no bloqueen indebidamente.
7. Provocar una caída controlada en un borde y comprobar la recuperación al spawn.
8. Orbitar/zoom/pan en la miniatura y después abrir la experiencia; comprobar que no se herede la orientación de cámara.
9. Entrar y regresar de Ventas, Compras e Inventario.
10. Evaluar rendimiento en carga inicial y durante el recorrido.

No se ejecutaron navegador, E2E, automatización, capturas ni pruebas físicas. La auditoría de nombres, bounds y estructura del GLB es estática; no demuestra la transitabilidad en Rapier.
