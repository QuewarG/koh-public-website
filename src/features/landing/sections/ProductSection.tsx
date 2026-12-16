import { Boxes, ShoppingBag, ShoppingCart } from 'lucide-react';
import BrandPlaceholder from '../components/BrandPlaceholder';

const capabilities = [
  { title: 'Ventas', description: 'Gestiona el proceso de ventas de forma ágil y controlada.', icon: ShoppingCart },
  { title: 'Compras', description: 'Administra tus adquisiciones y la relación con proveedores.', icon: ShoppingBag },
  { title: 'Inventarios', description: 'Controla el stock y la disponibilidad de tus productos.', icon: Boxes },
];

export default function ProductSection() {
  return (
    <section className="product-section section-space" id="simon-suite">
      <div className="container">
        <div className="product-intro">
          <div className="product-brand-card"><BrandPlaceholder brand="SIMON Suite" /></div>
          <div className="product-intro-copy">
            <span className="section-kicker">Nuestro producto</span>
            <h2>SIMON Suite</h2>
            <p>ERP enfocada a pequeñas y medianas empresas que buscan fortalecer su marca en el mercado haciendo uso de las tecnologías, para mejorar procesos operativos como ventas, compras e inventarios.</p>
          </div>
        </div>

        <div className="capability-grid">
          {capabilities.map(({ title, description, icon: Icon }) => (
            <article className="capability-card" key={title}>
              <span className="capability-icon"><Icon size={27} strokeWidth={1.8} /></span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
