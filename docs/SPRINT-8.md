# Sprint 8 — Navegación, guía contextual, límites y audio

**Proyecto:** KOH Public Website  
**Etapa:** Evolución de la experiencia Web 3D y demostraciones  
**Estado:** Parcial; requiere validación manual

## 1. Objetivo

Mejorar el control de cámara en el mundo inmersivo, unificar las guías de Ventas, Compras e Inventario como un recorrido contextual reutilizable, reforzar los límites físicos del escenario y preparar música ambiental con controles accesibles.

## 2. Historias de usuario y criterios de aceptación

### HU8-01 — Orientar la cámara con interacción directa

Como visitante, quiero orbitar la cámara mientras mantengo presionado el botón izquierdo del mouse para mirar el mundo sin Pointer Lock.

- WASD y flechas conservan el movimiento actual del avatar.
- La cámara orbita horizontalmente y ajusta el ángulo vertical con límites cómodos mientras se arrastra.
- Al soltar el botón, la rotación se detiene inmediatamente; no se necesita Escape.
- Los controles de las demostraciones DOM conservan sus clics y arrastres.
- En pantallas táctiles existe una alternativa de arrastre que no impide operar controles DOM.
- La cámara sigue al avatar suavemente y mantiene distancia y altura apropiadas.

### HU8-02 — Seguir guías contextuales en las demostraciones

Como visitante, quiero recibir explicaciones junto a los controles relevantes y avanzar realizando las acciones del flujo.

- Ventas, Compras e Inventario usan el mismo componente y mecanismo de recorrido.
- El recorrido oscurece suavemente el resto de la interfaz, resalta el objetivo y presenta una tarjeta flotante próxima a este.
- El paso muestra título, explicación, progreso y acciones Anterior, Siguiente, Finalizar y Omitir según corresponda.
- Los pasos que requieren acciones no se pueden avanzar hasta que la acción indicada se complete realmente.
- La posición del resaltado y la tarjeta se actualiza al redimensionar, cambiar el layout o desplazar la página, sin salir de la ventana.
- Omitir, finalizar o cerrar la guía deja la demo completamente utilizable; se puede volver a abrir si el diseño lo permite.
- El recorrido es usable en escritorio y móvil y conserva las reglas de negocio existentes de cada demo.

### HU8-03 — Permanecer dentro del mundo habilitado

Como visitante, quiero que el avatar permanezca sobre el terreno transitable sin atravesar los límites.

- Los límites físicos corresponden a los bordes reales del terreno habilitado.
- El avatar no puede cruzar el perímetro ni atravesar las colisiones existentes de edificios y estaciones.
- Las barreras necesarias no agregan muros visibles que alteren el diseño del mundo.
- El avatar no queda atrapado al desplazarse junto a una barrera.
- Si cae fuera del terreno por una anomalía física, recupera una posición transitable de forma segura.
- El movimiento continúa bajo control de una única integración física con Rapier.

### HU8-04 — Controlar el audio ambiental

Como visitante, quiero activar o silenciar el ambiente y ajustar su volumen durante la experiencia.

- La experiencia intenta reproducir audio al ingresar respetando la política de autoplay; si hace falta, muestra una acción clara para activarlo.
- El audio se conserva al navegar por el mundo y abrir cualquiera de las demostraciones, sin reiniciarse ni duplicarse.
- Al regresar a KOH se detiene y libera el recurso.
- Existe un control visible de reproducción/silencio y volumen.
- Si no se ha proporcionado la pista, la interfaz informa la ruta esperada y permanece funcional sin errores.
- No se incorpora audio cuya procedencia o licencia no esté comprobada.

## 3. Tareas

| ID | Tarea | Historia | Estado |
|---|---|---|---|
| SP8-01 | Revisar y registrar las interacciones actuales de cámara, demos, Rapier y recursos de audio. | HU8-01 a HU8-04 | Completada |
| SP8-02 | Reemplazar Pointer Lock por arrastre con botón izquierdo y mantener seguimiento de cámara. | HU8-01 | Parcial; validación manual pendiente |
| SP8-03 | Añadir control táctil de cámara y evitar capturar eventos originados en interfaces DOM. | HU8-01 | Parcial; validación manual pendiente |
| SP8-04 | Definir los límites físicos del terreno y reforzar colliders perimetrales sin modificar el mundo visual. | HU8-03 | Parcial; validación manual pendiente |
| SP8-05 | Implementar recuperación segura si el avatar cae fuera del terreno. | HU8-03 | Parcial; validación manual pendiente |
| SP8-06 | Crear un componente reutilizable de product tour con objetivo, máscara, resaltado, tarjeta y progreso. | HU8-02 | Parcial; validación manual pendiente |
| SP8-07 | Implementar posicionamiento adaptable del tour y actualización ante scroll y resize. | HU8-02 | Parcial; validación manual pendiente |
| SP8-08 | Migrar la guía de Ventas al mecanismo compartido sin cambiar su flujo comercial. | HU8-02 | Parcial; validación manual pendiente |
| SP8-09 | Migrar la guía de Compras al mecanismo compartido sin cambiar su flujo comercial. | HU8-02 | Parcial; validación manual pendiente |
| SP8-10 | Migrar la guía de Inventario al mecanismo compartido sin cambiar el conteo. | HU8-02 | Parcial; validación manual pendiente |
| SP8-11 | Definir un único controlador de audio persistente durante el modo inmersivo y accesible desde las demos. | HU8-04 | Parcial; validación manual pendiente |
| SP8-12 | Incorporar control de reproducción y volumen con manejo de autoplay y pista ausente. | HU8-04 | Parcial; falta la pista y validación manual |
| SP8-13 | Ejecutar build y revisar los criterios técnicos sin automatización de navegador. | HU8-01 a HU8-04 | Completada; build exitoso |
| SP8-14 | Actualizar los estados del sprint según implementación y verificaciones realmente ejecutadas. | HU8-01 a HU8-04 | Completada |

## 4. Referencias y decisiones de arquitectura

- Reutilizar el controlador React Three Fiber y la integración Rapier existentes; no sustituir el mundo ni duplicar la física.
- El repositorio académico `Univalle-Code/diseno-experiencias-web-3d` se usa como referencia conceptual: la sesión 7 separa `Physics` y cuerpos físicos dentro de `Canvas`; la sesión 8 separa el controlador, lectura de entradas y seguimiento suave de cámara. No se requiere instalar `Ecctrl`, Drei u otras dependencias.
- El product tour vive en una pieza compartida de React DOM. Cada demo conserva los predicados de progreso de sus acciones y solo aporta los pasos/objetivos.
- El controlador de audio pertenece a la vista inmersiva, fuera del Canvas y por encima de las vistas de demo, para que sobreviva a la navegación entre estaciones.
- No se encontró una pista de audio en `public/`; si no se proporciona una, la ruta esperada será `public/audio/simon-ambient.mp3` y el control deberá explicar cómo incorporarla.

## 5. Fuera de alcance

- Cambios de negocio o visuales a las demostraciones.
- Cambios al Hero, preview 3D, estaciones, modelos o arquitectura visible del mundo.
- Paredes visibles nuevas, restricciones de coordenadas como sustituto de colisiones o un motor físico adicional.
- Modelos Blender/GLB, animaciones avanzadas, funcionalidades comerciales nuevas o audio de origen/licencia desconocidos.
- Automatización E2E, navegador headless, capturas o pruebas visuales extensas.

## 6. Definition of Done

- Se cumplen los criterios de HU8-01 a HU8-04 en la experiencia implementada.
- El recorrido compartido mantiene los pasos accionados por comportamiento y no altera las operaciones de las demos.
- Los límites y la recuperación usan los cuerpos físicos existentes.
- El audio es único, configurable, se libera al salir y maneja la ausencia de pista.
- `npm run build` termina correctamente.
- Las validaciones manuales no realizadas se dejan explícitamente pendientes.

## 7. Estado del sprint

| Elemento | Estado |
|---|---|
| HU8-01 a HU8-04 | Implementadas parcialmente; validación manual pendiente |
| SP8-01, SP8-13 y SP8-14 | Completadas |
| SP8-02 a SP8-12 | Parciales; requieren validación manual |
| Sprint 8 | Parcial |
