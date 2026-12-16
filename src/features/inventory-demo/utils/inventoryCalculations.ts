import type {
  CountResultLine,
  InventoryProduct,
  PhysicalCountEntry,
  PhysicalCountSummary,
  StockSummary,
} from '../types';

export function formatInventoryCOP(value: number) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function calculateStockSummary(products: InventoryProduct[]): StockSummary {
  return products.reduce((summary, product) => ({
    stockCurrent: summary.stockCurrent + product.stockCurrent,
    stockReserved: summary.stockReserved + product.stockReserved,
    stockPending: summary.stockPending + product.stockPending,
    stockAvailable: summary.stockAvailable + (product.stockCurrent - product.stockReserved),
  }), { stockCurrent: 0, stockReserved: 0, stockPending: 0, stockAvailable: 0 });
}

export function calculateCountResults(
  entries: PhysicalCountEntry[],
  products: InventoryProduct[],
): CountResultLine[] {
  return products.flatMap((product) => {
    const entry = entries.find((item) => item.productId === product.id);
    if (!entry) return [];

    const physicalQuantity = entry.physicalQuantity;
    const difference = physicalQuantity === null ? null : physicalQuantity - product.stockCurrent;
    const classification = difference === null ? 'pending'
      : difference === 0 ? 'square'
        : difference > 0 ? 'surplus' : 'shortage';

    return [{ product, stockSystem: product.stockCurrent, physicalQuantity, difference, classification }];
  });
}

export function calculatePhysicalCountSummary(lines: CountResultLine[]): PhysicalCountSummary {
  return lines.reduce((summary, line) => {
    summary.total += 1;
    if (line.classification === 'pending') {
      summary.pending += 1;
      return summary;
    }

    summary.counted += 1;
    if (line.classification === 'square') summary.square += 1;
    if (line.classification === 'surplus' && line.difference !== null) {
      summary.surplus += 1;
      summary.estimatedSurplusValue += Math.round(line.difference * line.product.updatedCost);
    }
    if (line.classification === 'shortage' && line.difference !== null) {
      summary.shortage += 1;
      summary.estimatedShortageValue += Math.round(Math.abs(line.difference) * line.product.updatedCost);
    }
    return summary;
  }, { total: 0, counted: 0, pending: 0, square: 0, surplus: 0, shortage: 0, estimatedSurplusValue: 0, estimatedShortageValue: 0 });
}
