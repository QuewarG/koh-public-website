import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ClipboardCheck, Package, Search, Warehouse } from 'lucide-react';
import { DEMO_BRANCH, INVENTORY_CATEGORIES } from '../data/mockInventory';
import { useInventoryDemo } from '../hooks/useInventoryDemo';
import { formatInventoryCOP } from '../utils/inventoryCalculations';
import type { CountClassification } from '../types';
import ProductTour from '../../../shared/components/ProductTour';
import type { ProductTourStep } from '../../../shared/components/ProductTour';
import '../styles/inventory-demo.css';

interface InventoryDemoPageProps {
  onReturn: () => void;
}

const COUNT_LABELS: Record<CountClassification, string> = {
  pending: 'Pendiente',
  square: 'Cuadrado',
  surplus: 'Sobrante',
  shortage: 'Faltante',
};

function quantity(value: number) {
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(value);
}

export default function InventoryDemoPage({ onReturn }: InventoryDemoPageProps) {
  const [view, setView] = useState<'stock' | 'count'>('stock');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [hasExplored, setHasExplored] = useState(false);
  const [hasReviewedDifferences, setHasReviewedDifferences] = useState(false);
  const inventory = useInventoryDemo();

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  const visibleProducts = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('es');
    return inventory.products.filter((product) => {
      const matchesCategory = category === 'Todas' || product.category === category;
      const matchesSearch = !search
        || product.name.toLocaleLowerCase('es').includes(search)
        || product.code.toLocaleLowerCase('es').includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [category, inventory.products, query]);

  const visibleCountLines = useMemo(() => {
    const visibleIds = new Set(visibleProducts.map((product) => product.id));
    return inventory.countLines.filter((line) => visibleIds.has(line.product.id));
  }, [inventory.countLines, visibleProducts]);

  const tourSteps = useMemo<ProductTourStep[]>(() => [
    { id: 'consult', title: 'Explora las existencias', description: 'Consulta stock actual, reservado, pendiente y disponible; busca o filtra productos.', target: '[data-tour="inventory-stock-catalog"]', action: 'Busca un producto o aplica una categoria para explorar el catalogo.', completed: hasExplored },
    { id: 'start', title: 'Inicia el conteo fisico', description: 'Comienza un conteo local basado en el stock actual.', target: '[data-tour="inventory-start"]', action: 'Inicia el conteo para continuar.', completed: inventory.countStarted },
    { id: 'capture', title: 'Registra cantidades', description: 'Ingresa la cantidad fisica encontrada. Los filtros no quitan productos del conteo.', target: '[data-tour="inventory-count-table"]', action: 'Registra al menos una cantidad fisica.', completed: inventory.hasCountedProduct },
    { id: 'complete', title: 'Completa todos los productos', description: 'La diferencia compara la cantidad fisica contra el stock actual del sistema.', target: '[data-tour="inventory-count-table"]', action: 'Cuenta todos los productos que siguen pendientes.', completed: inventory.countSummary.pending === 0 },
    { id: 'review', title: 'Revisa las diferencias', description: 'Consulta los productos cuadrados, sobrantes y faltantes y la estimacion a costo actualizado.', target: '[data-tour="inventory-count-summary"]', action: 'Selecciona Revisar resumen de diferencias.', completed: hasReviewedDifferences },
    { id: 'confirm', title: 'Confirma el conteo', description: 'El resultado es ficticio y no cambia las existencias reales de SIMON.', target: '[data-tour="inventory-confirm"]', action: 'Confirma el conteo demostrativo.', completed: inventory.confirmed },
  ], [hasExplored, hasReviewedDifferences, inventory.confirmed, inventory.countStarted, inventory.countSummary.pending, inventory.hasCountedProduct]);

  const handleStartCount = () => {
    inventory.startCount();
    setHasExplored(true);
    setView('count');
  };

  const handleReset = () => {
    inventory.resetCount();
    setView('stock');
    setQuery('');
    setCategory('Todas');
    setHasExplored(false);
    setHasReviewedDifferences(false);
  };

  const handleReviewDifferences = () => {
    setHasReviewedDifferences(true);
    document.getElementById('inventory-count-summary')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleConfirmCount = () => {
    if (inventory.confirmCount()) setHasReviewedDifferences(true);
  };

  const setSearch = (value: string) => {
    setQuery(value);
    if (value.trim()) setHasExplored(true);
  };

  const setCategoryFilter = (value: string) => {
    setCategory(value);
    if (value !== 'Todas') setHasExplored(true);
  };

  return (
    <div className="inventory-demo" role="region" aria-label="Demostración interactiva del módulo de Inventario">
      <header className="inventory-demo-header">
        <button className="inventory-back" type="button" onClick={onReturn}><ArrowLeft size={18} aria-hidden="true" /> Volver al mundo</button>
        <div className="inventory-brand"><span className="inventory-brand-mark">S</span><span><small>SIMON SUITE · DEMO</small><strong>Inventario</strong></span></div>
        <span className="inventory-demo-badge">{inventory.confirmed ? 'Conteo confirmado' : 'Datos ficticios'}</span>
      </header>

      <div className="inventory-demo-notice" role="note"><Warehouse size={16} aria-hidden="true" /><span>{DEMO_BRANCH} · Esta demostración no actualiza el inventario real de SIMON.</span></div>

      <nav className="inventory-view-tabs" aria-label="Vistas de inventario">
        <button className={view === 'stock' ? 'is-active' : ''} type="button" onClick={() => setView('stock')}><Package size={15} /> Existencias</button>
        <button className={view === 'count' ? 'is-active' : ''} type="button" disabled={!inventory.countStarted} onClick={() => setView('count')}><ClipboardCheck size={15} /> Conteo físico{inventory.countStarted && <span>{inventory.countSummary.pending} pendientes</span>}</button>
      </nav>

      {view === 'stock' ? (
        <main className="inventory-view inventory-stock-view">
          <div className="inventory-view-heading"><div><span className="inventory-eyebrow">CONSULTA DE EXISTENCIAS</span><h1>Stock de productos</h1><p>Vista demostrativa de una sucursal ficticia.</p></div>{!inventory.confirmed && <button className="inventory-primary-button" data-tour="inventory-start" type="button" onClick={handleStartCount}><ClipboardCheck size={16} /> Iniciar conteo físico</button>}</div>

          <section className="inventory-stock-cards" aria-label="Resumen general de existencias" data-tour="inventory-stock-summary">
            <article><span>Stock actual</span><strong>{quantity(inventory.stockSummary.stockCurrent)}</strong><small>Unidades en el sistema</small></article>
            <article><span>Stock reservado</span><strong>{quantity(inventory.stockSummary.stockReserved)}</strong><small>Separado para operaciones</small></article>
            <article><span>Stock pendiente</span><strong>{quantity(inventory.stockSummary.stockPending)}</strong><small>Se muestra por separado</small></article>
            <article className="is-available"><span>Stock disponible</span><strong>{quantity(inventory.stockSummary.stockAvailable)}</strong><small>Actual − reservado</small></article>
          </section>
          <p className="inventory-stock-explainer"><strong>Cómo leerlo:</strong> disponible = stock actual − reservado. El pendiente informa unidades en tránsito y no se resta del disponible en esta demostración.</p>

          <section className="inventory-table-card" aria-label="Catálogo de existencias" data-tour="inventory-stock-catalog">
            <div className="inventory-table-heading"><div><span className="inventory-eyebrow">CATÁLOGO FICTICIO</span><h2>Productos</h2></div><span>{visibleProducts.length} de {inventory.products.length} productos</span></div>
            <div className="inventory-filters">
              <label className="inventory-search"><Search size={17} aria-hidden="true" /><input value={query} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre o código" aria-label="Buscar producto por nombre o código" />{query && <button type="button" onClick={() => setSearch('')} aria-label="Limpiar búsqueda">×</button>}</label>
              <label className="inventory-category-filter"><span>Categoría</span><select value={category} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filtrar por categoría">{INVENTORY_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            </div>
            <div className="inventory-table-scroll"><table className="inventory-stock-table"><thead><tr><th>Producto</th><th>Código</th><th>Categoría</th><th>Unidad</th><th>Actual</th><th>Reservado</th><th>Pendiente</th><th>Disponible</th><th>Costo promedio</th><th>Costo actualizado</th></tr></thead><tbody>
              {visibleProducts.map((product) => <tr key={product.id}><td data-label="Producto"><strong>{product.name}</strong></td><td data-label="Código">{product.code}</td><td data-label="Categoría">{product.category}</td><td data-label="Unidad">{product.unit}</td><td data-label="Actual">{quantity(product.stockCurrent)}</td><td data-label="Reservado">{quantity(product.stockReserved)}</td><td data-label="Pendiente">{quantity(product.stockPending)}</td><td data-label="Disponible"><span className="inventory-number-pill">{quantity(product.stockCurrent - product.stockReserved)}</span></td><td data-label="Costo promedio">{formatInventoryCOP(product.averageCost)}</td><td data-label="Costo actualizado">{formatInventoryCOP(product.updatedCost)}</td></tr>)}
              {visibleProducts.length === 0 && <tr><td className="inventory-empty-cell" colSpan={10}>No hay productos para los filtros seleccionados.</td></tr>}
            </tbody></table></div>
          </section>
        </main>
      ) : (
        <main className="inventory-view inventory-count-view">
          {inventory.confirmed ? <section className="inventory-confirmation" aria-live="polite">
            <div className="inventory-confirmation-banner"><span><Check size={20} aria-hidden="true" /></span><div><span>CONTEO FÍSICO · DEMOSTRACIÓN</span><h1>Resultado confirmado</h1><p>Los sobrantes representarían entradas y los faltantes representarían salidas. No se generaron movimientos reales.</p></div></div>
            <div className="inventory-confirmation-grid"><article><span>Productos contados</span><strong>{inventory.countSummary.counted}</strong></article><article><span>Cuadrados</span><strong>{inventory.countSummary.square}</strong></article><article><span>Sobrantes</span><strong>{inventory.countSummary.surplus}</strong></article><article><span>Faltantes</span><strong>{inventory.countSummary.shortage}</strong></article></div>
            <div className="inventory-estimate-note"><strong>Estimación demostrativa a costo actualizado</strong><span>Sobrantes: {formatInventoryCOP(inventory.countSummary.estimatedSurplusValue)} · Faltantes: {formatInventoryCOP(inventory.countSummary.estimatedShortageValue)}</span><small>Es una valoración ilustrativa de diferencias, no el valor total del inventario ni un valor de venta.</small></div>
            <div className="inventory-result-actions"><button type="button" className="inventory-primary-button" onClick={handleReset}>Iniciar otro conteo</button><button type="button" className="inventory-secondary-button" onClick={onReturn}>Regresar al mundo 3D</button></div>
          </section> : <>
            <div className="inventory-view-heading"><div><span className="inventory-eyebrow">CONTEO FÍSICO · {DEMO_BRANCH.toUpperCase()}</span><h1>Registrar cantidades</h1><p>El stock del sistema para el conteo se basa en el stock actual.</p></div><button className="inventory-secondary-button" type="button" onClick={() => setView('stock')}>Volver a existencias</button></div>
            <div className="inventory-count-layout">
              <section className="inventory-table-card inventory-count-table-card" aria-label="Captura del conteo físico">
                <div className="inventory-table-heading"><div><span className="inventory-eyebrow">{new Intl.DateTimeFormat('es-CO',{dateStyle:'long'}).format(new Date())}</span><h2>Conteo de productos</h2></div><span>{inventory.countSummary.pending} pendientes</span></div>
                <div className="inventory-filters">
                  <label className="inventory-search"><Search size={17} aria-hidden="true" /><input value={query} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre o código" aria-label="Buscar producto por nombre o código" />{query && <button type="button" onClick={() => setSearch('')} aria-label="Limpiar búsqueda">×</button>}</label>
                  <label className="inventory-category-filter"><span>Categoría</span><select value={category} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filtrar por categoría">{INVENTORY_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                </div>
                <div className="inventory-table-scroll"><table className="inventory-count-table"><thead><tr><th>Producto</th><th>Sistema</th><th>Físico</th><th>Diferencia</th><th>Estado</th><th>Costo ref.</th></tr></thead><tbody>
                  {visibleCountLines.map((line) => <tr key={line.product.id}><td data-label="Producto"><strong>{line.product.name}</strong><small>{line.product.code} · {line.product.unit}</small></td><td data-label="Sistema">{quantity(line.stockSystem)}</td><td data-label="Físico"><input className="inventory-physical-input" type="number" min="0" step="0.01" inputMode="decimal" value={line.physicalQuantity ?? ''} disabled={inventory.confirmed} onChange={(event) => inventory.setPhysicalQuantity(line.product.id, event.target.value === '' ? null : Number(event.target.value))} aria-label={`Cantidad física de ${line.product.name}`} placeholder="—" /></td><td data-label="Diferencia"><span className={`inventory-difference${line.difference === null ? '' : line.difference > 0 ? ' is-surplus' : line.difference < 0 ? ' is-shortage' : ' is-square'}`}>{line.difference === null ? '—' : `${line.difference > 0 ? '+' : ''}${quantity(line.difference)}`}</span></td><td data-label="Estado"><span className={`inventory-count-status is-${line.classification}`}>{COUNT_LABELS[line.classification]}</span></td><td data-label="Costo ref.">{formatInventoryCOP(line.product.updatedCost)}</td></tr>)}
                  {visibleCountLines.length === 0 && <tr><td className="inventory-empty-cell" colSpan={6}>No hay productos para los filtros seleccionados. El filtro no elimina artículos del conteo completo.</td></tr>}
                </tbody></table></div>
                <p className="inventory-count-scope">El filtro solo cambia las filas visibles. El conteo incluye siempre los {inventory.countSummary.total} productos del catálogo.</p>
              </section>

              <aside className="inventory-count-summary" id="inventory-count-summary" aria-label="Resumen actualizado del conteo" data-tour="inventory-count-summary">
                <div className="inventory-count-summary-heading"><div><span className="inventory-eyebrow">RESULTADO DEL CONTEO</span><h2>Diferencias</h2></div><span>{inventory.countSummary.counted}/{inventory.countSummary.total}</span></div>
                <div className="inventory-count-summary-grid"><article><span>Contados</span><strong>{inventory.countSummary.counted}</strong></article><article className="is-pending"><span>Pendientes</span><strong>{inventory.countSummary.pending}</strong></article><article className="is-square"><span>Cuadrados</span><strong>{inventory.countSummary.square}</strong></article><article className="is-surplus"><span>Sobrantes</span><strong>{inventory.countSummary.surplus}</strong></article><article className="is-shortage"><span>Faltantes</span><strong>{inventory.countSummary.shortage}</strong></article></div>
                <div className="inventory-estimate-note"><strong>Valoración estimada · costo actualizado</strong><span>Sobrantes: {formatInventoryCOP(inventory.countSummary.estimatedSurplusValue)}</span><span>Faltantes: {formatInventoryCOP(inventory.countSummary.estimatedShortageValue)}</span><small>Estimación demostrativa de diferencias; no es el valor total del inventario ni un precio de venta.</small></div>
                {!hasReviewedDifferences && inventory.countSummary.pending === 0 && <button type="button" className="inventory-review-button" onClick={handleReviewDifferences}>Revisar resumen de diferencias</button>}
                {inventory.countSummary.pending > 0 && <p className="inventory-pending-hint">Registra {inventory.countSummary.pending} productos más antes de confirmar.</p>}
                <button type="button" className="inventory-primary-button inventory-confirm-button" data-tour="inventory-confirm" disabled={!inventory.canConfirm} onClick={handleConfirmCount}>Confirmar conteo demostrativo</button>
                <button type="button" className="inventory-text-button" onClick={handleReset}>Reiniciar conteo</button>
              </aside>
            </div>
          </>}
        </main>
      )}
      <ProductTour label="Inventario" steps={tourSteps} />
    </div>
  );
}
