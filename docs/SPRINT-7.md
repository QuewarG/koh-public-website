# Sprint 7 — Demostración interactiva del módulo de Inventario

**Proyecto:** KOH Public Website  
**Etapa:** 4 — Demostraciones de SIMON Suite  
**Módulo:** Inventario  
**Estado inicial:** En progreso

## 1. Objetivo del sprint

Implementar en KOH una demostración interactiva del inventario de SIMON Suite centrada en la consulta de existencias y el conteo físico.

El visitante podrá explorar un inventario ficticio, comprender la diferencia entre stock actual, reservado, pendiente y disponible, registrar cantidades físicas, identificar productos cuadrados, sobrantes o faltantes, revisar un resumen de diferencias y confirmar un resultado simulado.

La experiencia será independiente del ERP y funcionará con datos ficticios y estado local de React.

## 2. Alcance

### Incluido

- Acceder a la demostración desde la estación **Inventario** del mundo 3D.
- Presentar una interfaz DOM independiente del lienzo de Three.js.
- Mostrar un resumen de existencias con stock actual, reservado, pendiente y disponible.
- Explicar de forma sencilla qué representa cada concepto.
- Mostrar una tabla de productos ficticios con nombre, código, categoría, unidad y datos de stock.
- Permitir búsqueda por nombre o código y filtro por categoría.
- Mostrar costo promedio y costo actualizado como datos de referencia cuando estén disponibles en los datos ficticios.
- Iniciar un conteo físico local a partir del stock actual mostrado.
- Permitir ingresar la cantidad física de cada producto.
- Calcular diferencia entre cantidad física y stock del sistema.
- Clasificar cada línea como pendiente, cuadrada, sobrante o faltante.
- Mostrar un resumen de productos contados, pendientes, cuadrados, sobrantes y faltantes.
- Mostrar una valoración estimada de las diferencias, claramente identificada como ilustrativa.
- Impedir confirmar el conteo mientras existan productos pendientes.
- Confirmar el conteo y mostrar un resultado ficticio de los ajustes.
- Incluir una guía interactiva vinculada a las acciones principales.
- Permitir regresar al mundo 3D.

### Fuera de alcance

- Conexión con backend o API de SIMON.
- Autenticación, permisos, Redux o servicios del ERP.
- Consultar o modificar inventario real.
- Sucursales reales o selector operativo conectado a SIMON. Puede mostrarse una sucursal ficticia como contexto.
- Registrar movimientos reales de inventario.
- Ejecutar entradas, salidas o ajustes manuales fuera del conteo físico.
- Transferencias entre sucursales.
- Historial completo de movimientos.
- Integración transaccional con Compras o Ventas.
- Persistencia entre sesiones.
- Exportación Excel.
- Costos contables, caja o facturación.
- Replicar todas las reglas productivas de SIMON.
- Implementar nuevas funcionalidades de Compras o Ventas.
- Cambios generales a la landing o al mundo 3D que no sean necesarios para abrir y cerrar la demostración.

## 3. Referencia al módulo real de SIMON

Utilizar como referencia funcional y visual el módulo ubicado en:

`C:/Users/PC/Desktop/SIMON_suite/frontend/src/features/inventarios/`

La ruta correcta es `inventarios` en plural.

Archivos de referencia identificados:

- `pages/PageInventario.tsx`: estructura de las vistas de stock actual e inventarios físicos.
- `components/Table/TableInventario.tsx`: presentación de stock actual, reservado, pendiente, disponible y costos.
- `components/Header/InventorySummary.tsx`: tarjetas de resumen.
- `components/Filters/InventoryFilters.tsx`: filtros por producto y categoría.
- `pages/PageInventarioForm.tsx`: flujo de creación, edición y consulta del conteo físico.
- `components/Header/HeaderFisico.tsx`: cabecera de fecha y observación.
- `components/Table/TableDetalleInventario.tsx`: captura de stock físico y visualización de diferencias.
- `components/Footer/InventarioFooter.tsx`: resumen del conteo y acciones.
- `models/Inventario.model.ts`: referencia para las estructuras de datos.

Reutilizar patrones de interacción, jerarquía visual y comportamiento. No importar directamente componentes, hooks, servicios, tipos ni dependencias acoplados al backend, Redux, autenticación, permisos o contexto operativo de SIMON.

No asumir que las acciones de ajuste, transferencia o consulta de movimientos del menú `ActionInventario.tsx` están implementadas funcionalmente en la interfaz actual; el análisis encontró que la tabla no les proporciona callbacks.

## 4. Historias de usuario

### HU-01 — Ingresar y comprender el inventario

**Como** visitante de KOH,  
**quiero** ingresar a la estación Inventario y consultar un resumen de existencias,  
**para** comprender cómo se organiza el inventario en SIMON Suite.

**Criterios de aceptación**
- Desde la estación Inventario se puede iniciar la demostración.
- La experiencia se presenta en una interfaz DOM, sin convertir los controles de inventario en objetos 3D.
- Existe una forma clara de regresar al mundo 3D.
- Se muestra un contexto ficticio de sucursal, claramente identificado como demostrativo.
- Se presentan stock actual, reservado, pendiente y disponible.
- La interfaz explica brevemente cada concepto.
- La disponibilidad se calcula con la regla `stock actual - stock reservado`; el stock pendiente se muestra por separado y no se resta de esa fórmula.
- Las demostraciones de Ventas y Compras conservan su comportamiento actual.

### HU-02 — Consultar y filtrar existencias

**Como** visitante,  
**quiero** buscar productos y filtrar el inventario,  
**para** consultar rápidamente las existencias de cada artículo.

**Criterios de aceptación**
- Se muestra una tabla con productos ficticios.
- Cada fila presenta nombre, código, categoría, unidad, stock actual, reservado, pendiente y disponible.
- Cuando estén definidos en los datos mock, también se muestran costo promedio y costo actualizado.
- La búsqueda permite encontrar productos por nombre o código.
- El filtro por categoría limita los resultados.
- El filtrado no elimina productos de la colección completa que se utilizará para el conteo físico.
- Los indicadores generales corresponden al conjunto de datos definido y no cambian incorrectamente por filtrar la tabla, salvo que se indique explícitamente que son métricas de los resultados filtrados.

### HU-03 — Registrar cantidades del conteo físico

**Como** visitante,  
**quiero** ingresar las cantidades que encuentro físicamente,  
**para** comparar las existencias reales con las registradas en el sistema.

**Criterios de aceptación**
- Se puede iniciar un conteo físico local.
- Se muestra la cantidad del sistema basada en el stock actual de cada producto.
- La cantidad física inicia sin registrar y se identifica como pendiente.
- Se puede ingresar una cantidad física igual o mayor que cero.
- El conteo incluye todos los productos de la colección, aunque la tabla esté filtrada.
- La diferencia se calcula como cantidad física menos stock del sistema.
- La interfaz clasifica cada línea como pendiente, cuadrada, sobrante o faltante.
- Una diferencia cero se identifica como cuadrada, positiva como sobrante y negativa como faltante.
- Las cantidades físicas negativas no están permitidas.

### HU-04 — Revisar diferencias y resumen del conteo

**Como** visitante,  
**quiero** revisar las diferencias encontradas y un resumen del conteo,  
**para** identificar sobrantes y faltantes antes de confirmar.

**Criterios de aceptación**
- Se muestran cantidades de productos cuadrados, sobrantes, faltantes y pendientes.
- Los contadores se actualizan al modificar cantidades físicas.
- Se muestra la diferencia por producto.
- Si se presenta una valoración monetaria, debe identificarse como estimación demostrativa y explicar qué costo de referencia utiliza.
- No se debe confundir el valor estimado del ajuste con el valor total del inventario ni con el total calculado por precio de venta.
- Si existen productos pendientes, la interfaz indica cuántos faltan por contar y no permite confirmar.

### HU-05 — Confirmar el conteo físico demostrativo

**Como** visitante,  
**quiero** confirmar el resultado del conteo,  
**para** comprender cómo se presentan los ajustes de inventario.

**Criterios de aceptación**
- Solo se puede confirmar cuando todos los productos tienen cantidad física registrada.
- Antes de confirmar se presenta un resumen de cuadrados, sobrantes y faltantes.
- Al confirmar, se muestra una pantalla o comprobante ficticio con el resultado.
- La demostración explica que los sobrantes representarían entradas y los faltantes representarían salidas.
- La confirmación no modifica el stock real ni crea movimientos en SIMON.
- La interfaz deja claro que el resultado es exclusivamente demostrativo.

### HU-06 — Seguir una guía interactiva

**Como** visitante,  
**quiero** recibir indicaciones durante la consulta y el conteo,  
**para** comprender los conceptos y completar las acciones principales.

**Criterios de aceptación**
- La guía explica stock actual, reservado, pendiente y disponible.
- La guía acompaña la búsqueda y consulta de productos.
- La guía reconoce el inicio del conteo y la captura de cantidades.
- La guía reconoce cuando se revisan las diferencias y se completa el conteo.
- Los pasos principales requieren realizar la acción correspondiente; no basta con pulsar “Siguiente”.
- Se puede cerrar o salir de la guía sin bloquear la interfaz.

## 5. Tareas del sprint

| ID | Tarea | Historia | Estado |
|---|---|---|---|
| SP7-01 | Revisar la navegación de la estación Inventario y los patrones de entrada/salida utilizados por Ventas y Compras. | HU-01 | Completada |
| SP7-02 | Definir tipos propios para producto, stock, categoría, línea de conteo y resultado. | HU-01 a HU-05 | Completada |
| SP7-03 | Crear datos ficticios de productos, categorías y existencias por sucursal ilustrativa. | HU-01, HU-02 | Completada |
| SP7-04 | Implementar cálculos locales de disponibilidad, diferencia y clasificación del conteo. | HU-01, HU-03, HU-04 | Completada |
| SP7-05 | Crear la estructura DOM de la demostración y su página principal. | HU-01 | Parcial — falta validación manual |
| SP7-06 | Implementar tarjetas de resumen y explicación de conceptos de stock. | HU-01 | Parcial — falta validación manual |
| SP7-07 | Implementar tabla de existencias, búsqueda y filtro por categoría. | HU-02 | Parcial — falta validación manual |
| SP7-08 | Implementar el inicio del conteo físico y la captura de cantidades. | HU-03 | Parcial — falta validación manual |
| SP7-09 | Implementar estados por línea y resumen de cuadrados, sobrantes, faltantes y pendientes. | HU-03, HU-04 | Parcial — falta validación manual |
| SP7-10 | Implementar la valoración estimada de diferencias, si se muestra, con etiqueta y costo de referencia explícitos. | HU-04 | Parcial — falta validación manual |
| SP7-11 | Implementar validaciones y confirmación ficticia del conteo. | HU-04, HU-05 | Parcial — falta validación manual |
| SP7-12 | Implementar la guía interactiva vinculada a las acciones del flujo. | HU-06 | Parcial — falta validación manual |
| SP7-13 | Integrar la entrada desde la estación Inventario y el retorno al mundo 3D. | HU-01 | Parcial — falta validación manual |
| SP7-14 | Ajustar estilos y comportamiento responsive. | HU-01 a HU-06 | Parcial — falta validación manual |
| SP7-15 | Ejecutar validación técnica básica y actualizar este sprint con los estados reales. | HU-01 a HU-06 | Parcial — build exitoso; validación funcional pendiente |

## 6. Arquitectura sugerida

Ubicar la implementación en una feature independiente, adaptando los nombres a la estructura real del repositorio:

```text
src/features/inventory-demo/
├── components/
│   ├── InventorySummary.tsx
│   ├── InventoryFilters.tsx
│   ├── InventoryTable.tsx
│   ├── PhysicalCountHeader.tsx
│   ├── PhysicalCountDetail.tsx
│   ├── PhysicalCountSummary.tsx
│   ├── InventoryConfirmation.tsx
│   └── InventoryGuide.tsx
├── data/
│   └── mockInventory.ts
├── hooks/
│   └── useInventoryDemo.ts
├── utils/
│   └── inventoryCalculations.ts
├── pages/
│   └── InventoryDemoPage.tsx
└── types.ts
```

Esta estructura es orientativa. No es necesario crear cada archivo si la arquitectura actual permite una solución más sencilla.

### Separación de responsabilidades

- **React DOM:** resumen, tabla, filtros, conteo, diferencias, confirmación y guía.
- **Three.js / React Three Fiber:** mundo 3D, avatar, estaciones y navegación espacial.
- **Estado local:** filtros, cantidades físicas, clasificación, resumen y estado de confirmación.
- **Datos mock:** productos, categorías y existencias ficticias.

No conectar el estado de Inventario con el mundo 3D más allá de la navegación necesaria para entrar y salir de la experiencia.

## 7. Reglas simplificadas de la demostración

1. Utilizar un conjunto pequeño de productos ficticios y una sucursal ilustrativa.
2. Cada producto debe tener nombre, código, categoría, unidad y valores de stock.
3. Mantener separados stock actual, reservado y pendiente.
4. Calcular disponible como stock actual menos stock reservado. No restar stock pendiente.
5. El stock del sistema utilizado en el conteo físico corresponde al stock actual.
6. La cantidad física inicia sin valor registrado; no asumir que coincide con el sistema.
7. Permitir cantidades físicas iguales o mayores que cero.
8. Calcular diferencia como físico menos sistema.
9. Clasificar: sin conteo = pendiente; diferencia cero = cuadrado; diferencia positiva = sobrante; diferencia negativa = faltante.
10. Mantener una sola colección de conteo; los filtros solo afectan la visualización.
11. No permitir confirmar mientras existan productos pendientes.
12. Si se muestra valoración de diferencias, utilizar un costo de referencia definido y etiquetar el resultado como estimación.
13. La confirmación es un estado local. No actualizar stock, costos ni movimientos reales.
14. Reiniciar la demostración limpia las cantidades físicas, resultados y estado de confirmación.

## 8. Restricciones técnicas

- Mantener las versiones actuales de React, TypeScript, Vite, React Three Fiber y Three.js.
- No actualizar dependencias salvo necesidad técnica justificada.
- No agregar backend, endpoints, llamadas HTTP, autenticación, Redux ni servicios de SIMON.
- No importar componentes acoplados a `frontend/src/features/inventarios/` directamente.
- No implementar ajustes manuales, transferencias ni movimientos históricos.
- No modificar el comportamiento del modo preview del Hero.
- No romper las demostraciones de Ventas y Compras, las colisiones, interacciones ni controles existentes del mundo 3D.
- Mantener la identidad visual de KOH y una interfaz usable en escritorio y móvil.

## 9. Validación y definición de terminado

El sprint se considera terminado cuando:

- Se puede entrar a la demostración desde la estación Inventario.
- Se muestran correctamente las métricas de stock.
- La disponibilidad corresponde a stock actual menos reservado.
- Se puede buscar y filtrar productos.
- Los filtros no eliminan productos del conjunto de conteo.
- Se puede iniciar un conteo físico y registrar cantidades.
- Se identifican correctamente pendientes, cuadrados, sobrantes y faltantes.
- El resumen se actualiza al modificar cantidades.
- No se puede confirmar con productos pendientes.
- Se puede confirmar y visualizar el resultado ficticio.
- La guía acompaña las acciones principales.
- Se puede regresar al mundo 3D.
- Las demostraciones de Ventas y Compras, la landing y el modo preview siguen funcionando.
- La compilación de producción termina correctamente.

**Validación manual:** el usuario realizará la prueba funcional ejecutando `npm run dev`. No se requiere automatización de navegador, sandbox, capturas, pruebas E2E ni una batería exhaustiva de pruebas.

## 10. Estado del sprint

| Elemento | Estado |
|---|---|
| HU-01 a HU-06 | Implementadas parcialmente; validación manual pendiente |
| SP7-01 a SP7-04 | Completadas |
| SP7-05 a SP7-15 | Parciales; requieren validación manual |
| Sprint 7 | Parcial |
