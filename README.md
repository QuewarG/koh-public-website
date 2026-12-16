# KOH Public Website

Sitio público de KOH — Kill out hurry — con landing, experiencia 3D de SIMON Suite y demos funcionales con datos ficticios.

## Tecnologías

- React 18 y TypeScript 5
- Vite 6
- Three.js, React Three Fiber y Rapier para el mundo 3D
- Lucide React y CSS modular

## Requisitos e inicio

- Node.js 20.19+ o 22.12+
- npm 10+

```bash
npm install
npm run dev
```

Para compilar y servir la versión de producción:

```bash
npm run build
npm run preview
```

## Configuración

- `VITE_SIMON_LOGIN_URL`: URL de acceso al login. Por defecto usa `https://www.rapilicores.org/login`.
- `VITE_CONTACT_URL`: destino externo de contacto; permanece vacío hasta que se configure un canal real.

Consulta `.env.example` para los valores iniciales.

## Estructura

```text
src/
  app/                         Enrutamiento y composición de la aplicación
  core/config/                 Configuración compartida
  features/
    experience3d/              Mundo, controles, físicas y navegación
    landing/                   Página pública de KOH
    sales-demo/                Demo ficticia de Ventas
    purchases-demo/            Demo ficticia de Compras
    inventory-demo/            Demo ficticia de Inventario
  shared/                      Recursos y estilos compartidos
public/
  models/simon-world.glb       Modelo cargado por la experiencia web
assets/3d/
  source/                      Fuente Blender y modelos GLB de entrada
  archive/                     Exportación del prototipo Blender
tools/blender/                 Script de generación del prototipo
docs/                          Especificaciones, sprints y documentación 3D
```

El GLB de producción se sirve desde `public/models/simon-world.glb`. La fuente Blender, los modelos GLB que usa su script y la exportación del prototipo se conservan por separado; no son dependencias de carga de la web. Consulta [docs/3D-ASSETS.md](./docs/3D-ASSETS.md) para el flujo y las atribuciones.

## Alcance

La aplicación incluye landing responsive, mundo 3D navegable y demos con información ficticia. No incluye backend, autenticación real ni integraciones de negocio. La validación manual de recorrido, físicas, colisiones y rendimiento debe hacerse en navegador; compilar no verifica esos comportamientos.
