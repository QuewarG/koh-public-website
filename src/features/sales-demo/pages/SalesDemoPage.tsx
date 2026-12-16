import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, Search, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { DEMO_CUSTOMER, MOCK_PRODUCTS, PAYMENT_METHODS, TAX_LABEL } from '../data/mockSalesData';
import { useSalesDemo } from '../hooks/useSalesDemo';
import { formatCOP } from '../utils/salesCalculator';
import type { SalesCategory } from '../types';
import ProductTour from '../../../shared/components/ProductTour';
import type { ProductTourStep } from '../../../shared/components/ProductTour';
import '../styles/sales-demo.css';

interface SalesDemoPageProps {
  onReturn: () => void;
}

const CATEGORIES: Array<'Todas' | SalesCategory> = ['Todas', 'Bebidas', 'Abarrotes', 'Aseo'];

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(date);
}

export default function SalesDemoPage({ onReturn }: SalesDemoPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Todas' | SalesCategory>('Todas');
  const [paymentError, setPaymentError] = useState('');
  const sale = useSalesDemo();

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  const visibleProducts = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('es');
    return MOCK_PRODUCTS.filter((product) => {
      const matchesCategory = category === 'Todas' || product.category === category;
      const matchesSearch = !search
        || product.name.toLocaleLowerCase('es').includes(search)
        || product.code.toLocaleLowerCase('es').includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [category, query]);

  const tourSteps = useMemo<ProductTourStep[]>(() => [
    { id: 'catalog', title: 'Agrega un producto', description: 'Elige un producto del catalogo para iniciar el detalle de la venta.', target: '[data-tour="sales-product-add"]', action: 'Agrega al menos un articulo del catalogo para continuar.', completed: sale.hasAddedProduct },
    { id: 'detail', title: 'Ajusta el detalle', description: 'Cambia una cantidad o retira un producto para revisar como se actualizan los valores.', target: '[data-tour="sales-detail-edit"]', action: 'Modifica una cantidad o elimina una linea.', completed: sale.hasEditedDetail },
    { id: 'payment', title: sale.paymentCompleted ? 'Venta demostrativa completada' : 'Completa el pago', description: sale.paymentCompleted ? 'Revisa el comprobante ficticio; no se registra en SIMON.' : 'Registra un pago para completar esta venta demostrativa.', target: '[data-tour="sales-payment"]', action: 'Completa el pago de la venta demostrativa.', completed: sale.paymentCompleted },
  ], [sale.hasAddedProduct, sale.hasEditedDetail, sale.paymentCompleted]);

  const cartQuantity = sale.cart.reduce((sum, line) => sum + line.quantity, 0);

  const handleRegisterPayment = () => {
    if (!sale.cart.length) {
      setPaymentError('Agrega al menos un producto antes de registrar un pago.');
      return;
    }
    if (Number(sale.receivedValue) <= 0) {
      setPaymentError('Ingresa un valor recibido mayor que cero.');
      return;
    }
    setPaymentError('');
    sale.registerPayment();
  };

  const handleReset = () => {
    sale.reset();
    setQuery('');
    setCategory('Todas');
    setPaymentError('');
  };

  return (
    <div className="sales-demo" role="region" aria-label="Demostración interactiva del módulo de Ventas">
      <header className="sales-demo-header">
        <button className="sales-back" type="button" onClick={onReturn}>
          <ArrowLeft size={18} aria-hidden="true" />
          Volver al mundo
        </button>
        <div className="sales-demo-brand">
          <span className="sales-brand-mark">S</span>
          <span><small>SIMON SUITE · DEMO</small><strong>Nueva venta</strong></span>
        </div>
        <div className="sales-demo-date"><span>Fecha de operación</span><strong>{formatDate(new Date())}</strong></div>
      </header>

      <div className="sales-demo-notice" role="note">
        <Sparkles size={15} aria-hidden="true" />
        <span>Entorno demostrativo: los datos y pagos son ficticios y no se registran en el ERP.</span>
      </div>

      <div className="sales-demo-customer">
        <span>Cliente</span>
        <strong>{DEMO_CUSTOMER}</strong>
        <i>Cliente de ejemplo</i>
      </div>

      <div className="sales-demo-layout">
        <section className="sales-catalog" aria-labelledby="sales-catalog-title" data-tour="sales-catalog">
          <div className="sales-section-heading">
            <div>
              <span className="sales-eyebrow">CATÁLOGO DEMOSTRATIVO</span>
              <h1 id="sales-catalog-title">Productos</h1>
            </div>
            <span className="sales-count"><ShoppingBag size={15} aria-hidden="true" /> {cartQuantity} en la venta</span>
          </div>

          <div className="sales-catalog-tools">
            <label className="sales-search">
              <Search size={17} aria-hidden="true" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar producto o código" aria-label="Buscar producto o código" />
              {query && <button type="button" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">×</button>}
            </label>
            <label className="sales-category-filter">
              <span>Categoría</span>
              <select value={category} onChange={(event) => setCategory(event.target.value as 'Todas' | SalesCategory)} aria-label="Filtrar por categoría">
                {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <div className="sales-product-grid">
            {visibleProducts.map((product, index) => {
              const added = sale.cart.some((line) => line.productId === product.id);
              return (
                <article className="sales-product-card" key={product.id}>
                  <div className={`sales-product-art sales-product-art--${index % 4}`}><span>{product.name.slice(0, 1)}</span></div>
                  <div className="sales-product-meta"><span>{product.category}</span><small>{product.code}</small></div>
                  <h2>{product.name}</h2>
                  <p>{product.description}</p>
                  <div className="sales-product-price-row">
                    <strong>{formatCOP(product.price)}</strong>
                    {product.discountRate > 0 && <span>-{product.discountRate * 100}% demo</span>}
                  </div>
                  <button type="button" className={added ? 'sales-add-button is-added' : 'sales-add-button'} data-tour="sales-product-add" onClick={() => sale.addProduct(product.id)}>
                    {added ? <><Check size={16} aria-hidden="true" /> Agregar otra unidad</> : <><Plus size={16} aria-hidden="true" /> Agregar</>}
                  </button>
                </article>
              );
            })}
            {visibleProducts.length === 0 && <div className="sales-empty-results">No encontramos productos con esos filtros.</div>}
          </div>
        </section>

        <aside className="sales-detail-panel" aria-label="Detalle de la venta" data-tour="sales-detail">
          <div className="sales-detail-heading">
            <div><span className="sales-eyebrow">OPERACIÓN DE VENTA</span><h2>Detalle</h2></div>
            <span className="sales-line-count">{sale.totals.lines.length} líneas</span>
          </div>

          <div className="sales-lines">
            {sale.totals.lines.length ? sale.totals.lines.map((line) => (
              <article className="sales-line" key={line.product.id}>
                <div className="sales-line-title"><strong>{line.product.name}</strong><span>{formatCOP(line.product.price)} c/u</span></div>
                <div className="sales-line-controls">
                  <div className="sales-quantity-control" data-tour="sales-detail-edit" aria-label={`Cantidad de ${line.product.name}`}>
                    <button type="button" onClick={() => sale.changeQuantity(line.product.id, line.quantity - 1)} disabled={line.quantity <= 1} aria-label={`Disminuir ${line.product.name}`}><Minus size={13} /></button>
                    <span>{line.quantity}</span>
                    <button type="button" onClick={() => sale.changeQuantity(line.product.id, line.quantity + 1)} aria-label={`Aumentar ${line.product.name}`}><Plus size={13} /></button>
                  </div>
                  <strong>{formatCOP(line.total)}</strong>
                  <button type="button" className="sales-remove-line" onClick={() => sale.removeProduct(line.product.id)} aria-label={`Eliminar ${line.product.name}`}><Trash2 size={15} /></button>
                </div>
                {line.discount > 0 && <small className="sales-line-discount">Descuento demo aplicado: -{formatCOP(line.discount)}</small>}
              </article>
            )) : (
              <div className="sales-empty-cart"><ShoppingBag size={24} aria-hidden="true" /><strong>La venta está vacía</strong><span>Agrega productos del catálogo para comenzar.</span></div>
            )}
          </div>

          <div className="sales-totals">
            <div><span>Subtotal</span><strong>{formatCOP(sale.totals.subtotal)}</strong></div>
            <div><span>Descuentos</span><strong className="sales-discount-value">−{formatCOP(sale.totals.discount)}</strong></div>
            <div><span>{TAX_LABEL}</span><strong>{formatCOP(sale.totals.tax)}</strong></div>
            <div className="sales-grand-total"><span>Total</span><strong>{formatCOP(sale.totals.total)}</strong></div>
          </div>

          {sale.payments.length > 0 && (
            <div className="sales-payment-history">
              {sale.payments.map((payment, index) => <div key={`${payment.method}-${index}`}><span>Pago {payment.method}</span><strong>{formatCOP(payment.applied)}</strong></div>)}
              {sale.balance > 0 && <div className="sales-balance"><span>Saldo pendiente</span><strong>{formatCOP(sale.balance)}</strong></div>}
              {sale.payments.some((payment) => payment.change > 0) && <div className="sales-change"><span>Cambio</span><strong>{formatCOP(sale.payments.reduce((sum, payment) => sum + payment.change, 0))}</strong></div>}
            </div>
          )}

          {sale.paymentCompleted ? (
            <section className="sales-receipt" aria-live="polite" data-tour="sales-payment">
              <div className="sales-receipt-success"><Check size={18} aria-hidden="true" /><span>Venta demo completada</span></div>
              <div className="sales-receipt-paper">
                <div className="sales-receipt-title"><strong>SIMON <small>SUITE</small></strong><span>COMPROBANTE DEMOSTRATIVO</span></div>
                <div className="sales-receipt-info"><span>Referencia</span><strong>DEMO-0001</strong><span>Cliente</span><strong>{DEMO_CUSTOMER}</strong><span>Fecha</span><strong>{formatDate(new Date())}</strong></div>
                <div className="sales-receipt-items">{sale.totals.lines.map((line) => <div key={line.product.id}><span>{line.quantity} × {line.product.name}</span><strong>{formatCOP(line.total)}</strong></div>)}</div>
                <div className="sales-receipt-total"><span>Total pagado</span><strong>{formatCOP(sale.totals.total)}</strong></div>
                <p>Esta operación es ficticia. No se registró en el ERP SIMON ni se procesó ningún pago.</p>
              </div>
              <button type="button" className="sales-primary-button" onClick={handleReset}>Iniciar otra demostración</button>
            </section>
          ) : (
            <section className="sales-payment" aria-label="Pago demostrativo" data-tour="sales-payment">
              <div className="sales-payment-heading"><span className="sales-eyebrow">PAGO SIMULADO</span><span>Saldo {formatCOP(sale.balance)}</span></div>
              <label className="sales-field"><span>Método de pago</span>
                <select value={sale.paymentMethod} onChange={(event) => sale.setPaymentMethod(event.target.value as typeof sale.paymentMethod)} disabled={!sale.cart.length}>
                  {PAYMENT_METHODS.map((method) => <option key={method} value={method}>{method}</option>)}
                </select>
              </label>
              <label className="sales-field"><span>Valor recibido</span>
                <input type="number" min="1" step="1" inputMode="numeric" placeholder="Ingresa un valor" value={sale.receivedValue} onChange={(event) => sale.setReceivedValue(event.target.value)} disabled={!sale.cart.length} />
              </label>
              {paymentError && <p className="sales-payment-error" role="alert">{paymentError}</p>}
              <button type="button" className="sales-primary-button" onClick={handleRegisterPayment} disabled={!sale.cart.length || sale.balance <= 0}>
                Registrar pago demostrativo
              </button>
              <small>El pago solo se simula en esta pantalla.</small>
            </section>
          )}

          <button type="button" className="sales-exit-link" onClick={onReturn}>Salir de la demo y volver al mundo</button>
        </aside>
      </div>
      <ProductTour label="Ventas" steps={tourSteps} />
    </div>
  );
}
