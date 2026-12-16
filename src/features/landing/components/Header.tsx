import { useState } from 'react';
import { ChevronDown, Layers3, Menu, X, LogIn } from 'lucide-react';
import { siteConfig } from '../../../core/config/site';
import BrandPlaceholder from './BrandPlaceholder';

export default function Header() {
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenus = () => {
    setProductsOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="header-brand" href="#inicio" onClick={closeMenus} aria-label="KOH, inicio">
          <BrandPlaceholder brand="KOH" compact symbolOnly />
        </a>

        <button className="mobile-menu-toggle" type="button" aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <nav className={`main-nav ${mobileOpen ? 'main-nav--open' : ''}`} aria-label="Navegación principal">
          <div className="products-menu">
            <button className="nav-link products-trigger" type="button" aria-expanded={productsOpen} onClick={() => setProductsOpen(!productsOpen)}>
              Productos <ChevronDown size={16} className={productsOpen ? 'chevron-open' : ''} />
            </button>
            {productsOpen && (
              <div className="products-dropdown">
                <a href="#simon-suite" onClick={closeMenus}>
                  <span className="dropdown-icon"><Layers3 size={19} /></span>
                  <span><strong>SIMON Suite</strong><small>Gestión empresarial</small></span>
                </a>
              </div>
            )}
          </div>
          <a
            className="nav-link contact-link"
            href={siteConfig.contactUrl || '#contacto'}
            target={siteConfig.contactUrl ? '_blank' : undefined}
            rel={siteConfig.contactUrl ? 'noopener noreferrer' : undefined}
            onClick={closeMenus}
          >Contáctenos</a>
          <a className="button button-primary header-login" href={siteConfig.loginUrl} onClick={closeMenus}>
            <LogIn size={17} /> Iniciar sesión
          </a>
        </nav>
      </div>
    </header>
  );
}
