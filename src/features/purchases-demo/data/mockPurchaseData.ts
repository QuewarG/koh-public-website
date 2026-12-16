import type { DemoSupplier, PurchaseProduct } from '../types';

export const MOCK_SUPPLIERS: DemoSupplier[] = [
  { id: 'proveedor-demo-01', name: 'Distribuciones del Valle', label: 'PROV-DEMO-01 · Cali' },
  { id: 'proveedor-demo-02', name: 'Suministros Horizonte', label: 'PROV-DEMO-02 · Medellín' },
  { id: 'proveedor-demo-03', name: 'Comercializadora Central', label: 'PROV-DEMO-03 · Bogotá' },
];

const demoTax = { code: 'IVA-DEMO', name: 'IVA demostrativo', rate: 19 };

export const MOCK_PURCHASE_PRODUCTS: PurchaseProduct[] = [
  { id: 'cafe-grano', code: 'CAF-120', name: 'Café en grano 500 g', category: 'Abarrotes', measure: 'Paquete', referenceCost: 16900, taxes: [demoTax] },
  { id: 'arroz-integral', code: 'ABR-208', name: 'Arroz integral 1 kg', category: 'Abarrotes', measure: 'Bolsa', referenceCost: 6200, taxes: [demoTax] },
  { id: 'aceite-oliva', code: 'ABR-314', name: 'Aceite de oliva 500 ml', category: 'Abarrotes', measure: 'Botella', referenceCost: 24500, taxes: [demoTax] },
  { id: 'jugo-mango', code: 'BEB-071', name: 'Jugo de mango 1 L', category: 'Bebidas', measure: 'Caja', referenceCost: 7100, taxes: [demoTax] },
  { id: 'agua-gas', code: 'BEB-093', name: 'Agua con gas 600 ml', category: 'Bebidas', measure: 'Unidad', referenceCost: 2100, taxes: [demoTax] },
  { id: 'limpiador-multiuso', code: 'ASE-044', name: 'Limpiador multiusos 1 L', category: 'Aseo', measure: 'Botella', referenceCost: 9800, taxes: [demoTax] },
];

export const PURCHASE_CATEGORIES = ['Todas', 'Abarrotes', 'Bebidas', 'Aseo'];
