# Sprint 6 — Demostración interactiva del módulo de Compras

**Proyecto:** KOH Public Website  
**Etapa:** 4 — Demostraciones de SIMON Suite  
**Módulo:** Compras  
**Estado inicial:** Planificado

## 1. Objetivo del sprint

Implementar en KOH una demostración interactiva del flujo de registro de compras de SIMON Suite. El visitante podrá completar una factura ficticia, seleccionar un proveedor, agregar productos, modificar cantidades y costos, consultar impuestos y totales, registrar la compra de forma simulada y visualizar su confirmación.

La experiencia será independiente del ERP y utilizará datos ficticios y estado local de React.

## 2. Alcance

### Incluido

- Acceder a la demostración desde la estación **Compras** del mundo 3D.
- Presentar una interfaz DOM independiente del lienzo de Three.js.
- Capturar número o código de factura, fecha y proveedor ficticio.
- Mostrar proveedores ficticios activos.
- Mostrar un catálogo pequeño de productos con búsqueda y filtro por categoría.
- Agregar productos al detalle de compra.
- Evitar líneas duplicadas: si se agrega un producto existente, incrementar su cantidad.
- Permitir modificar cantidades y costos unitarios y eliminar líneas.
- Calcular subtotal, impuestos y total de manera local.
- Validar los campos requeridos y los valores de las líneas.
- Confirmar el registro ficticio de la compra.
- Mostrar un resumen o comprobante e indicar el estado local de la compra.
- Permitir una acción local de finalización/recepción para mostrar el cambio de estado, sin modificar inventario real.
- Incluir una guía interactiva vinculada a las acciones principales.
- Permitir regresar al mundo 3D.

### Fuera de alcance

- Conexión con backend o API de SIMON.
- Autenticación, permisos, Redux o servicios del ERP.
- Sucursal, puntos operativos, turnos y validaciones de caja.
- Registrar movimientos reales de inventario o caja.
- Pagos a proveedores, abonos, saldos o cuentas por pagar. El módulo analizado no presenta un flujo de pagos asociado a Compras.
- Actualizar costos reales de productos.
- Crear proveedores o productos.
- Listado paginado, filtros históricos y exportación Excel.
- Edición persistente, consulta histórica o anulación con reversos.
- Replicar todas las reglas productivas de SIMON.
- Implementar demostraciones nuevas de otros módulos.
- Cambios generales a la landing o al mundo 3D que no sean necesarios para abrir y cerrar la demostración.

## 3. Referencia al módulo real de SIMON

Utilizar como referencia funcional y visual el módulo ubicado en:

`C:/Users/PC/Desktop/SIMON_suite/frontend/src/features/compras/`

Archivos de referencia identificados:

- `components/Headers/HeaderCompra.tsx`: factura, fecha, proveedor, tipo y punto operativo.
- `components/AddProductosCompra.tsx`: composición del detalle y coordinación de líneas y totales.
- `components/Tablas/TableProductos.tsx`: edición de cantidades/costos, filtros y eliminación.
- `components/Footer/ProductosTotales.tsx`: resumen de subtotal, impuestos y total.
- `utils/compraCalculator.ts`: cálculo local de líneas e importes.
- `components/Tablas/TableCompras.tsx` y `components/Actions/CompraActions.tsx`: referencia opcional para estados y acciones, no necesaria para el flujo principal.

Reutilizar patrones de interacción, jerarquía visual y comportamiento. No importar directamente componentes, hooks, servicios, tipos ni dependencias acoplados al backend, Redux, autenticación, permisos o contexto operativo de SIMON.

El módulo real no tiene un flujo de pagos asociado a Compras. La finalización de una compra en el backend afecta inventario y caja, pero KOH no debe simular ni ejecutar esos efectos reales.

## 4. Historias de usuario

### HU-01 — Ingresar a la demostración de Compras

**Como** visitante de KOH,  
**quiero** ingresar a la estación Compras desde el mundo 3D,  
**para** conocer cómo se registra una compra en SIMON Suite.

**Criterios de aceptación**
- Desde la estación Compras se puede iniciar la demostración.
- La experiencia se presenta en una interfaz DOM, sin convertir los controles comerciales en objetos 3D.
- Existe una forma clara de regresar al mundo 3D.
- Las experiencias de Ventas e Inventario conservan su comportamiento actual.

### HU-02 — Registrar los datos de la factura y seleccionar proveedor

**Como** visitante,  
**quiero** ingresar los datos básicos de una factura y seleccionar un proveedor,  
**para** identificar la compra que voy a registrar.

**Criterios de aceptación**
- Se solicita un código o número de factura.
- La fecha tiene un valor inicial correspondiente al día de la demostración y puede visualizarse claramente.
- Se muestra un proveedor ficticio seleccionado o se permite elegir uno del conjunto de proveedores activos.
- No se solicitan datos personales reales.
- No se permite confirmar la compra si falta el código de factura, proveedor o detalle de productos.

### HU-03 — Explorar y agregar productos a la compra

**Como** visitante,  
**quiero** buscar productos y agregarlos al detalle de compra,  
**para** construir una factura con los artículos adquiridos.

**Criterios de aceptación**
- Se muestra un catálogo ficticio con nombre, código, categoría, medida, costo de referencia e impuestos aplicables.
- La búsqueda permite encontrar productos por nombre o código.
- El filtro por categoría limita los resultados.
- Al agregar un producto nuevo se incorpora con cantidad inicial de una unidad y su costo de referencia.
- Si el producto ya existe en el detalle, agregarlo nuevamente incrementa su cantidad y no crea otra línea.

### HU-04 — Administrar el detalle y consultar totales

**Como** visitante,  
**quiero** modificar cantidades y costos y retirar productos,  
**para** observar cómo se calcula el valor de la compra.

**Criterios de aceptación**
- Se puede modificar la cantidad de cada línea.
- La cantidad final debe ser mayor que cero.
- Se puede modificar el costo unitario.
- No se permiten costos unitarios negativos ni iguales a cero para confirmar la compra.
- Se puede eliminar una línea.
- Subtotal, impuestos y total se actualizan al modificar el detalle.
- Si el detalle queda vacío, no se permite confirmar la compra.
- Los cálculos locales usan una regla consistente y redondeo monetario definido.

### HU-05 — Confirmar y finalizar la compra demostrativa

**Como** visitante,  
**quiero** confirmar la compra y visualizar su estado,  
**para** comprender cómo termina el registro de una factura de compra.

**Criterios de aceptación**
- La confirmación está disponible únicamente cuando la cabecera y el detalle son válidos.
- Al confirmar, se muestra un resumen ficticio con factura, fecha, proveedor, productos e importes.
- La compra queda inicialmente en estado local **Activa** o **Registrada**.
- Se puede ejecutar una acción demostrativa de **Finalizar recepción** que cambia el estado local a **Finalizada**.
- La interfaz aclara que no se actualiza el inventario ni la caja real de SIMON.
- No se muestra un pago a proveedor, abono o saldo pendiente como parte del flujo.

### HU-06 — Seguir una guía interactiva

**Como** visitante,  
**quiero** recibir indicaciones durante la demostración,  
**para** comprender y completar las acciones principales del proceso de Compras.

**Criterios de aceptación**
- La guía explica brevemente los datos de factura, selección de proveedor, detalle y confirmación.
- Los pasos principales requieren realizar la acción correspondiente; no basta con pulsar “Siguiente”.
- La guía reconoce el ingreso de los datos, la selección/agregado de productos, la edición del detalle y la confirmación.
- La guía reconoce la finalización local si ese paso está incluido en el recorrido.
- Se puede cerrar o salir de la guía sin bloquear la interfaz.

## 5. Tareas del sprint

| ID | Tarea | Historia | Estado |
|---|---|---|---|
| SP6-01 | Revisar la navegación actual de la estación Compras y el patrón de entrada/salida utilizado por la demo de Ventas. | HU-01 | Completada: navegación de Compras y entrada/salida revisadas. |
| SP6-02 | Definir tipos propios para proveedor, producto, impuesto, línea y compra demostrativa. | HU-02 a HU-05 | Completada: tipos propios de compras definidos. |
| SP6-03 | Crear datos ficticios de proveedores, productos, categorías e impuestos. | HU-02, HU-03 | Completada: proveedores, productos, categorías e impuestos ficticios definidos. |
| SP6-04 | Crear la estructura DOM de la demostración y su página principal. | HU-01 | Pendiente de validación manual: página DOM implementada. |
| SP6-05 | Implementar la cabecera de factura, fecha y selección de proveedor. | HU-02 | Pendiente de validación manual: factura, fecha y proveedor implementados. |
| SP6-06 | Implementar búsqueda, filtro y selección local de productos. | HU-03 | Pendiente de validación manual: búsqueda y filtro local implementados. |
| SP6-07 | Implementar el detalle de compra con edición de cantidades/costos y eliminación. | HU-03, HU-04 | Pendiente de validación manual: edición de cantidades/costos y eliminación implementadas. |
| SP6-08 | Implementar el cálculo local de subtotal, impuestos y total. | HU-04 | Pendiente de validación manual: cálculo local implementado. |
| SP6-09 | Implementar validaciones y confirmación ficticia de la compra. | HU-02, HU-04, HU-05 | Pendiente de validación manual: validaciones y confirmación ficticia implementadas. |
| SP6-10 | Implementar el cambio local de estado a Finalizada, sin efectos reales de inventario o caja. | HU-05 | Pendiente de validación manual: cambio local a Finalizada implementado. |
| SP6-11 | Implementar la guía interactiva vinculada a las acciones del flujo. | HU-06 | Pendiente de validación manual: guía ligada a acciones implementada. |
| SP6-12 | Integrar la entrada desde la estación Compras y el retorno al mundo 3D. | HU-01 | Pendiente de validación manual: entrada desde Compras y retorno integrados. |
| SP6-13 | Ajustar estilos y comportamiento responsive. | HU-01 a HU-06 | Pendiente de revisión manual: estilos responsive implementados. |
| SP6-14 | Ejecutar validación técnica básica y actualizar este sprint con los estados reales. | HU-01 a HU-06 | Parcial: build exitoso; validación funcional manual pendiente. |

## 6. Arquitectura sugerida

Ubicar la implementación en una feature independiente, adaptando los nombres a la estructura real del repositorio:

```text
src/features/purchases-demo/
├── components/
│   ├── PurchaseHeader.tsx
│   ├── SupplierSelector.tsx
│   ├── ProductSelector.tsx
│   ├── PurchaseDetail.tsx
│   ├── PurchaseTotals.tsx
│   ├── PurchaseConfirmation.tsx
│   └── PurchaseGuide.tsx
├── data/
│   └── mockPurchaseData.ts
├── hooks/
│   └── usePurchaseDemo.ts
├── utils/
│   └── purchaseCalculator.ts
├── pages/
│   └── PurchaseDemoPage.tsx
└── types.ts
```

Esta estructura es orientativa. No es necesario crear cada archivo si la arquitectura actual permite una solución más sencilla.

### Separación de responsabilidades

- **React DOM:** cabecera, proveedor, catálogo, detalle, totales, confirmación y guía.
- **Three.js / React Three Fiber:** mundo 3D, avatar, estaciones y navegación espacial.
- **Estado local:** factura, fecha, proveedor, líneas, cálculo y estado demostrativo.
- **Datos mock:** proveedores, productos, categorías e impuestos.

No conectar el estado de Compras con el mundo 3D más allá de la navegación necesaria para entrar y salir de la experiencia.

## 7. Reglas simplificadas de la demostración

1. Utilizar proveedores ficticios y activos.
2. Utilizar un catálogo pequeño de productos ficticios.
3. Cada producto tiene un costo de referencia y una lista explícita de impuestos.
4. Al agregar un producto, utilizar cantidad inicial 1 y costo de referencia; permitir editar ambos.
5. Un producto no puede aparecer duplicado en líneas separadas. Si se agrega de nuevo, incrementar la cantidad.
6. La cantidad debe ser mayor que cero y el costo unitario debe ser mayor que cero para confirmar.
7. Calcular impuestos sobre el importe de cada línea con una regla única, explícita y documentada en el código.
8. Definir y aplicar redondeo monetario de forma consistente.
9. No incluir descuentos, porque el módulo analizado no los contempla en el formulario ni en su calculadora.
10. La compra confirmada y su finalización son estados locales de la demostración.
11. Finalizar la recepción no modifica inventario, costo de producto, caja ni ningún dato real.
12. Reiniciar la demostración limpia cabecera, detalle, confirmación y estado.

## 8. Restricciones técnicas

- Mantener las versiones actuales de React, TypeScript, Vite, React Three Fiber y Three.js.
- No actualizar dependencias salvo necesidad técnica justificada.
- No agregar backend, endpoints, llamadas HTTP, autenticación, Redux ni servicios de SIMON.
- No importar componentes acoplados a `frontend/src/features/compras/` directamente.
- No implementar pagos ni movimientos de caja.
- No modificar el comportamiento del modo preview del Hero.
- No romper la demostración de Ventas, las colisiones, interacciones ni controles existentes del mundo 3D.
- Mantener la identidad visual de KOH y una interfaz usable en escritorio y móvil.

## 9. Validación y definición de terminado

El sprint se considera terminado cuando:

- Se puede entrar a la demostración desde la estación Compras.
- Se puede ingresar factura, fecha y proveedor.
- Se puede buscar, filtrar y agregar productos.
- Agregar un producto repetido incrementa su cantidad.
- Se pueden editar cantidades y costos y eliminar líneas.
- Los totales e impuestos se actualizan correctamente.
- Las validaciones impiden confirmar una compra incompleta o con valores inválidos.
- Se puede confirmar la compra y ver su resumen ficticio.
- Se puede cambiar el estado local a Finalizada, sin efectos reales.
- La guía acompaña las acciones principales.
- Se puede regresar al mundo 3D.
- La demostración de Ventas, la landing y el modo preview siguen funcionando.
- La compilación de producción termina correctamente.

**Validación manual:** el usuario realizará la prueba funcional ejecutando `npm run dev`. No se requiere automatización de navegador, sandbox, capturas, pruebas E2E ni una batería exhaustiva de pruebas.

## 10. Estado del sprint

| Elemento | Estado |
|---|---|
| HU-01 a HU-06 | Parciales; validación manual pendiente. |
| SP6-01 a SP6-14 | Parciales: faltan validaciones manuales. |
| Sprint 6 | Implementación parcial; validación manual pendiente. |
