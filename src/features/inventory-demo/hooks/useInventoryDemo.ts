import { useMemo, useState } from 'react';
import { MOCK_INVENTORY } from '../data/mockInventory';
import { calculateCountResults, calculatePhysicalCountSummary, calculateStockSummary } from '../utils/inventoryCalculations';
import type { PhysicalCountEntry } from '../types';

function makeEmptyCount(): PhysicalCountEntry[] {
  return MOCK_INVENTORY.map(({ id }) => ({ productId: id, physicalQuantity: null }));
}

export function useInventoryDemo() {
  const [countEntries, setCountEntries] = useState<PhysicalCountEntry[]>(makeEmptyCount);
  const [countStarted, setCountStarted] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const stockSummary = useMemo(() => calculateStockSummary(MOCK_INVENTORY), []);
  const countLines = useMemo(() => calculateCountResults(countEntries, MOCK_INVENTORY), [countEntries]);
  const countSummary = useMemo(() => calculatePhysicalCountSummary(countLines), [countLines]);
  const hasCountedProduct = countSummary.counted > 0;
  const canConfirm = countStarted && countSummary.total > 0 && countSummary.pending === 0 && !confirmed;

  const startCount = () => {
    setCountStarted(true);
    setConfirmed(false);
  };

  const setPhysicalQuantity = (productId: string, quantity: number | null) => {
    if (quantity !== null && (!Number.isFinite(quantity) || quantity < 0)) return;
    setCountEntries((current) => current.map((entry) => entry.productId === productId
      ? { ...entry, physicalQuantity: quantity }
      : entry));
    setConfirmed(false);
  };

  const confirmCount = () => {
    if (!canConfirm) return false;
    setConfirmed(true);
    return true;
  };

  const resetCount = () => {
    setCountEntries(makeEmptyCount());
    setCountStarted(false);
    setConfirmed(false);
  };

  return {
    products: MOCK_INVENTORY,
    stockSummary,
    countLines,
    countSummary,
    countStarted,
    hasCountedProduct,
    confirmed,
    canConfirm,
    startCount,
    setPhysicalQuantity,
    confirmCount,
    resetCount,
  };
}
