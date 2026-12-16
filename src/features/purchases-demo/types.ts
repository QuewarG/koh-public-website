export interface DemoSupplier {
  id: string;
  name: string;
  label: string;
}

export interface DemoTax {
  code: string;
  name: string;
  rate: number;
}

export interface PurchaseProduct {
  id: string;
  code: string;
  name: string;
  category: string;
  measure: string;
  referenceCost: number;
  taxes: DemoTax[];
}

export interface PurchaseLine {
  productId: string;
  quantity: number;
  unitCost: number;
}

export interface CalculatedTax {
  code: string;
  name: string;
  rate: number;
  amount: number;
}

export interface CalculatedPurchaseLine {
  product: PurchaseProduct;
  quantity: number;
  unitCost: number;
  subtotal: number;
  taxes: CalculatedTax[];
  taxTotal: number;
  total: number;
}

export interface PurchaseTotals {
  lines: CalculatedPurchaseLine[];
  subtotal: number;
  taxTotal: number;
  total: number;
}

export type PurchaseStatus = 'Registrada' | 'Finalizada';

export interface DemoPurchase {
  invoiceCode: string;
  invoiceDate: string;
  supplier: DemoSupplier;
  lines: CalculatedPurchaseLine[];
  totals: PurchaseTotals;
  status: PurchaseStatus;
}
