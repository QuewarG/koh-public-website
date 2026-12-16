import type { CartLine, DemoProduct, SalesTotals } from '../types';

export function formatCOP(value: number) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function calculateSale(cart: CartLine[], products: DemoProduct[]): SalesTotals {
  const lines = cart.flatMap((item) => {
    const product = products.find(({ id }) => id === item.productId);
    if (!product || item.quantity < 1) return [];

    const subtotal = product.price * item.quantity;
    const discount = Math.round(subtotal * product.discountRate);
    const tax = Math.round((subtotal - discount) * product.taxRate);

    return [{ product, quantity: item.quantity, subtotal, discount, tax, total: subtotal - discount + tax }];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.subtotal, 0);
  const discount = lines.reduce((sum, line) => sum + line.discount, 0);
  const tax = lines.reduce((sum, line) => sum + line.tax, 0);
  return { lines, subtotal, discount, tax, total: subtotal - discount + tax };
}
