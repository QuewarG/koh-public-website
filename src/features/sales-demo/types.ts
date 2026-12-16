export type SalesCategory = 'Bebidas' | 'Abarrotes' | 'Aseo';
export type PaymentMethod = 'Efectivo' | 'Tarjeta' | 'Transferencia';

export interface DemoProduct {
  id: string;
  code: string;
  name: string;
  category: SalesCategory;
  description: string;
  price: number;
  taxRate: number;
  discountRate: number;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CalculatedLine {
  product: DemoProduct;
  quantity: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

export interface SalesTotals {
  lines: CalculatedLine[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

export interface DemoPayment {
  method: PaymentMethod;
  received: number;
  applied: number;
  change: number;
}
