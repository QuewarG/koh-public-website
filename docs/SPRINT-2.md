# Sprint 2 — Construcción inicial del mundo Web 3D

## 1. Propósito del sprint

Construir la primera versión del mundo tridimensional de la experiencia inmersiva de KOH. Este escenario será el espacio que posteriormente recorrerá el visitante para conocer los módulos de SIMON Suite.

En este sprint se establecerá la estructura visual y espacial del mundo: terreno, camino principal y tres estaciones representadas mediante edificaciones geométricas sencillas. La experiencia debe poder visualizarse en pantalla completa y conservar la landing pública actual de KOH.

## 2. Objetivo

Disponer de un mundo 3D inicial, funcional y visualmente coherente con la identidad de KOH, que contenga un recorrido principal y tres estaciones identificables: Ventas, Compras e Inventario.

## 3. Alcance

### Incluido

- Integrar la vista previa del mundo 3D en el contenedor visual existente del Hero, reemplazando la imagen o ilustración anterior y manteniendo la composición aprobada.
- Ubicar **Comenzar experiencia** dentro de ese contenedor; no crear un segundo botón para iniciar fuera de él.
- Abrir desde la vista previa una experiencia Web 3D independiente y de pantalla completa, con una acción visible para regresar a la landing.
- Mantener la landing pública actual y su estructura aprobada fuera de la integración de la vista previa y su acción de inicio.
- Crear la escena base del mundo tridimensional.
- Construir un terreno sencillo que sirva como superficie del escenario.
- Diseñar un camino principal que conecte visualmente las estaciones.
- Crear tres edificaciones geométricas básicas para representar los módulos Ventas, Compras e Inventario.
- Diferenciar visualmente las estaciones mediante rótulos, colores o elementos geométricos sencillos.
- Aplicar una dirección visual que combine arquitectura corporativa moderna con una atmósfera futurista sutil.
- Configurar cámara, iluminación y materiales básicos para visualizar adecuadamente el escenario.
- Reutilizar los mismos elementos del mundo —terreno, camino y edificaciones de las estaciones— en la vista previa del Hero y en el modo inmersivo; no mantener dos implementaciones distintas de las edificaciones.
- Mantener una organización de componentes que facilite incorporar posteriormente avatar, controles, interacciones y modelos más elaborados.

### No incluido en este sprint

- Avatar o personaje del visitante.
- Movimiento mediante teclado o ratón.
- Cámara que siga al personaje.
- Colisiones, físicas o detección de proximidad.
- Entrada interactiva a las edificaciones.
- Interacción con estaciones o navegación entre módulos.
- Interiores de edificios o demostraciones de interfaces de SIMON Suite.
- Modelos 3D complejos, modelado avanzado en Blender o integración obligatoria de archivos GLB.
- Animaciones, efectos visuales avanzados o música ambiental.
- Integración con backend, autenticación o datos reales de SIMON Suite.

Estos elementos forman parte de la evolución prevista de la experiencia, pero no son criterios de entrega del Sprint 2.

## 4. Historias de usuario

### HU-2.01 — Acceder a la experiencia Web 3D

**Como** visitante de la página pública de KOH,  
**quiero** iniciar la experiencia Web 3D desde el espacio dispuesto en el Hero,  
**para** acceder a un entorno inmersivo independiente de la landing.

**Criterios de aceptación**

- Dado que el visitante accede a la landing, cuando se carga el Hero, entonces ve una vista previa 3D reducida del mundo SIMON dentro del contenedor visual existente, en reemplazo de la imagen o ilustración anterior.
- La vista previa se mantiene dentro de los límites del contenedor y conserva la composición aprobada del Hero.
- El botón **Comenzar experiencia** está integrado dentro del contenedor visual y no existe un segundo botón con esa acción fuera de él.
- Cuando el visitante selecciona ese botón, se abre a pantalla completa el mismo mundo SIMON y sus elementos visuales; existe una acción visible para regresar a la landing.
- La landing conserva su estructura, navegación y contenido aprobados fuera de la integración descrita para el Hero.

### HU-2.02 — Visualizar el mundo tridimensional

**Como** visitante,  
**quiero** visualizar un escenario tridimensional organizado,  
**para** reconocer el espacio en el que posteriormente podré explorar SIMON Suite.

**Criterios de aceptación**

- El escenario presenta un terreno que funciona como base visual del mundo.
- La escena cuenta con una cámara configurada para observar el entorno y sus elementos principales.
- La iluminación y los materiales permiten distinguir el terreno, el camino y las edificaciones.
- La escena se visualiza correctamente al cargar la experiencia, sin requerir controles de movimiento.

### HU-2.03 — Recorrer visualmente un camino principal

**Como** visitante,  
**quiero** identificar un camino que conecte las estaciones,  
**para** comprender la distribución espacial del mundo.

**Criterios de aceptación**

- Existe un camino principal claramente distinguible del terreno.
- El camino organiza visualmente la ubicación de las tres estaciones.
- La disposición de los elementos permite reconocer un recorrido continuo y coherente.

### HU-2.04 — Reconocer las estaciones de SIMON Suite

**Como** visitante,  
**quiero** identificar las estaciones de Ventas, Compras e Inventario,  
**para** relacionar cada edificación con un módulo del producto.

**Criterios de aceptación**

- El mundo contiene tres edificaciones diferenciadas.
- Cada edificación tiene una identificación visible: Ventas, Compras o Inventario.
- Las edificaciones utilizan geometrías y materiales básicos, sin requerir modelos complejos.
- Las tres estaciones mantienen una línea visual común, pero cuentan con elementos suficientes para distinguirlas.

### HU-2.05 — Mantener una identidad visual coherente

**Como** visitante,  
**quiero** que el escenario refleje una estética corporativa moderna con detalles futuristas sutiles,  
**para** reconocer la identidad visual de la experiencia KOH.

**Criterios de aceptación**

- La composición utiliza principalmente tonos azules, blancos y oscuros, de acuerdo con la línea visual definida para KOH.
- Las edificaciones tienen una apariencia moderna y sencilla.
- Se utilizan detalles futuristas discretos sin recargar el escenario.
- El diseño prioriza la claridad espacial y la legibilidad de las estaciones.

## 5. Backlog de tareas

| ID | Tarea | Descripción | Criterio de finalización | Estado |
|---|---|---|---|---|
| SP2-01 | Integrar la vista previa en el Hero | Reutilizar el contenedor visual existente, sustituir la imagen o ilustración por una vista previa reducida del mundo y colocar dentro la acción para comenzar. | La vista previa permanece dentro del contenedor; **Comenzar experiencia** está dentro de él y no hay un segundo botón de inicio fuera. | Completada: vista previa y CTA dentro del contenedor; comprobado en Chrome de escritorio y móvil. |
| SP2-02 | Abrir y salir del modo inmersivo | Presentar el mundo en una vista independiente de pantalla completa con una acción visible para regresar a la landing. | El visitante puede iniciar desde la vista previa, ver el mundo a pantalla completa y regresar a la landing. | Completada: apertura de `/experiencia` y retorno comprobados en Chrome de escritorio y móvil. |
| SP2-03 | Crear la escena y el terreno | Construir la escena base y una superficie sencilla para representar el mundo SIMON. | El terreno sirve de base visual para el camino y las tres estaciones tanto en la vista previa como en el modo inmersivo. | Completada: terreno compartido visible en ambos modos y tamaños revisados. |
| SP2-04 | Construir el camino principal | Crear un camino que organice y conecte espacialmente las estaciones. | El camino es visible y conecta las ubicaciones de las tres estaciones en ambos modos. | Completada: camino compartido visible y conectando las estaciones en ambos modos. |
| SP2-05 | Construir la estación de Ventas | Crear una edificación geométrica básica para representar Ventas. | La estación está junto al recorrido, identificada y compartida entre los dos modos. | Completada: estación identificable en ambos modos y tamaños revisados. |
| SP2-06 | Construir la estación de Compras | Crear una edificación geométrica básica para representar Compras. | La estación está junto al recorrido, identificada y compartida entre los dos modos. | Completada: estación identificable en ambos modos y tamaños revisados. |
| SP2-07 | Construir la estación de Inventario | Crear una edificación geométrica básica para representar Inventario. | La estación está junto al recorrido, identificada y compartida entre los dos modos. | Completada: estación identificable en ambos modos y tamaños revisados. |
| SP2-08 | Configurar cámara e iluminación | Ajustar la cámara inicial, iluminación y materiales para presentar el mundo en cada modo. | Terreno, camino y estaciones se distinguen en la vista previa y en pantalla completa. | Completada: encuadres responsivos e iluminación comprobados visualmente en escritorio y móvil. |
| SP2-09 | Aplicar la línea visual de KOH | Unificar colores, formas y detalles de las edificaciones con la estética corporativa-futurista acordada. | Las estaciones y la composición mantienen coherencia visual en ambos modos. | Completada: materiales, colores y formas comprobados visualmente en ambos modos. |
| SP2-10 | Validar la experiencia y la landing | Probar la vista previa, el inicio, el retorno y la adaptación a los tamaños de pantalla previstos. | La vista previa queda contenida en el Hero, el flujo de ida y vuelta funciona y ambas vistas se presentan correctamente en escritorio y móvil. | Completada: Chrome escritorio y móvil; entrada, ruta, retorno, contención y composición comprobados; build exitoso. |
| SP2-11 | Compartir el mundo entre ambos modos | Reutilizar el mismo mundo y las mismas edificaciones para la vista previa del Hero y la experiencia inmersiva, con encuadres apropiados a cada espacio. | Los dos modos muestran las mismas estaciones, terreno y camino sin mantener edificaciones duplicadas. | Completada: ambos modos montan el componente común SimonWorld y se verificaron visualmente. |

## 6. Definición de terminado (Definition of Done)

El Sprint 2 se considera terminado cuando:

- La vista previa del mundo SIMON reemplaza la imagen o ilustración dentro del contenedor visual existente del Hero, sin modificar su composición aprobada.
- La acción **Comenzar experiencia** está dentro de ese contenedor y no existe un segundo botón de inicio fuera de él.
- La acción abre a pantalla completa el mismo mundo SIMON y existe una forma visible de regresar a la landing.
- La vista previa y el modo inmersivo comparten terreno, camino y las mismas edificaciones de las estaciones.
- La landing pública de KOH continúa funcionando y conserva el diseño aprobado.
- El mundo contiene terreno, camino principal y las tres estaciones: Ventas, Compras e Inventario.
- Las estaciones están identificadas y se distinguen visualmente.
- La cámara inicial permite observar la composición general del mundo.
- La iluminación, los materiales y los colores mantienen la dirección visual acordada.
- La implementación está organizada para facilitar la incorporación posterior del avatar, controles e interacciones.
- No se han incorporado anticipadamente funcionalidades fuera del alcance de este sprint.
- La aplicación compila y la experiencia puede probarse sin errores bloqueantes.

## 7. Consideraciones técnicas

- Reutilizar las dependencias 3D y la configuración existente del proyecto siempre que sea viable.
- Mantener compatibilidad con React 18, TypeScript 5 y Vite 6.
- Aprovechar React Three Fiber y Three.js para construir inicialmente el escenario con geometrías básicas.
- Separar de forma clara la escena general, el terreno, el camino, las estaciones, la cámara y la iluminación.
- Evitar incorporar dependencias adicionales si las capacidades actuales son suficientes.
- Priorizar rendimiento, legibilidad y una estructura extensible antes que el nivel de detalle gráfico.
- No introducir todavía controladores de personaje, físicas ni sistemas de colisión.

## 8. Relación con la evolución del producto

Este sprint construye la base espacial de la experiencia. Los siguientes incrementos podrán incorporar, de manera progresiva:

1. Avatar y desplazamiento en tercera persona.
2. Cámara de seguimiento y controles de exploración.
3. Colisiones, proximidad e interacción con las estaciones.
4. Entrada a las estaciones y demostraciones guiadas de los módulos de SIMON Suite.
5. Modelos optimizados, materiales PBR, animaciones y otros recursos visuales.

La ausencia de estas capacidades en el Sprint 2 no significa que estén descartadas del producto; únicamente quedan fuera del alcance de esta entrega.
