import type { InventoryProduct } from '../types';

export const DEMO_BRANCH = 'Sucursal demostrativa Norte';
export const INVENTORY_CATEGORIES = ['Todas', 'Abarrotes', 'Bebidas', 'Aseo', 'Lácteos'];

export const MOCK_INVENTORY: InventoryProduct[] = [
  { id: 'cafe-grano', code: 'CAF-120', name: 'Café en grano 500 g', category: 'Abarrotes', unit: 'Paquete', stockCurrent: 48, stockReserved: 8, stockPending: 12, averageCost: 15800, updatedCost: 16900 },
  { id: 'arroz-integral', code: 'ABR-208', name: 'Arroz integral 1 kg', category: 'Abarrotes', unit: 'Bolsa', stockCurrent: 64, stockReserved: 10, stockPending: 0, averageCost: 5900, updatedCost: 6200 },
  { id: 'aceite-oliva', code: 'ABR-314', name: 'Aceite de oliva 500 ml', category: 'Abarrotes', unit: 'Botella', stockCurrent: 23, stockReserved: 5, stockPending: 8, averageCost: 23100, updatedCost: 24500 },
  { id: 'jugo-mango', code: 'BEB-071', name: 'Jugo de mango 1 L', category: 'Bebidas', unit: 'Caja', stockCurrent: 35, stockReserved: 7, stockPending: 6, averageCost: 6800, updatedCost: 7100 },
  { id: 'agua-gas', code: 'BEB-093', name: 'Agua con gas 600 ml', category: 'Bebidas', unit: 'Unidad', stockCurrent: 120, stockReserved: 18, stockPending: 24, averageCost: 1900, updatedCost: 2100 },
  { id: 'te-limon', code: 'BEB-116', name: 'Té frío de limón 500 ml', category: 'Bebidas', unit: 'Unidad', stockCurrent: 0, stockReserved: 0, stockPending: 15, averageCost: 2600, updatedCost: 2800 },
  { id: 'limpiador-multiuso', code: 'ASE-044', name: 'Limpiador multiusos 1 L', category: 'Aseo', unit: 'Botella', stockCurrent: 29, stockReserved: 4, stockPending: 5, averageCost: 9100, updatedCost: 9800 },
  { id: 'jabon-manos', code: 'ASE-057', name: 'Jabón líquido para manos 500 ml', category: 'Aseo', unit: 'Botella', stockCurrent: 41, stockReserved: 6, stockPending: 0, averageCost: 7200, updatedCost: 7600 },
  { id: 'leche-avena', code: 'LAC-012', name: 'Bebida de avena 1 L', category: 'Lácteos', unit: 'Caja', stockCurrent: 32, stockReserved: 9, stockPending: 10, averageCost: 8300, updatedCost: 8700 },
];
