# Sprint 4 — Colisiones e interacción con estaciones

## 1. Propósito del sprint

Incorporar las primeras reglas físicas y de interacción al mundo SIMON. El visitante ya puede recorrer el escenario con un avatar (Sprint 3); ahora debe poder reconocer los límites físicos del entorno, acercarse a las estaciones, seleccionarlas y activar una acción de ingreso preparada para las demostraciones de la siguiente etapa.

Este sprint corresponde a la **Etapa 3 — Colisiones e interacción** del roadmap del producto. No debe confundirse con el Sprint 3, que implementó avatar y movimiento.

## 2. Objetivo

Permitir que el avatar recorra el mundo SIMON sin atravesar el terreno ni las edificaciones, detectar cuándo se encuentra cerca de Ventas, Compras o Inventario, mostrar una indicación contextual y permitir seleccionar una estación para preparar el ingreso a su futura demostración.

## 3. Referencias académicas

Tomar como referencia el repositorio del profesor:

[Repositorio: Diseño de Experiencias Web 3D](https://github.com/Univalle-Code/diseno-experiencias-web-3d)

Revisar especialmente `sesion-7/sesion-7-final`:

- `src/pages/world/WorldPage.jsx`: composición de la escena con `Physics` y organización de los objetos físicos.
- `src/components/models-3d/Avatar.jsx`: uso de `RigidBody` y `CapsuleCollider` para representar el cuerpo físico del personaje.
- `src/components/models-3d/Floor.jsx`: superficie física y eventos de colisión.
- `src/components/models-3d/Ball.jsx`: ejemplo de cuerpo físico y respuesta a eventos.

La sesión 7 utiliza `@react-three/rapier` para integrar físicas, cuerpos rígidos, colliders y eventos de colisión. Estos ejemplos sirven como referencia conceptual y de implementación; no se debe copiar su código directamente.

También conservar como referencia la sesión 8 utilizada en Sprint 3, especialmente la relación entre `CharacterController`, movimiento y cámara.

Antes de incorporar Rapier u otra dependencia, revisar la compatibilidad con las versiones actuales de KOH (React 18, Three.js 0.172 y React Three Fiber 8), la integración con el controlador ya implementado y el impacto en el bundle. La decisión debe basarse en la arquitectura real del proyecto, no en las versiones del repositorio académico.

## 4. Alcance

### Incluido

- Inspeccionar el controlador de avatar y el mundo implementados en Sprint 2 y Sprint 3.
- Definir e implementar una solución de colisiones compatible con el proyecto.
- Evitar que el avatar atraviese el terreno o caiga fuera del área transitable.
- Evitar que el avatar atraviese las edificaciones de Ventas, Compras e Inventario.
- Incorporar límites físicos básicos en los bordes del escenario cuando sean necesarios para mantener al personaje dentro del mundo.
- Mantener el movimiento y la cámara de tercera persona del Sprint 3.
- Definir zonas de proximidad independientes para las tres estaciones.
- Detectar cuándo el avatar entra y sale del rango de cada estación.
- Mostrar una indicación contextual al acercarse a una estación.
- Permitir seleccionar la estación cercana mediante una tecla de interacción (por defecto `E`).
- Diferenciar visualmente la estación activa o seleccionada.
- Preparar una acción de ingreso que identifique qué estación fue seleccionada y deje definido el punto de integración para la Etapa 4.
- Permitir cancelar o salir del estado de selección y volver al recorrido.
- Mantener el modo `preview` del Hero sin avatar, físicas ni controles de interacción.
- Mantener el modo `immersive` con avatar, movimiento, cámara y nuevas interacciones.
- Mantener la navegación de regreso a KOH y liberar correctamente los controles del ratón cuando corresponda.

### No incluido en este sprint

- Interfaces completas de Ventas, Compras o Inventario.
- Formularios, tablas, selectores o botones funcionales de los módulos.
- Operaciones simuladas de SIMON Suite.
- Datos ficticios y recorridos guiados de demostración.
- Integración con backend o datos reales.
- Interiores detallados de los edificios.
- Sistema avanzado de animaciones del avatar.
- Modelado definitivo de edificios o avatar en Blender.
- Materiales PBR, música o sonidos ambientales.
- Sistema de misiones, puntuación o gamificación.
- Física avanzada que no sea necesaria para colisiones y desplazamiento básico.

Estas capacidades corresponden principalmente a la Etapa 4 y Etapa 5 del roadmap.

## 5. Historias de usuario

### HU-4.01 — Respetar los límites físicos del mundo

**Como** visitante de la experiencia inmersiva,  
**quiero** que el avatar no atraviese el terreno ni las edificaciones,  
**para** recorrer el mundo SIMON de manera coherente.

**Criterios de aceptación**

- Dado que el visitante se desplaza por el mundo, cuando el avatar entra en contacto con una edificación, entonces no puede atravesarla.
- El avatar permanece apoyado sobre la superficie transitable y no cae a través del terreno.
- Las estaciones Ventas, Compras e Inventario cuentan con límites de colisión acordes con su volumen visible.
- Los límites del escenario impiden que el avatar abandone accidentalmente el área transitable, cuando corresponda.
- El movimiento y la cámara del Sprint 3 continúan funcionando junto con las colisiones.
- Las colisiones no producen vibraciones, bloqueos o desplazamientos inesperados que impidan continuar recorriendo el mundo.

### HU-4.02 — Detectar proximidad a las estaciones

**Como** visitante,  
**quiero** que el mundo reconozca cuando me acerco a una estación,  
**para** saber que puedo interactuar con ella.

**Criterios de aceptación**

- Cada estación tiene una zona de proximidad definida.
- Cuando el avatar entra en el rango de Ventas, se identifica Ventas como estación cercana.
- El mismo comportamiento existe para Compras e Inventario.
- Cuando el avatar sale del rango, desaparece la indicación contextual correspondiente.
- Si las zonas de proximidad se superponen, el sistema evita mostrar varias acciones contradictorias y determina una única estación activa de forma consistente.
- La detección no depende de que el visitante haga clic sobre el edificio.

### HU-4.03 — Seleccionar una estación cercana

**Como** visitante,  
**quiero** seleccionar una estación cuando estoy cerca de ella,  
**para** iniciar el acceso a la experiencia del módulo.

**Criterios de aceptación**

- Al acercarse a una estación, aparece una indicación contextual, por ejemplo: `Presiona E para ingresar a Ventas`.
- La tecla `E` activa la selección únicamente cuando existe una estación dentro del rango.
- La acción identifica correctamente si se seleccionó Ventas, Compras o Inventario.
- No es posible seleccionar una estación desde cualquier punto del escenario.
- Al salir del rango, la acción contextual deja de estar disponible.
- La tecla de interacción no interfiere con los controles de movimiento ni con el control de cámara.

### HU-4.04 — Reconocer visualmente la estación activa

**Como** visitante,  
**quiero** distinguir la estación con la que puedo interactuar,  
**para** comprender qué módulo estoy a punto de seleccionar.

**Criterios de aceptación**

- La estación cercana tiene una señal visual discreta y reconocible.
- La señal cambia correctamente al pasar de una estación a otra.
- La señal desaparece cuando el avatar se aleja de todas las estaciones.
- El tratamiento visual es consistente con la identidad de KOH y no altera permanentemente los modelos del mundo.
- La señal no depende exclusivamente del color; debe existir también una indicación textual.

### HU-4.05 — Preparar el ingreso a una estación

**Como** visitante,  
**quiero** activar el ingreso a la estación seleccionada,  
**para** iniciar posteriormente la demostración del módulo correspondiente.

**Criterios de aceptación**

- Al confirmar la interacción, el sistema registra la estación seleccionada mediante un identificador estable (`ventas`, `compras` o `inventario`).
- Se presenta un estado de transición o confirmación que deja claro qué estación fue seleccionada.
- Existe una forma de cancelar o regresar al recorrido sin recargar la aplicación.
- La selección no abre todavía una demostración funcional del módulo; esa funcionalidad corresponde a la Etapa 4.
- La arquitectura deja un punto de integración claro para conectar posteriormente cada estación con su demostración.

## 6. Backlog de tareas

| ID | Tarea | Descripción | Criterio de finalización | Estado |
|---|---|---|---|---|
| SP4-01 | Revisar referencias y arquitectura física | Estudiar la sesión 7 del profesor y revisar el controlador, avatar, terreno y estaciones actuales de KOH. Evaluar compatibilidad y elegir la solución física. | La estrategia de colisiones está definida y es compatible con el stack y el controlador actual. | Completada: sesión 7, arquitectura y compatibilidad verificadas. |
| SP4-02 | Integrar el sistema de colisiones | Incorporar la solución seleccionada sin duplicar el mundo ni romper el controlador existente. | El sistema físico funciona en el modo inmersivo y no afecta el preview del Hero. | Parcial: Rapier integrado solo en immersive; build exitoso, validación runtime pendiente. |
| SP4-03 | Configurar colisión del terreno | Definir la superficie física sobre la que se desplaza el avatar. | El avatar permanece sobre el terreno y no lo atraviesa. | Parcial: collider de terreno implementado; validación runtime pendiente. |
| SP4-04 | Configurar colisiones de estaciones | Incorporar colliders apropiados para Ventas, Compras e Inventario. | El avatar no atraviesa las edificaciones y puede desplazarse alrededor de ellas. | Parcial: colliders para las tres estaciones implementados; validación runtime pendiente. |
| SP4-05 | Configurar límites del escenario | Añadir límites físicos básicos donde sean necesarios. | El avatar no puede abandonar accidentalmente el área transitable. | Parcial: límites físicos básicos implementados; validación runtime pendiente. |
| SP4-06 | Definir zonas de proximidad | Crear zonas de detección independientes para cada estación. | Cada estación puede detectar la entrada y salida del avatar de su rango. | Parcial: proximidad geométrica definida para las tres estaciones; validación runtime pendiente. |
| SP4-07 | Implementar estación cercana activa | Resolver qué estación está disponible para interacción y manejar posibles rangos superpuestos. | Existe como máximo una estación activa y el estado cambia correctamente al desplazarse. | Parcial: estación única más cercana resuelta; validación runtime pendiente. |
| SP4-08 | Mostrar indicación contextual | Presentar el nombre de la estación y la acción disponible, por ejemplo, `Presiona E para ingresar`. | La indicación aparece y desaparece según la proximidad y es legible. | Parcial: indicación contextual implementada; validación runtime pendiente. |
| SP4-09 | Implementar selección con teclado | Incorporar la tecla `E` para confirmar la selección de la estación cercana. | La selección solo funciona dentro del rango y reconoce el identificador correcto. | Parcial: E usa transición de pulsación y conserva ID estable; validación runtime pendiente. |
| SP4-10 | Preparar el flujo de ingreso | Crear el estado de confirmación/transición de la estación seleccionada y una forma de cancelar o regresar. | Se identifica la estación elegida y queda preparado el punto de integración para la Etapa 4, sin construir aún su demo. | Parcial: confirmación y cancelación implementadas; validación runtime pendiente. |
| SP4-11 | Aplicar señal visual a la estación activa | Incorporar un indicador visual y textual que permita reconocer la estación disponible. | El indicador acompaña el cambio de estación activa y desaparece al alejarse. | Parcial: resaltado visual y etiqueta textual implementados; validación runtime pendiente. |
| SP4-12 | Validar colisiones e interacción | Probar terreno, edificios, límites, proximidad, selección, cancelación y navegación. | Se cumplen los criterios de aceptación sin errores bloqueantes y se conserva el comportamiento de Sprint 3. | Pendiente: no se ejecutaron pruebas manuales en navegador. |

## 7. Definición de terminado (Definition of Done)

El Sprint 4 se considera terminado cuando:

- El avatar no atraviesa el terreno ni las edificaciones.
- El avatar puede desplazarse alrededor de las estaciones sin quedar bloqueado indebidamente.
- Los límites físicos del escenario funcionan según el diseño.
- Las tres estaciones tienen zonas de proximidad independientes.
- El sistema identifica correctamente la estación cercana.
- La indicación contextual aparece y desaparece según la proximidad.
- La tecla `E` selecciona únicamente la estación disponible.
- La estación activa se distingue visual y textualmente.
- La selección identifica correctamente `ventas`, `compras` o `inventario`.
- El visitante puede cancelar la selección y regresar al recorrido.
- El flujo deja preparado el ingreso a las demostraciones de la Etapa 4.
- El movimiento y la cámara implementados en Sprint 3 continúan funcionando.
- El preview del Hero conserva su comportamiento y no incorpora avatar, físicas ni controles.
- La navegación de regreso a KOH continúa funcionando.
- La aplicación compila sin errores de TypeScript.
- Las pruebas de colisiones y de interacción se realizan en navegador y sus resultados quedan reflejados en el backlog.

## 8. Consideraciones técnicas

- Mantener React 18, TypeScript 5, Vite 6, Three.js y React Three Fiber en las versiones actuales del proyecto, salvo que exista una incompatibilidad demostrada.
- Revisar la compatibilidad de `@react-three/rapier` con la versión actual de React Three Fiber antes de instalarlo.
- La sesión 7 del profesor utiliza `Physics`, `RigidBody`, `CapsuleCollider` y eventos como `onCollisionEnter`/`onCollisionExit`; evaluar estos conceptos como referencia.
- No actualizar React, Three.js, Vite o React Three Fiber para igualar las versiones del repositorio académico.
- Evitar colliders innecesariamente complejos. Para edificios geométricos, priorizar colliders simples que correspondan a sus volúmenes físicos.
- Mantener el controlador del avatar integrado con el sistema físico de manera consistente; no permitir que dos sistemas distintos intenten modificar simultáneamente la posición del personaje.
- Utilizar sensores o mecanismos equivalentes para detectar proximidad sin bloquear físicamente el movimiento.
- Separar la lógica de colisión, proximidad, selección y presentación de la interfaz.
- Evitar actualizar el estado React en cada fotograma si solo cambia al entrar o salir de una zona.
- Evitar que la tecla `E` se repita continuamente mientras permanece presionada; gestionar la interacción como una acción de pulsación.
- Limpiar referencias, eventos y estados al desmontar o salir de la experiencia.
- Mantener Pointer Lock y los controles del Sprint 3 funcionando correctamente.
- No implementar todavía interfaces de demostración ni lógica de negocio de SIMON.

## 9. Relación con la evolución del producto

Este sprint habilita la interacción básica con las estaciones. Los siguientes incrementos podrán incorporar:

1. **Etapa 4 — Demostraciones de SIMON Suite:** ingresar al edificio de Ventas, Compras o Inventario y presentar interfaces realistas con datos ficticios y recorridos guiados.
2. **Etapa 5 — Evolución visual y funcional:** reemplazar modelos provisionales, incorporar Blender/GLB, materiales PBR, animaciones, sonido ambiental y nuevos módulos.

La ausencia de demostraciones funcionales en el Sprint 4 no significa que estén descartadas; únicamente quedan fuera del alcance de esta entrega.
