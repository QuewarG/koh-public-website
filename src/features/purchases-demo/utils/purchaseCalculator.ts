import type { PurchaseLine, PurchaseProduct, PurchaseTotals } from '../types';

export function formatPurchaseCOP(value: number) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Round each line's base and each applicable tax to whole COP before totaling. */
export function calculatePurchase(lines: PurchaseLine[], products: PurchaseProduct[]): PurchaseTotals {
  const calculatedLines = lines.flatMap((line) => {
    const product = products.find(({ id }) => id === line.productId);
    if (!product) return [];

    const subtotal = Math.round(line.quantity * line.unitCost);
    const taxes = product.taxes.map((tax) => ({
      ...tax,
      amount: Math.round(subtotal * tax.rate / 100),
    }));
    const taxTotal = taxes.reduce((sum, tax) => sum + tax.amount, 0);

    return [{ product, quantity: line.quantity, unitCost: line.unitCost, subtotal, taxes, taxTotal, total: subtotal + taxTotal }];
  });

  const subtotal = calculatedLines.reduce((sum, line) => sum + line.subtotal, 0);
  const taxTotal = calculatedLines.reduce((sum, line) => sum + line.taxTotal, 0);
  return { lines: calculatedLines, subtotal, taxTotal, total: subtotal + taxTotal };
}
