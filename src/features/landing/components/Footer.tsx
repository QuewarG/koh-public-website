import { ArrowUpRight, Mail } from 'lucide-react';
import { siteConfig } from '../../../core/config/site';
import BrandPlaceholder from './BrandPlaceholder';

export default function Footer() {
  return (
    <footer className="site-footer" id="contacto">
      <div className="container">
        <div className="footer-main">
          <a href="#inicio" className="footer-brand" aria-label="KOH, volver al inicio"><BrandPlaceholder brand="KOH" inverse /></a>
          <div className="footer-column"><h3>Navegación</h3><a href="#inicio">Inicio</a><a href="#simon-suite">Productos</a></div>
          <div className="footer-column"><h3>Producto</h3><a href="#simon-suite">SIMON Suite</a></div>
          <div className="footer-column footer-contact"><h3>Contacto</h3>{siteConfig.contactUrl ? <a href={siteConfig.contactUrl} target="_blank" rel="noopener noreferrer">Contáctenos <ArrowUpRight size={15} /></a> : <span><Mail size={16} /> Canal de contacto pendiente de configurar</span>}</div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} KOH. Todos los derechos reservados.</span><span>Kill out hurry</span></div>
      </div>
    </footer>
  );
}
