import { useEffect, useRef, useState } from 'react';
import { CircleHelp, Info, Lightbulb, Music2, X } from 'lucide-react';
import AmbientAudioControl from './AmbientAudioControl';
import ControlsHelp from './ControlsHelp';

type MenuSection = 'help' | 'audio' | 'info';

interface ExperienceMenuProps {
  welcomeSignal: number;
}

export default function ExperienceMenu({ welcomeSignal }: ExperienceMenuProps) {
  const [section, setSection] = useState<MenuSection | null>(null);
  const lastWelcomeSignal = useRef(welcomeSignal);

  useEffect(() => {
    if (welcomeSignal === lastWelcomeSignal.current) return;
    lastWelcomeSignal.current = welcomeSignal;
    setSection('help');
  }, [welcomeSignal]);

  const toggleSection = (next: MenuSection) => setSection((current) => current === next ? null : next);

  return (
    <div className="experience-menu">
      <button
        className={`experience-menu-orb${section ? ' is-open' : ''}`}
        type="button"
        aria-label={section ? 'Cerrar menú de experiencia' : 'Abrir ayuda, música e información'}
        aria-expanded={Boolean(section)}
        onClick={() => setSection((current) => current ? null : 'help')}
      >
        <Lightbulb size={21} aria-hidden="true" />
      </button>
      <section className="experience-menu-panel" aria-label="Menú de experiencia" hidden={!section}>
          <header className="experience-menu-heading">
            <strong>{section === 'help' ? 'Ayuda para explorar' : section === 'audio' ? 'Sonido ambiental' : 'Acerca del mundo SIMON'}</strong>
            <button type="button" aria-label="Cerrar menú" onClick={() => setSection(null)}><X size={16} /></button>
          </header>
          <nav className="experience-menu-tabs" aria-label="Secciones del menú">
            <button className={section === 'help' ? 'is-active' : ''} type="button" onClick={() => toggleSection('help')}><CircleHelp size={15} />Ayuda</button>
            <button className={section === 'audio' ? 'is-active' : ''} type="button" onClick={() => toggleSection('audio')}><Music2 size={15} />Música</button>
            <button className={section === 'info' ? 'is-active' : ''} type="button" onClick={() => toggleSection('info')}><Info size={15} />Información</button>
          </nav>
          {section === 'help' && <ControlsHelp visible />}
          {section === 'audio' && <p className="experience-menu-info">Activa o silencia la música ambiental y ajusta el volumen.</p>}
          {section === 'info' && <p className="experience-menu-info">Recorre el mundo SIMON y acércate a Ventas, Compras o Inventario para conocer sus demostraciones.</p>}
          <AmbientAudioControl visible={section === 'audio'} />
      </section>
    </div>
  );
}
