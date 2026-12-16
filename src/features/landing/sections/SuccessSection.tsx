import { Image as ImageIcon } from 'lucide-react';

const placeholders = [1, 2, 3];

export default function SuccessSection() {
  return (
    <section className="success-section section-space" aria-labelledby="success-title">
      <div className="container">
        <div className="section-heading">
          <span className="section-kicker">Confianza y crecimiento</span>
          <h2 id="success-title">Casos de éxito</h2>
          <p>Próximamente compartiremos experiencias de empresas que ya confían en nuestras soluciones.</p>
        </div>
        <div className="success-grid">
          {placeholders.map((item) => (
            <div className="success-placeholder" key={item} aria-label="Espacio reservado para un caso de éxito">
              <ImageIcon size={35} strokeWidth={1.5} />
              <span>Contenido por definir</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
