# Sprint 5 — Demostración interactiva del módulo de Ventas

**Proyecto:** KOH Public Website
**Etapa:** 4 — Demostraciones de SIMON Suite
**Módulo piloto:** Ventas
**Estado inicial:** Planificado

## 1. Objetivo del sprint

Implementar en KOH una demostración interactiva del flujo de ventas de SIMON Suite. El usuario podrá explorar un catálogo ficticio, agregar productos a una venta, modificar cantidades, consultar los totales, simular un pago y visualizar una confirmación de venta.

La demostración debe sentirse coherente con el flujo y los patrones visuales del módulo real de SIMON, pero funcionará de manera autónoma con datos ficticios y estado local de React.

## 2. Alcance

### Incluido

- Crear una experiencia de demostración de ventas accesible desde la estación **Ventas** del mundo 3D.
- Presentar una interfaz DOM independiente del lienzo de Three.js.
- Mostrar un encabezado simplificado con fecha y un cliente ficticio preseleccionado.
- Mostrar un catálogo pequeño de productos ficticios con búsqueda y filtro por categoría.
- Permitir agregar productos a la venta.
- Permitir cambiar cantidades y eliminar productos.
- Calcular y actualizar subtotal, descuentos, impuestos y total de manera local.
- Simular el registro de un pago, mostrando saldo o cambio cuando corresponda.
- Mostrar una confirmación o comprobante ficticio al completar la demostración.
- Incluir una guía paso a paso que acompañe al usuario y solicite realizar las acciones principales.
- Permitir salir de la demostración y regresar al mundo 3D.

### Fuera de alcance

- Conexión con el backend o API de SIMON.
- Autenticación, permisos, Redux o servicios del ERP.
- Consultar o modificar inventario real.
- Registrar ventas, pagos, movimientos de caja o facturas reales.
- Integrar el módulo completo de listado, filtros e historial de ventas.
- Crear clientes o productos.
- Replicar todas las reglas tributarias, promocionales o de caja del sistema productivo.
- Incorporar otros módulos (Compras o Inventario) en este sprint.
- Cambios generales al diseño de la landing KOH o al mundo 3D que no sean necesarios para abrir y cerrar la demostración.

## 3. Referencia al módulo real de SIMON

Usar el análisis del módulo ` C:/Users/PC/Desktop/SIMON_suite/frontend/src/features/ventas/` como referencia funcional y visual, especialmente:

- `HeaderVenta.tsx`: estructura del encabezado de la venta.
- `ProductoSelector.tsx`: búsqueda y selección de productos.
- `AddProductosVenta.tsx` y `TableProductos.tsx`: composición del detalle y edición de cantidades.
- `ProductosTotales.tsx`: presentación del resumen.
- `PagoVentaModal.tsx`: referencia visual para la simulación del pago.
- `DetalleVentaModal.tsx`: referencia para la confirmación o comprobante.

Reutilizar ideas de interacción, jerarquía visual y flujo. No importar directamente componentes, hooks, servicios, tipos ni dependencias que estén acoplados al backend, Redux, autenticación, permisos o contexto operativo de SIMON.

Las reglas de promociones y cálculos del frontend y backend de SIMON presentan diferencias. Para esta demostración se implementará un cálculo local sencillo, explícito y consistente; no se afirmará que reproduce todas las reglas productivas.

## 4. Historias de usuario

### HU-01 — Ingresar a la demostración de Ventas

**Como** visitante de KOH,
**quiero** ingresar a la estación Ventas desde el mundo 3D,
**para** conocer cómo se desarrolla una venta en SIMON Suite.

**Criterios de aceptación**

- Desde la estación Ventas se puede iniciar la demostración.
- La demostración se presenta en una interfaz DOM, sin convertir los controles comerciales en objetos 3D.
- La experiencia conserva una forma clara de regresar al mundo 3D.
- Las estaciones Compras e Inventario no abren demostraciones nuevas en este sprint.

### HU-02 — Explorar y agregar productos

**Como** visitante,
**quiero** buscar productos y agregarlos a una venta,
**para** comprender cómo se construye el detalle de una operación.

**Criterios de aceptación**

- Se muestra un catálogo ficticio con nombre, categoría y precio.
- La búsqueda permite encontrar productos por nombre o código.
- El filtro por categoría limita los resultados.
- Al agregar un producto se incorpora al detalle con cantidad inicial de una unidad.
- Si el producto ya está en el detalle, agregarlo nuevamente incrementa su cantidad en lugar de duplicar la línea.

### HU-03 — Administrar el detalle y consultar totales

**Como** visitante,
**quiero** modificar cantidades y retirar productos,
**para** observar cómo cambian los valores de la venta.

**Criterios de aceptación**

- Se puede aumentar o disminuir la cantidad de cada producto.
- No se permiten cantidades finales inferiores a una unidad.
- Se puede eliminar una línea del detalle.
- Subtotal, descuentos, impuestos y total se actualizan al cambiar el detalle.
- Los valores mostrados se calculan localmente y son consistentes entre sí.
- Si el detalle queda vacío, el resumen refleja una venta sin productos y no permite continuar al pago.

### HU-04 — Simular el pago y finalizar la demostración

**Como** visitante,
**quiero** simular el pago de la venta,
**para** conocer cómo termina el flujo de una operación comercial.

**Criterios de aceptación**

- El pago solo puede iniciarse cuando existe al menos un producto en el detalle.
- Se puede seleccionar un método de pago ficticio.
- El valor recibido debe ser positivo.
- La interfaz muestra el saldo pendiente cuando el pago no cubre el total.
- Si el valor recibido supera el total, se muestra el cambio.
- La demostración solo muestra la confirmación de venta cuando el pago cubre el total.
- La confirmación indica claramente que se trata de una operación demostrativa, sin registro real en SIMON.

### HU-05 — Seguir una guía interactiva

**Como** visitante,
**quiero** recibir indicaciones durante la demostración,
**para** comprender y completar las acciones principales del flujo de ventas.

**Criterios de aceptación**

- La guía explica brevemente el propósito de cada etapa.
- Los pasos principales requieren realizar la acción correspondiente; no basta con pulsar “Siguiente” para marcar todo como completado.
- La guía reconoce cuando se agrega un producto, se modifica el detalle y se completa el pago.
- Se puede cerrar o salir de la guía sin bloquear la interfaz.
- La guía no impide que el usuario explore los controles disponibles.

## 5. Tareas del sprint

| ID     | Tarea                                                                                                    | Historia            | Estado    |
| ------ | -------------------------------------------------------------------------------------------------------- | ------------------- | --------- |
| SP5-01 | Revisar la estructura actual de navegación y el mecanismo de entrada/salida de estaciones del mundo 3D. | HU-01               | Completada: navegación e interacción actuales revisadas. |
| SP5-02 | Definir los tipos propios de la demostración de ventas, sin importar tipos desde SIMON.                 | HU-02, HU-03, HU-04 | Completada: tipos propios de la demo definidos. |
| SP5-03 | Crear datos ficticios para productos, categorías, cliente y métodos de pago.                           | HU-02, HU-04        | Completada: catálogo, cliente y métodos ficticios definidos. |
| SP5-04 | Crear la estructura de la página y los componentes DOM de la demostración.                             | HU-01               | Pendiente: pantalla DOM implementada; requiere validación manual. |
| SP5-05 | Implementar búsqueda y filtro local del catálogo.                                                      | HU-02               | Pendiente: búsqueda y filtro implementados; requiere validación manual. |
| SP5-06 | Implementar agregado de productos y administración del detalle.                                         | HU-02, HU-03        | Pendiente: agregado, cantidades y eliminación implementados; requiere validación manual. |
| SP5-07 | Implementar el cálculo local de subtotal, descuentos, impuestos y total.                                | HU-03               | Pendiente: cálculo local implementado; requiere validación manual. |
| SP5-08 | Implementar la interfaz de pago simulado, saldo pendiente y cambio.                                      | HU-04               | Pendiente: pagos parciales, saldo y cambio implementados; requiere validación manual. |
| SP5-09 | Implementar la confirmación o comprobante ficticio de la venta.                                         | HU-04               | Pendiente: comprobante ficticio implementado; requiere validación manual. |
| SP5-10 | Implementar la guía interactiva vinculada a las acciones del flujo.                                     | HU-05               | Pendiente: guía ligada a acciones implementada; requiere validación manual. |
| SP5-11 | Integrar la entrada desde la estación Ventas y el retorno al mundo 3D.                                  | HU-01               | Pendiente: entrada desde Ventas y retorno al mundo integrados; requiere validación manual. |
| SP5-12 | Ajustar estilos y comportamiento responsive para la experiencia de demostración.                        | HU-01 a HU-05       | Pendiente: estilos responsive implementados; requieren revisión manual. |
| SP5-13 | Ejecutar validación técnica básica y actualizar este sprint con los estados reales.                   | HU-01 a HU-05       | Parcial: build exitoso; validación funcional manual pendiente. |

## 6. Arquitectura sugerida

Ubicar la implementación dentro de una feature independiente, adaptando los nombres a la estructura real del repositorio:

```text
src/features/sales-demo/
├── components/
│   ├── SalesHeader.tsx
│   ├── ProductSelector.tsx
│   ├── SalesDetail.tsx
│   ├── SalesTotals.tsx
│   ├── PaymentPanel.tsx
│   ├── SalesReceipt.tsx
│   └── SalesGuide.tsx
├── data/
│   └── mockSalesData.ts
├── hooks/
│   └── useSalesDemo.ts
├── utils/
│   └── salesCalculator.ts
├── pages/
│   └── SalesDemoPage.tsx
└── types.ts
```

La estructura es una guía, no una obligación de crear cada archivo si la implementación actual permite una solución más simple y coherente.

### Separación de responsabilidades

- **React DOM:** catálogo, detalle, totales, pago, comprobante y guía.
- **Three.js / React Three Fiber:** mundo 3D, avatar, estaciones y navegación espacial.
- **Estado local:** cliente ficticio, productos seleccionados, cantidades, cálculo, pago y estado de la demostración.
- **Datos mock:** productos, categorías, precios, impuestos y métodos de pago ficticios.

No conectar el estado comercial con el mundo 3D más allá de la navegación necesaria para entrar y salir de la experiencia.

## 7. Reglas simplificadas de la demostración

1. Usar un cliente ficticio preseleccionado para evitar formularios de datos personales.
2. Usar un catálogo pequeño y estático.
3. Cada producto tiene un precio de demostración y, cuando aplique, una tasa de impuesto explícita.
4. Mantener una única regla de cálculo local y documentada en el código.
5. Si se muestran descuentos, deben ser datos ficticios definidos en el catálogo; evitar reproducir parcialmente las reglas complejas de promociones de SIMON.
6. El pago es local. No invocar servicios ni generar movimientos reales.
7. La venta finalizada es únicamente un estado visual de la demostración.
8. Reiniciar la demostración debe limpiar el detalle, el pago y el estado de finalización.

## 8. Restricciones técnicas

- Mantener React 18, TypeScript 5, Vite 6, React Three Fiber 8 y Three.js 0.172.
- No actualizar dependencias salvo que exista una necesidad técnica justificada.
- No agregar backend, endpoints, llamadas HTTP, autenticación, Redux ni servicios de SIMON.
- No importar componentes acoplados a `frontend/src/features/ventas/` directamente.
- No modificar el comportamiento del modo preview del Hero.
- No romper las colisiones, interacciones ni controles existentes del mundo 3D.
- Mantener la identidad visual de KOH y una interfaz usable en escritorio y móvil.

## 9. Validación y definición de terminado

El sprint se considera terminado cuando:

- Se puede entrar a la demostración desde la estación Ventas.
- Se puede buscar, filtrar y agregar productos.
- Se puede editar cantidades y eliminar líneas.
- Los totales se actualizan correctamente.
- Se puede simular un pago parcial y observar el saldo pendiente.
- Se puede completar el pago y ver la confirmación ficticia.
- La guía acompaña las acciones principales.
- Se puede regresar al mundo 3D sin perder estabilidad de la experiencia.
- La landing y el modo preview siguen funcionando.
- La compilación de producción termina correctamente.

**Validación manual:** el usuario realizará la prueba funcional ejecutando `npm run dev`. No se requiere automatización de navegador, sandbox, capturas, pruebas E2E ni una batería exhaustiva de pruebas para este sprint.

## 10. Estado del sprint

| Elemento        | Estado       |
| --------------- | ------------ |
| HU-01 a HU-05   | Parciales; validación manual pendiente. |
| SP5-01 a SP5-13 | Parciales: falta validación manual de interfaz y flujo. |
| Sprint 5        | Implementación parcial; validación manual pendiente. |
