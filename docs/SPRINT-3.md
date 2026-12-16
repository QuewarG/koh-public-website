# Sprint 3 — Avatar y movimiento en tercera persona

## 1. Propósito del sprint

Incorporar un avatar provisional al mundo SIMON construido en el Sprint 2 y permitir que el visitante lo controle en tercera persona. El objetivo es pasar de una escena observada desde una cámara fija a un entorno que el visitante pueda recorrer mediante controles básicos.

Este sprint debe mantener el mundo actual y concentrarse en el avatar, el desplazamiento, la orientación y la cámara de seguimiento. La implementación debe ser sencilla y servir como base para las colisiones e interacciones de etapas posteriores.

## 2. Objetivo

Permitir que el visitante controle un avatar provisional dentro del mundo SIMON mediante el teclado, mientras una cámara en tercera persona sigue al personaje y permite ajustar la vista con el ratón.

## 3. Referencias de aprendizaje

Tomar como referencia el repositorio académico del profesor:

[Repositorio: Diseño de Experiencias Web 3D](https://github.com/Univalle-Code/diseno-experiencias-web-3d)

En particular, revisar la **sesión 8**, dentro de `sesion-8/sesion-8-start`, y estudiar estos archivos:

- `src/pages/world/WorldPage.jsx`: composición de la experiencia, configuración de `Canvas` y mapa de controles de teclado.
- `src/pages/world/CharacterController.jsx`: separación del controlador del personaje, lectura de controles, actualización durante el ciclo de renderizado y relación entre personaje y cámara.

La sesión 8 utiliza `Ecctrl`, `EcctrlCameraControls`, `useKeyboardControls` y `@react-three/rapier`. Estos elementos son referencias para estudiar la organización y el comportamiento del controlador; **no implican que deban copiarse ni instalarse directamente** en KOH. Antes de incorporar una dependencia, evaluar su compatibilidad con React 18, Three.js y React Three Fiber actuales, su necesidad real y si introduce físicas o colisiones que están fuera del alcance de este sprint.

Adaptar los conceptos a la arquitectura existente de KOH, que utiliza React 18, TypeScript 5, Vite 6 y React Three Fiber 8.

## 4. Alcance

### Incluido

- Incorporar un avatar provisional construido con geometrías sencillas o un recurso liviano compatible con el proyecto.
- Ubicar el avatar inicialmente en una zona transitable del mundo SIMON.
- Implementar desplazamiento básico mediante teclado.
- Mapear `W`/`↑`, `S`/`↓`, `A`/`←` y `D`/`→` como pares de controles equivalentes.
- Calcular el desplazamiento continuo sobre el plano horizontal del terreno con delta de tiempo y relativo a la orientación horizontal de la cámara.
- Permitir avanzar, retroceder y desplazarse lateralmente.
- Girar suavemente el personaje hacia la dirección de desplazamiento.
- Implementar una cámara en tercera persona que siga al avatar desde atrás y ligeramente por encima.
- Permitir ajustar la orientación horizontal y vertical de la cámara con el ratón mediante Pointer Lock; Escape debe liberar la captura.
- Suavizar el seguimiento de la cámara para evitar movimientos bruscos.
- Mantener visible el mundo SIMON y sus estaciones durante el desplazamiento.
- Mantener el acceso a la experiencia desde la vista previa del Hero y el retorno a KOH.
- Mantener el modo `preview` del Hero sin avatar ni controles de juego; el avatar y los controles se activan en el modo `immersive`.
- Mostrar una indicación discreta de los controles disponibles en la experiencia inmersiva.
- Organizar la implementación por responsabilidades para facilitar la incorporación posterior de colisiones, animaciones y modelos definitivos.

### No incluido en este sprint

- Colisiones con edificios, terreno u otros objetos.
- Física avanzada, gravedad, saltos o detección de suelo.
- Detección de proximidad a estaciones.
- Colisiones con las edificaciones y físicas avanzadas; el avatar se desplaza sobre el plano del terreno sin estas restricciones en este sprint.
- Selección o entrada interactiva a edificios.
- Navegación entre módulos de SIMON Suite.
- Interfaces o demostraciones de ventas, compras e inventario.
- Animaciones complejas o sistema avanzado de locomoción.
- Modelo definitivo del avatar, rigging o modelado avanzado en Blender.
- Integración obligatoria de modelos GLB.
- Música, efectos de sonido o efectos visuales avanzados.
- Controles táctiles completos para dispositivos móviles, salvo ajustes básicos de usabilidad que no amplíen el alcance.

Estas capacidades corresponden a etapas posteriores de la evolución de la experiencia.

## 5. Historias de usuario

### HU-3.01 — Visualizar el avatar

**Como** visitante de la experiencia inmersiva,  
**quiero** ver un personaje dentro del mundo SIMON,  
**para** tener una representación visual del usuario que controlo.

**Criterios de aceptación**

- Dado que el visitante abre `/experiencia`, cuando termina de cargar el mundo, entonces aparece un avatar provisional en una zona transitable.
- El avatar tiene una orientación inicial coherente con el camino principal.
- El avatar tiene una escala visual proporcionada respecto al terreno y las edificaciones.
- El avatar no aparece en la vista previa del Hero.

### HU-3.02 — Desplazar el avatar mediante el teclado

**Como** visitante,  
**quiero** mover el avatar con el teclado,  
**para** recorrer el mundo SIMON.

**Criterios de aceptación**

- `W` y `↑` avanzan; `S` y `↓` retroceden; `A` y `←` desplazan a la izquierda; `D` y `→` desplazan a la derecha. Cada par ofrece la misma acción.
- El movimiento es continuo mientras se mantiene presionada una tecla y se detiene al soltarla.
- La velocidad de desplazamiento es consistente y no depende de la tasa de fotogramas.
- El movimiento se calcula en el plano horizontal del terreno usando el delta de tiempo y la orientación horizontal actual de la cámara; avanzar y retroceder siguen su dirección frontal y las acciones izquierda y derecha su dirección lateral.
- El personaje se orienta suavemente hacia la dirección de desplazamiento.
- No se implementan todavía colisiones; esta limitación debe quedar explícita y no debe presentarse como una validación de navegación física.

### HU-3.03 — Seguir al avatar con una cámara en tercera persona

**Como** visitante,  
**quiero** que la cámara siga al avatar desde atrás,  
**para** observar el personaje y el entorno mientras me desplazo.

**Criterios de aceptación**

- La cámara se ubica detrás y ligeramente por encima del avatar.
- La cámara mantiene al personaje dentro del encuadre durante el desplazamiento.
- El seguimiento es suave y evita saltos o vibraciones perceptibles.
- La cámara conserva una distancia y altura apropiadas para observar el camino y las estaciones.
- La cámara se actualiza correctamente cuando el personaje cambia de dirección.

### HU-3.04 — Orientar la cámara con el ratón

**Como** visitante,  
**quiero** ajustar la orientación de la cámara con el ratón,  
**para** observar el mundo desde diferentes ángulos sin perder el seguimiento del avatar.

**Criterios de aceptación**

- El movimiento horizontal del ratón permite rotar la vista alrededor del personaje.
- El movimiento vertical permite ajustar el ángulo de observación.
- La cámara tiene límites verticales para evitar giros invertidos o vistas inutilizables.
- Un clic dentro del área de la experiencia activa Pointer Lock para controlar la cámara con el ratón.
- Al presionar `Escape`, Pointer Lock se libera y el cursor vuelve a estar disponible.
- La rotación de la cámara no provoca movimientos inesperados del personaje.
- El control de cámara no impide utilizar simultáneamente el teclado para desplazarse.
- Al salir de la experiencia se libera cualquier Pointer Lock y se limpian los listeners de teclado y ratón.
- La interacción con el ratón no bloquea la navegación normal de la landing.

### HU-3.05 — Reconocer los controles disponibles

**Como** visitante,  
**quiero** consultar una indicación sencilla de los controles,  
**para** aprender a desplazar el avatar y orientar la cámara.

**Criterios de aceptación**

- La experiencia inmersiva muestra una ayuda discreta con las teclas de movimiento y el uso del ratón.
- La ayuda no oculta al avatar ni elementos importantes del escenario.
- La ayuda no aparece en la vista previa del Hero.
- La interfaz mantiene una presentación legible en los tamaños de pantalla contemplados por el proyecto.

## 6. Backlog de tareas

| ID | Tarea | Descripción | Criterio de finalización | Estado |
|---|---|---|---|---|
| SP3-01 | Revisar referencias y arquitectura actual | Inspeccionar la sesión 8 del repositorio del profesor y la arquitectura actual de `experience3d` en KOH. Identificar qué conceptos pueden adaptarse sin introducir dependencias innecesarias. | Existe una decisión técnica compatible con el stack actual y documentada en el informe de implementación. | Pendiente |
| SP3-02 | Crear el avatar provisional | Construir un personaje sencillo con geometrías básicas o un recurso liviano compatible. | El avatar se visualiza en el modo inmersivo, tiene escala y orientación inicial adecuadas y no aparece en el Hero. | Pendiente |
| SP3-03 | Implementar lectura de teclado | Configurar controles para `WASD` y flechas, con una abstracción clara de las entradas. | Las entradas se leen correctamente y se liberan al soltar las teclas o perder el foco de la experiencia. | Pendiente |
| SP3-04 | Implementar desplazamiento del avatar | Calcular movimiento continuo en el plano horizontal del terreno, con delta de tiempo y relativo a la orientación horizontal de la cámara. | El avatar avanza y se desplaza lateralmente según la cámara, con velocidad consistente e independiente de los FPS. | Pendiente |
| SP3-05 | Implementar orientación del personaje | Girar el avatar suavemente hacia la dirección de desplazamiento. | La orientación coincide con el movimiento y no presenta giros bruscos o invertidos. | Pendiente |
| SP3-06 | Implementar cámara de seguimiento | Crear una cámara de tercera persona que siga al avatar desde atrás y por encima. | El personaje permanece encuadrado y el seguimiento es suave durante el movimiento. | Pendiente |
| SP3-07 | Incorporar control de cámara con ratón | Activar Pointer Lock al hacer clic dentro de la experiencia y permitir rotación horizontal y vertical con límites apropiados. | El visitante orienta la cámara con el ratón, Escape libera Pointer Lock y al salir se limpian la captura y los listeners. | Pendiente |
| SP3-08 | Integrar controles y ayuda visual | Mostrar una indicación discreta de teclado y ratón únicamente en la experiencia inmersiva. | Los controles se entienden y la ayuda no interfiere con la visualización del mundo. | Pendiente |
| SP3-09 | Preservar los dos modos del mundo | Verificar que el modo preview siga siendo una vista contemplativa y que el modo immersive incluya avatar, movimiento y cámara de seguimiento. | El Hero conserva su vista previa y botón; `/experiencia` incorpora los controles sin duplicar el mundo ni alterar la landing. | Pendiente |
| SP3-10 | Validar movimiento y cámara | Probar el comportamiento con diferentes direcciones, cambios de orientación y tamaños de pantalla. | Se cumplen los criterios de aceptación de las historias de usuario y no hay errores bloqueantes. | Pendiente |

## 7. Definición de terminado (Definition of Done)

El Sprint 3 se considera terminado cuando:

- El avatar provisional aparece únicamente en la experiencia inmersiva.
- El visitante puede moverlo con `WASD` y las flechas.
- El movimiento es fluido y consistente entre tasas de fotogramas.
- El avatar se orienta hacia la dirección de desplazamiento.
- La cámara sigue al personaje desde atrás y ligeramente por encima.
- El ratón permite orientar la cámara con límites verticales adecuados.
- El seguimiento de cámara es suave y no presenta vibraciones perceptibles.
- La ayuda visual de controles está disponible sin obstruir el escenario.
- El modo preview del Hero continúa funcionando sin avatar ni controles de juego.
- El terreno, camino y estaciones del Sprint 2 permanecen reutilizados.
- No se incorporan anticipadamente colisiones, físicas, proximidad ni interacción con edificios.
- La aplicación compila sin errores de TypeScript.
- Se validan los controles en navegador y se documentan las limitaciones encontradas.

## 8. Consideraciones técnicas

- Mantener React 18, TypeScript 5, Vite 6 y React Three Fiber 8.
- Revisar la arquitectura existente antes de crear nuevos componentes.
- Separar avatar visual, entrada de teclado, lógica de movimiento y cámara.
- Aprovechar el ciclo `useFrame` de React Three Fiber para actualizar el movimiento y la cámara; utilizar el delta de tiempo para que la velocidad no dependa de los FPS.
- Evitar actualizar estado React en cada fotograma cuando una referencia o transformación de Three.js sea suficiente.
- Mantener la cámara de preview independiente de la cámara de tercera persona del modo immersive.
- No agregar Rapier ni otro motor de físicas en este sprint, salvo que una necesidad real y justificada cambie el alcance mediante una decisión explícita.
- Si se evalúa `Ecctrl` u otra librería, comprobar versiones, dependencias, compatibilidad y alcance antes de instalarla.
- No implementar colisiones mediante soluciones improvisadas; corresponden a la etapa 3 del roadmap, posterior al Sprint 3 actual.
- Evitar que las teclas de movimiento interfieran con campos de texto, controles del navegador o la navegación al salir de la experiencia.
- Limpiar listeners y referencias al desmontar componentes.
- Considerar una forma de recuperar el control si la ventana pierde el foco mientras una tecla está presionada.

## 9. Relación con las etapas futuras del roadmap

Este Sprint 3 habilita el control básico del visitante. Las etapas posteriores del roadmap podrán incorporar:

1. **Etapa 3 del roadmap — Colisiones e interacción:** evitar atravesar edificios, detectar proximidad, seleccionar estaciones y preparar el ingreso. Esta etapa es posterior al Sprint 3 actual.
2. **Etapa 4 del roadmap — Demostraciones de SIMON Suite:** ingresar a edificios, presentar interfaces de módulos, utilizar datos ficticios y guías paso a paso.
3. **Etapa 5 del roadmap — Evolución visual y funcional:** reemplazar el avatar provisional por un modelo trabajado en Blender, incorporar animaciones, materiales PBR, sonido y nuevos módulos.

La ausencia de estas capacidades en el Sprint 3 no significa que estén descartadas del producto; únicamente quedan fuera del alcance de esta entrega.
