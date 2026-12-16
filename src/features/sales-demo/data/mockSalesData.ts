import type { DemoProduct, PaymentMethod } from '../types';

export const DEMO_CUSTOMER = 'Comercializadora Horizonte (Demo)';
export const TAX_LABEL = 'IVA demostrativo · 19%';

export const PAYMENT_METHODS: PaymentMethod[] = ['Efectivo', 'Tarjeta', 'Transferencia'];

export const MOCK_PRODUCTS: DemoProduct[] = [
  { id: 'agua-mineral', code: 'BEB-001', name: 'Agua mineral 600 ml', category: 'Bebidas', description: 'Agua con gas · unidad', price: 2500, taxRate: 0.19, discountRate: 0 },
  { id: 'jugo-naranja', code: 'BEB-014', name: 'Jugo de naranja 1 L', category: 'Bebidas', description: 'Bebida de fruta · unidad', price: 6800, taxRate: 0.19, discountRate: 0 },
  { id: 'arroz-premium', code: 'ABR-102', name: 'Arroz premium 1 kg', category: 'Abarrotes', description: 'Grano largo · paquete', price: 5400, taxRate: 0.19, discountRate: 0 },
  { id: 'cafe-molido', code: 'ABR-208', name: 'Café molido 500 g', category: 'Abarrotes', description: 'Tueste medio · paquete', price: 18900, taxRate: 0.19, discountRate: 0 },
  { id: 'kit-desayuno', code: 'ABR-310', name: 'Kit desayuno demo', category: 'Abarrotes', description: 'Selección de productos · kit', price: 26900, taxRate: 0.19, discountRate: 0.05 },
  { id: 'detergente', code: 'ASE-021', name: 'Detergente 1 kg', category: 'Aseo', description: 'Limpieza del hogar · unidad', price: 14900, taxRate: 0.19, discountRate: 0 },
];
