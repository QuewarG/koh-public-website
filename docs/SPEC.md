# SPEC — Especificación de KOH Public Website

## Objetivo técnico

Construir una aplicación web independiente con React, TypeScript y Vite. Debe mantener componentes desacoplados y facilitar una futura incorporación al ecosistema SIMON Suite sin depender de su backend, Redux o autenticación.

## Requisitos funcionales

| ID    | Requisito                                                                                                                                                                          |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-01 | Distribuir la identidad corporativa KOH mostrando únicamente el símbolo gráfico en el Header y el nombre textual KOH junto con el eslogan "Kill out hurry" en la sección Hero. |
| RF-02 | Mostrar el menú Productos y SIMON Suite como producto disponible                                                                                                                  |
| RF-03 | Mostrar la descripción aprobada de SIMON Suite.                                                                                                                                   |
| RF-04 | Presentar ventas, compras e inventarios.                                                                                                                                           |
| RF-05 | Permitir acceder al login mediante una URL configurable.                                                                                                                           |
| RF-06 | Mostrar una opción de contacto con destino configurable.                                                                                                                         |
| RF-07 | Reutilizar el contenedor visual existente del Hero para mostrar una vista previa 3D reducida del mundo SIMON en lugar de la imagen o ilustración anterior; mantenerla dentro de ese espacio y ubicar allí el botón **Comenzar experiencia**, sin añadir un segundo botón fuera del contenedor. |
| RF-08 | Mostrar placeholders de casos de éxito, sin testimonios inventados.                                                                                                               |
| RF-09 | Adaptar la interfaz a móvil, tablet y escritorio.                                                                                                                                 |
| RF-10 | Permitir navegar entre las secciones de la landing.                                                                                                                                |
| RF-11 | Presentar el mundo SIMON con sus elementos visuales compartidos en la vista previa del Hero y en la experiencia inmersiva a pantalla completa; la escena inicial puede ser estática y no limita la evolución futura. |
| RF-12 | Al seleccionar **Comenzar experiencia** dentro del contenedor del Hero, abrir el mismo mundo en una vista inmersiva a pantalla completa y ofrecer una acción visible para regresar a la landing. |

## Visión de la experiencia Web 3D

La experiencia evolucionará por etapas; estos comportamientos describen la visión del producto y no son criterios de aceptación de un sprint específico.

- La landing contiene una vista previa reducida del mundo SIMON dentro del contenedor visual existente del Hero, que reemplaza la imagen o ilustración anterior. La acción **Comenzar experiencia** está integrada en ese contenedor y abre el mismo mundo a pantalla completa; no hay un segundo botón para comenzar fuera de él.
- La vista previa y la experiencia inmersiva comparten el mundo y sus elementos visuales —terreno, camino y estaciones— en lugar de mantener implementaciones diferentes de las edificaciones.
- La vista inmersiva ofrece una acción visible para regresar a la landing.
- El visitante explora progresivamente un mundo tridimensional en tercera persona mediante un avatar.
- El mundo contiene estaciones que representan módulos de SIMON Suite; ingresar a una estación abre la demostración de ese módulo.
- Las demostraciones son interactivas, usan datos ficticios o de ejemplo e incluyen guías explicativas para aprender sus funciones.

## Características de la interfaz

### Header

- Mostrar únicamente el símbolo gráfico de KOH como elemento de identidad.
- El símbolo debe permitir regresar a la página principal.
- Incluir el menú Productos con SIMON Suite.
- Incluir Contáctenos e Iniciar sesión.
- Mantener la navegación responsive

### Hero

* Mostrar el nombre KOH y el eslogan "Kill out hurry".
* Presentar el mensaje corporativo y la descripción de KOH.
* Incluir el botón "Conocer SIMON Suite", que dirige a su sección.
* Reutilizar el contenedor visual derecho existente, conservando su composición y proporciones aprobadas, para mostrar una vista previa 3D reducida del mundo SIMON en reemplazo de la imagen o ilustración anterior.
* Mantener la escena dentro de los límites del contenedor; integrar en él el botón "Comenzar experiencia" como acción sobre la vista 3D. No mostrar otro botón "Comenzar experiencia" fuera del contenedor del Hero.
* Compartir el mismo mundo y los elementos de terreno, camino y estaciones con la vista inmersiva a pantalla completa.

### Presentación de SIMON Suite

* Mostrar el nombre y el espacio reservado para su logotipo.
* Presentar la descripción aprobada.
* Mostrar las capacidades de ventas, compras e inventarios.

### Espacios complementarios

* Mantener un espacio visual reservado para futuros casos de éxito.
* No presentar testimonios ni información empresarial ficticia.
* Presentar el acceso a la experiencia Web 3D desde el espacio destinado a ella en el Hero, sin añadir una sección independiente a la landing.

## Requisitos no funcionales

- React 18, TypeScript 5 y Vite 6.
- Diseño responsive.
- Estilo moderno-corporativo con azul predominante y superficies blancas.
- Componentes y estilos organizados por responsabilidad.
- Sin backend ni dependencia de autenticación del ERP.
- URLs externas configurables mediante variables de entorno.
- Mantener la experiencia 3D modular y separable de la landing para permitir su evolución progresiva.

## Contenido aprobado

**Marca:** KOH
**Eslogan:** Kill out hurry
**Producto:** SIMON Suite

**Descripción:** “ERP enfocada a pequeñas y medianas empresas que buscan fortalecer su marca en el mercado haciendo uso de las tecnologías, para mejorar procesos operativos como ventas, compras e inventarios.”

## Configuración

- `VITE_SIMON_LOGIN_URL`: por defecto `https://www.rapilicores.org/login`.
- `VITE_CONTACT_URL`: vacío hasta que se confirme una dirección real. Mientras tanto, la navegación Contáctenos conduce al pie de página que indica que el canal está pendiente.

## Gherkin

```gherkin
Característica: Página pública KOH

  Escenario: Visualizar la página principal
    Dado que el visitante accede al sitio público
    Cuando termina de cargar la página
    Entonces se muestra la identidad KOH y su eslogan
    Y el Header presenta únicamente el símbolo gráfico de KOH
    Y se presenta SIMON Suite con sus capacidades principales
    Y existe una opción para iniciar sesión
    Y existe una opción de contacto

  Escenario: Consultar los productos
    Dado que el visitante está en la página principal
    Cuando selecciona el menú Productos
    Entonces se muestra SIMON Suite
    Cuando selecciona SIMON Suite
    Entonces se dirige a su sección correspondiente

  Escenario: Acceder al sistema
    Dado que el visitante está en la página pública
    Cuando selecciona Iniciar sesión
    Entonces se redirige a la URL configurada para el login

  Escenario: Consultar el contacto
    Dado que el visitante está en la página pública
    Cuando selecciona Contáctenos
    Entonces navega al destino de contacto configurado

  Escenario: Visualizar la página en dispositivos móviles
    Dado que el visitante accede desde un dispositivo móvil
    Cuando termina de cargar la página
    Entonces el contenido se adapta a la pantalla
    Y la navegación permanece accesible

  Escenario: Visualizar la vista previa 3D integrada en el Hero
    Dado que el visitante accede a la página principal
    Cuando se carga el Hero de KOH
    Entonces el contenedor visual existente del Hero muestra una vista previa 3D reducida del mundo SIMON en lugar de la imagen o ilustración anterior
    Y el mundo permanece dentro del contenedor sin cambiar la distribución aprobada del Hero
    Y el botón "Comenzar experiencia" está dentro del contenedor
    Y no existe otro botón "Comenzar experiencia" fuera del contenedor visual del Hero

  Escenario: Abrir y salir de la experiencia inmersiva
    Dado que el visitante ve la vista previa 3D dentro del Hero
    Cuando selecciona "Comenzar experiencia" dentro del contenedor
    Entonces se abre a pantalla completa el mismo mundo SIMON con su terreno, camino y estaciones
    Y existe una acción visible para regresar a la landing de KOH

  Escenario: Visualizar casos de éxito
    Dado que el visitante consulta la página principal
    Cuando llega a la sección de casos de éxito
    Entonces se muestran espacios placeholder sin testimonios ficticios

```

## Definition of Done

* La aplicación compila sin errores TypeScript.
* Las secciones definidas están implementadas.
* El menú de productos funciona.
* El login utiliza la URL configurada.
* El destino de contacto no se inventa.
* La interfaz responde en móvil, tablet y escritorio.
* La vista previa 3D se muestra dentro del contenedor existente del Hero, con la acción para comenzar integrada allí y sin un segundo botón exterior.
* La vista previa y el modo inmersivo a pantalla completa comparten el mundo SIMON y la experiencia ofrece una acción para regresar a la landing.
* Los casos de éxito permanecen como placeholders.
* No hay dependencia del backend o autenticación de SIMON.
* Se cumplen los escenarios Gherkin.
