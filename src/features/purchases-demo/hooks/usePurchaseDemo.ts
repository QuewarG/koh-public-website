import { useMemo, useState } from 'react';
import { MOCK_PURCHASE_PRODUCTS, MOCK_SUPPLIERS } from '../data/mockPurchaseData';
import { calculatePurchase } from '../utils/purchaseCalculator';
import type { DemoPurchase, PurchaseLine } from '../types';

function todayAsLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function usePurchaseDemo() {
  const [invoiceCode, setInvoiceCode] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(todayAsLocalDate);
  const [supplierId, setSupplierId] = useState('');
  const [lines, setLines] = useState<PurchaseLine[]>([]);
  const [hasAddedProduct, setHasAddedProduct] = useState(false);
  const [hasEditedDetail, setHasEditedDetail] = useState(false);
  const [confirmedPurchase, setConfirmedPurchase] = useState<DemoPurchase | null>(null);

  const totals = useMemo(() => calculatePurchase(lines, MOCK_PURCHASE_PRODUCTS), [lines]);
  const validInvoice = invoiceCode.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(invoiceDate);
  const validLines = lines.length > 0 && lines.every((line) => (
    Number.isFinite(line.quantity) && line.quantity > 0
    && Number.isFinite(line.unitCost) && line.unitCost > 0
  ));
  const canConfirm = validInvoice && Boolean(supplierId) && validLines;
  const status = confirmedPurchase?.status ?? null;

  const addProduct = (productId: string) => {
    const product = MOCK_PURCHASE_PRODUCTS.find(({ id }) => id === productId);
    if (!product) return;
    setLines((current) => {
      const existing = current.find((line) => line.productId === productId);
      return existing
        ? current.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { productId, quantity: 1, unitCost: product.referenceCost }];
    });
    setHasAddedProduct(true);
  };

  const updateLine = (productId: string, changes: Partial<PurchaseLine>) => {
    setLines((current) => current.map((line) => line.productId === productId ? { ...line, ...changes } : line));
    setHasEditedDetail(true);
  };

  const removeProduct = (productId: string) => {
    setLines((current) => current.filter((line) => line.productId !== productId));
    setHasEditedDetail(true);
  };

  const confirmPurchase = () => {
    const supplier = MOCK_SUPPLIERS.find((item) => item.id === supplierId);
    if (!canConfirm || status || !supplier) return false;
    setConfirmedPurchase({
      invoiceCode: invoiceCode.trim(),
      invoiceDate,
      supplier,
      lines: totals.lines,
      totals,
      status: 'Registrada',
    });
    return true;
  };

  const finalizePurchase = () => {
    if (status !== 'Registrada') return false;
    setConfirmedPurchase((current) => current ? { ...current, status: 'Finalizada' } : current);
    return true;
  };

  const reset = () => {
    setInvoiceCode('');
    setInvoiceDate(todayAsLocalDate());
    setSupplierId('');
    setLines([]);
    setHasAddedProduct(false);
    setHasEditedDetail(false);
    setConfirmedPurchase(null);
  };

  return {
    invoiceCode,
    invoiceDate,
    supplierId,
    lines,
    totals,
    status,
    confirmedPurchase,
    validInvoice,
    validLines,
    canConfirm,
    hasAddedProduct,
    hasEditedDetail,
    setInvoiceCode,
    setInvoiceDate,
    setSupplierId,
    addProduct,
    updateLine,
    removeProduct,
    confirmPurchase,
    finalizePurchase,
    reset,
  };
}
