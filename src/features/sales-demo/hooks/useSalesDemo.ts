import { useMemo, useState } from 'react';
import { MOCK_PRODUCTS } from '../data/mockSalesData';
import { calculateSale } from '../utils/salesCalculator';
import type { CartLine, DemoPayment, PaymentMethod } from '../types';

export function useSalesDemo() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [payments, setPayments] = useState<DemoPayment[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
  const [receivedValue, setReceivedValue] = useState('');
  const [hasAddedProduct, setHasAddedProduct] = useState(false);
  const [hasEditedDetail, setHasEditedDetail] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  const totals = useMemo(() => calculateSale(cart, MOCK_PRODUCTS), [cart]);
  const paid = payments.reduce((sum, payment) => sum + payment.applied, 0);
  const balance = Math.max(0, totals.total - paid);

  const invalidatePayment = () => {
    setPayments([]);
    setPaymentCompleted(false);
    setReceivedValue('');
  };

  const addProduct = (productId: string) => {
    setCart((current) => {
      const existing = current.find((line) => line.productId === productId);
      return existing
        ? current.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { productId, quantity: 1 }];
    });
    setHasAddedProduct(true);
    invalidatePayment();
  };

  const changeQuantity = (productId: string, quantity: number) => {
    setCart((current) => current.map((line) => line.productId === productId
      ? { ...line, quantity: Math.max(1, quantity) }
      : line));
    setHasEditedDetail(true);
    invalidatePayment();
  };

  const removeProduct = (productId: string) => {
    setCart((current) => current.filter((line) => line.productId !== productId));
    setHasEditedDetail(true);
    invalidatePayment();
  };

  const registerPayment = () => {
    const received = Math.floor(Number(receivedValue));
    if (!Number.isFinite(received) || received <= 0 || balance <= 0) return false;

    const applied = Math.min(received, balance);
    const change = Math.max(0, received - balance);
    setPayments((current) => [...current, { method: paymentMethod, received, applied, change }]);
    setReceivedValue('');

    if (applied >= balance) {
      setPaymentCompleted(true);
      return true;
    }
    return false;
  };

  const reset = () => {
    setCart([]);
    setPayments([]);
    setPaymentMethod('Efectivo');
    setReceivedValue('');
    setHasAddedProduct(false);
    setHasEditedDetail(false);
    setPaymentCompleted(false);
  };

  return {
    cart,
    totals,
    payments,
    paid,
    balance,
    paymentMethod,
    receivedValue,
    hasAddedProduct,
    hasEditedDetail,
    paymentCompleted,
    setPaymentMethod,
    setReceivedValue,
    addProduct,
    changeQuantity,
    removeProduct,
    registerPayment,
    reset,
  };
}
