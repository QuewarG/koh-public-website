import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, FileText, PackageCheck, Plus, Search, Trash2 } from 'lucide-react';
import { MOCK_PURCHASE_PRODUCTS, MOCK_SUPPLIERS, PURCHASE_CATEGORIES } from '../data/mockPurchaseData';
import { usePurchaseDemo } from '../hooks/usePurchaseDemo';
import { formatPurchaseCOP } from '../utils/purchaseCalculator';
import '../styles/purchases-demo.css';
import ProductTour from '../../../shared/components/ProductTour';
import type { ProductTourStep } from '../../../shared/components/ProductTour';

interface PurchaseDemoPageProps {
  onReturn: () => void;
}

function displayDate(value: string) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`));
}

export default function PurchaseDemoPage({ onReturn }: PurchaseDemoPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [showValidation, setShowValidation] = useState(false);
  const purchase = usePurchaseDemo();

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  const visibleProducts = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('es');
    return MOCK_PURCHASE_PRODUCTS.filter((product) => {
      const matchesCategory = category === 'Todas' || product.category === category;
      const matchesSearch = !search
        || product.name.toLocaleLowerCase('es').includes(search)
        || product.code.toLocaleLowerCase('es').includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [category, query]);

  const tourSteps = useMemo<ProductTourStep[]>(() => [
    { id: 'invoice', title: 'Completa la factura', description: 'Ingresa el codigo de factura y revisa la fecha.', target: '[data-tour="purchase-invoice-code"]', action: 'Completa un codigo y una fecha validos.', completed: purchase.validInvoice },
    { id: 'supplier', title: 'Selecciona proveedor', description: 'Elige un proveedor ficticio para esta compra.', target: '[data-tour="purchase-supplier"]', action: 'Selecciona un proveedor de ejemplo.', completed: Boolean(purchase.supplierId) },
    { id: 'products', title: 'Agrega productos', description: 'Busca un articulo y agregalo al detalle de la factura.', target: '[data-tour="purchase-add-product"]', action: 'Agrega al menos un producto.', completed: purchase.hasAddedProduct },
    { id: 'detail', title: 'Revisa el detalle', description: 'Modifica una cantidad o costo unitario para ver los totales.', target: '[data-tour="purchase-detail-edit"]', action: 'Edita una cantidad o un costo del detalle.', completed: purchase.hasEditedDetail },
    { id: 'confirm', title: 'Confirma la compra', description: 'Confirma la factura valida para mostrar el resumen demostrativo.', target: '[data-tour="purchase-confirm"]', action: 'Confirma la compra demostrativa.', completed: purchase.status !== null },
    { id: 'finalize', title: 'Finaliza la recepcion', description: 'Cambia el estado local a Finalizada; esto no modifica inventario ni caja.', target: '[data-tour="purchase-finalize"]', action: 'Finaliza la recepcion ficticia.', completed: purchase.status === 'Finalizada' },
  ], [purchase.hasAddedProduct, purchase.hasEditedDetail, purchase.status, purchase.supplierId, purchase.validInvoice]);
  const productCount = purchase.lines.reduce((sum, line) => sum + (Number.isFinite(line.quantity) ? line.quantity : 0), 0);

  const handleConfirm = () => {
    setShowValidation(true);
    if (purchase.confirmPurchase()) setShowValidation(false);
  };

  const handleReset = () => {
    purchase.reset();
    setQuery('');
    setCategory('Todas');
    setShowValidation(false);
  };

  return (
    <div className="purchase-demo" role="region" aria-label="Demostración interactiva del módulo de Compras">
      <header className="purchase-demo-header">
        <button className="purchase-back" type="button" onClick={onReturn}>
          <ArrowLeft size={18} aria-hidden="true" /> Volver al mundo
        </button>
        <div className="purchase-brand">
          <span className="purchase-brand-mark">S</span>
          <span><small>SIMON SUITE · DEMO</small><strong>Registro de compra</strong></span>
        </div>
        <span className="purchase-demo-state">{purchase.status ?? 'Borrador'}</span>
      </header>

      <div className="purchase-demo-notice" role="note">
        <PackageCheck size={16} aria-hidden="true" />
        <span>Demostración ficticia: no se registran documentos ni se modifica el inventario o la caja real.</span>
      </div>

      {purchase.status ? (
        <section className="purchase-confirmation" aria-live="polite">
          <div className={`purchase-confirmation-banner${purchase.status === 'Finalizada' ? ' is-finalized' : ''}`}>
            <span className="purchase-confirmation-icon"><Check size={22} aria-hidden="true" /></span>
            <div><span>COMPRA DEMOSTRATIVA · {purchase.status.toUpperCase()}</span><h1>{purchase.status === 'Finalizada' ? 'Recepción finalizada' : 'Compra registrada'}</h1><p>Este estado existe solo en esta demostración. No se modificó el ERP, el inventario ni la caja.</p></div>
          </div>

          <article className="purchase-summary-card">
            <div className="purchase-summary-heading"><div><span className="purchase-eyebrow">RESUMEN DE COMPRA</span><h2>Factura {purchase.confirmedPurchase?.invoiceCode}</h2></div><span className={`purchase-status-pill${purchase.status === 'Finalizada' ? ' is-finalized' : ''}`}>{purchase.status}</span></div>
            <div className="purchase-summary-meta"><div><span>Fecha</span><strong>{displayDate(purchase.confirmedPurchase?.invoiceDate ?? '')}</strong></div><div><span>Proveedor</span><strong>{purchase.confirmedPurchase?.supplier.name ?? '—'}</strong></div><div><span>Referencia</span><strong>COMPRA-DEMO-001</strong></div></div>
            <div className="purchase-summary-lines">
              {purchase.confirmedPurchase?.lines.map((line) => <div className="purchase-summary-line" key={line.product.id}><span>{line.quantity} × {line.product.name}<small>{formatPurchaseCOP(line.unitCost)} por {line.product.measure.toLowerCase()}</small></span><strong>{formatPurchaseCOP(line.total)}</strong></div>)}
            </div>
            <div className="purchase-summary-breakdown"><div><span>Subtotal</span><strong>{formatPurchaseCOP(purchase.confirmedPurchase?.totals.subtotal ?? 0)}</strong></div><div><span>Impuestos</span><strong>{formatPurchaseCOP(purchase.confirmedPurchase?.totals.taxTotal ?? 0)}</strong></div></div>
            <div className="purchase-summary-total"><span>Total de la factura</span><strong>{formatPurchaseCOP(purchase.confirmedPurchase?.totals.total ?? 0)}</strong></div>
            <div className="purchase-demo-disclaimer"><FileText size={16} aria-hidden="true" /><span>Resumen ficticio para conocer el flujo de Compras. No representa un comprobante fiscal.</span></div>
            <div className="purchase-confirmation-actions">
              {purchase.status === 'Registrada' ? <button type="button" className="purchase-primary-button" data-tour="purchase-finalize" onClick={purchase.finalizePurchase}>Finalizar recepción</button> : <button type="button" className="purchase-primary-button" onClick={handleReset}>Iniciar otra demostración</button>}
              <button type="button" className="purchase-secondary-button" onClick={onReturn}>Regresar al mundo 3D</button>
            </div>
          </article>
        </section>
      ) : (
        <div className="purchase-demo-layout">
          <section className="purchase-workspace">
            <div className="purchase-page-heading"><div><span className="purchase-eyebrow">NUEVA OPERACIÓN · COMPRAS</span><h1>Datos de la factura</h1></div><span className="purchase-item-count"><PackageCheck size={15} aria-hidden="true" /> {productCount} unidades</span></div>

            <section className="purchase-invoice-card" aria-label="Datos de la factura" data-tour="purchase-invoice">
              <label className={`purchase-field${showValidation && !purchase.invoiceCode.trim() ? ' has-error' : ''}`}><span>Código o número de factura <b>*</b></span><input data-tour="purchase-invoice-code" type="text" value={purchase.invoiceCode} onChange={(event) => purchase.setInvoiceCode(event.target.value)} placeholder="Ej. FAC-2026-0184" maxLength={32} aria-invalid={showValidation && !purchase.invoiceCode.trim()} />{showValidation && !purchase.invoiceCode.trim() && <small>Ingresa el código de la factura.</small>}</label>
              <label className={`purchase-field${showValidation && !purchase.invoiceDate ? ' has-error' : ''}`}><span>Fecha de factura <b>*</b></span><input type="date" value={purchase.invoiceDate} onChange={(event) => purchase.setInvoiceDate(event.target.value)} aria-invalid={showValidation && !purchase.invoiceDate} />{showValidation && !purchase.invoiceDate && <small>Selecciona una fecha válida.</small>}</label>
              <label className={`purchase-field purchase-field--supplier${showValidation && !purchase.supplierId ? ' has-error' : ''}`}><span>Proveedor ficticio <b>*</b></span><select data-tour="purchase-supplier" value={purchase.supplierId} onChange={(event) => purchase.setSupplierId(event.target.value)} aria-invalid={showValidation && !purchase.supplierId}><option value="">Selecciona un proveedor</option>{MOCK_SUPPLIERS.map((item) => <option value={item.id} key={item.id}>{item.name} · {item.label}</option>)}</select>{showValidation && !purchase.supplierId && <small>Selecciona un proveedor de ejemplo.</small>}</label>
            </section>

            <div className="purchase-product-section-heading"><div><span className="purchase-eyebrow">CATÁLOGO FICTICIO</span><h2>Productos</h2></div><span>{visibleProducts.length} resultados</span></div>
            <div className="purchase-catalog-tools">
              <label className="purchase-search"><Search size={17} aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre o código" aria-label="Buscar producto por nombre o código" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">×</button>}</label>
              <label className="purchase-category"><span>Categoría</span><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filtrar por categoría">{PURCHASE_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            </div>
            <div className="purchase-product-grid" data-tour="purchase-products">
              {visibleProducts.map((product, index) => {
                const line = purchase.lines.find((item) => item.productId === product.id);
                return <article className="purchase-product-card" key={product.id}>
                  <div className={`purchase-product-art purchase-product-art--${index % 4}`}><span>{product.name.slice(0, 1)}</span></div>
                  <div className="purchase-product-meta"><span>{product.category}</span><small>{product.code}</small></div>
                  <h3>{product.name}</h3><p>{product.measure} · {product.taxes.length ? product.taxes.map((tax) => `${tax.name} ${tax.rate}%`).join(', ') : 'Sin impuesto demo'}</p>
                  <div className="purchase-reference-cost"><span>Costo referencia</span><strong>{formatPurchaseCOP(product.referenceCost)}</strong></div>
                  <button type="button" className={`purchase-add-button${line ? ' is-added' : ''}`} data-tour="purchase-add-product" onClick={() => purchase.addProduct(product.id)}><Plus size={15} aria-hidden="true" /> {line ? `Agregar otra unidad · ${line.quantity}` : 'Agregar producto'}</button>
                </article>;
              })}
              {visibleProducts.length === 0 && <p className="purchase-empty-results">No encontramos productos con esos filtros.</p>}
            </div>
          </section>

          <aside className="purchase-detail-panel" aria-label="Detalle de la compra" data-tour="purchase-detail">
            <div className="purchase-detail-heading"><div><span className="purchase-eyebrow">FACTURA DE COMPRA</span><h2>Detalle</h2></div><span>{purchase.lines.length} líneas</span></div>
            <div className="purchase-detail-lines">
              {purchase.totals.lines.length ? purchase.totals.lines.map((line) => {
                const sourceLine = purchase.lines.find(({ productId }) => productId === line.product.id);
                const quantityInvalid = !sourceLine || sourceLine.quantity <= 0;
                const costInvalid = !sourceLine || sourceLine.unitCost <= 0;
                return <article className="purchase-detail-line" key={line.product.id}>
                  <div className="purchase-line-title"><strong>{line.product.name}</strong><span>{line.product.code} · {line.product.measure}</span></div>
                  <div className="purchase-line-inputs">
                    <label><span>Cantidad</span><input data-tour="purchase-detail-edit" type="number" min="1" step="1" value={sourceLine?.quantity ?? 0} onChange={(event) => purchase.updateLine(line.product.id, { quantity: Number(event.target.value) })} aria-label={`Cantidad de ${line.product.name}`} aria-invalid={quantityInvalid} /></label>
                    <label><span>Costo unitario</span><input type="number" min="0" step="1" value={sourceLine?.unitCost ?? 0} onChange={(event) => purchase.updateLine(line.product.id, { unitCost: Number(event.target.value) })} aria-label={`Costo unitario de ${line.product.name}`} aria-invalid={costInvalid} /></label>
                    <button type="button" className="purchase-remove-button" onClick={() => purchase.removeProduct(line.product.id)} aria-label={`Eliminar ${line.product.name}`}><Trash2 size={15} /></button>
                  </div>
                  {(showValidation && quantityInvalid) && <small className="purchase-line-error">La cantidad debe ser mayor que cero.</small>}
                  {(showValidation && costInvalid) && <small className="purchase-line-error">El costo unitario debe ser mayor que cero.</small>}
                  <div className="purchase-line-total"><span>Subtotal de línea</span><strong>{formatPurchaseCOP(line.subtotal)}</strong></div>
                  {line.taxes.map((tax) => <div className="purchase-line-tax" key={tax.code}><span>{tax.name} ({tax.rate}%)</span><strong>{formatPurchaseCOP(tax.amount)}</strong></div>)}
                </article>;
              }) : <div className="purchase-empty-detail"><PackageCheck size={24} /><strong>Sin productos todavía</strong><span>Agrega artículos del catálogo para construir la factura.</span></div>}
            </div>

            {showValidation && (!purchase.validLines || !purchase.invoiceCode.trim() || !purchase.invoiceDate || !purchase.supplierId) && <div className="purchase-validation-summary" role="alert">Completa los datos requeridos y agrega productos con cantidad y costo mayores que cero.</div>}
            <div className="purchase-totals">
              <div><span>Subtotal</span><strong>{formatPurchaseCOP(purchase.totals.subtotal)}</strong></div>
              <div><span>Impuestos</span><strong>{formatPurchaseCOP(purchase.totals.taxTotal)}</strong></div>
              <div className="purchase-grand-total"><span>Total factura</span><strong>{formatPurchaseCOP(purchase.totals.total)}</strong></div>
              <small>Impuestos calculados por línea y redondeados al peso colombiano.</small>
            </div>
            <button type="button" className="purchase-primary-button" data-tour="purchase-confirm" onClick={handleConfirm}>
              Confirmar compra demostrativa
            </button>
            <button type="button" className="purchase-text-button" onClick={onReturn}>Salir y volver al mundo 3D</button>
          </aside>
        </div>
      )}
      <ProductTour label="Compras" steps={tourSteps} />
    </div>
  );
}
