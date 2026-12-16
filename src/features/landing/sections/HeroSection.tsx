import { ArrowRight, Sparkles } from 'lucide-react';
import { lazy, Suspense } from 'react';

const HeroScene3D = lazy(() => import('../components/HeroScene3D'));

interface HeroSectionProps {
  onStartExperience: () => void;
  onWorldReady: () => void;
  onWorldError: (error: Error) => void;
}

export default function HeroSection({ onStartExperience, onWorldReady, onWorldError }: HeroSectionProps) {
  return (
    <section className="hero-section" id="inicio">
      <div className="hero-shape hero-shape--one" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={14} /> Tecnología empresarial</span>
          <p className="hero-brand">KOH</p>
          <p className="hero-slogan">Kill out hurry</p>
          <span className="accent-line" />
          <h1>Tecnología para impulsar tu empresa</h1>
          <p className="hero-description">Desarrollamos soluciones digitales que ayudan a las empresas a ser más eficientes, organizadas y competitivas en el mercado.</p>
          <div className="hero-actions">
            <a className="button button-primary hero-cta" href="#simon-suite">Conocer SIMON Suite <ArrowRight size={19} /></a>
          </div>
        </div>
        <div className="hero-3d-placeholder" role="region" aria-label="Vista previa del mundo SIMON Suite">
          <Suspense fallback={null}>
            <HeroScene3D
              onStartExperience={onStartExperience}
              onWorldReady={onWorldReady}
              onWorldError={onWorldError}
            />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
