export interface InventoryProduct {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  stockCurrent: number;
  stockReserved: number;
  stockPending: number;
  averageCost: number;
  updatedCost: number;
}

export interface PhysicalCountEntry {
  productId: string;
  physicalQuantity: number | null;
}

export type CountClassification = 'pending' | 'square' | 'surplus' | 'shortage';

export interface CountResultLine {
  product: InventoryProduct;
  stockSystem: number;
  physicalQuantity: number | null;
  difference: number | null;
  classification: CountClassification;
}

export interface StockSummary {
  stockCurrent: number;
  stockReserved: number;
  stockPending: number;
  stockAvailable: number;
}

export interface PhysicalCountSummary {
  total: number;
  counted: number;
  pending: number;
  square: number;
  surplus: number;
  shortage: number;
  estimatedSurplusValue: number;
  estimatedShortageValue: number;
}
