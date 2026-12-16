import { useState } from 'react';
import type { ComponentType } from 'react';
import { ArrowLeft } from 'lucide-react';
import ExperienceCanvas from '../components/ExperienceCanvas';
import ExperienceMenu from '../components/ExperienceMenu';
import StationLegend from '../components/StationLegend';
import { SIMON_STATIONS } from '../components/SimonWorld';
import type { StationId } from '../components/SimonWorld';
import SalesDemoPage from '../../sales-demo/pages/SalesDemoPage';
import PurchaseDemoPage from '../../purchases-demo/pages/PurchaseDemoPage';
import InventoryDemoPage from '../../inventory-demo/pages/InventoryDemoPage';
import '../styles/experience.css';

interface ExperiencePageProps {
  onReturn: () => void;
  onWorldReady: () => void;
  onWorldError: (error: Error) => void;
}

export default function ExperiencePage({ onReturn, onWorldReady, onWorldError }: ExperiencePageProps) {
  const [activeStationId, setActiveStationId] = useState<StationId | null>(null);
  const [selectedStationId, setSelectedStationId] = useState<StationId | null>(null);
  const [welcomeSignal, setWelcomeSignal] = useState(0);
  const activeStation = SIMON_STATIONS.find((station) => station.id === activeStationId);
  const DemoByStation: Record<StationId, ComponentType<{ onReturn: () => void }>> = {
    ventas: SalesDemoPage,
    compras: PurchaseDemoPage,
    inventario: InventoryDemoPage,
  };
  const SelectedDemo = selectedStationId ? DemoByStation[selectedStationId] : null;

  return (
    <main className="experience-page" aria-label="Experiencia tridimensional de SIMON Suite">
      <ExperienceCanvas
        activeStationId={activeStationId}
        selectedStationId={selectedStationId}
        onActiveStationChange={setActiveStationId}
        onStationSelected={setSelectedStationId}
        onWelcomeTriggered={() => setWelcomeSignal((signal) => signal + 1)}
        onWorldReady={onWorldReady}
        onWorldError={onWorldError}
      />
      <ExperienceMenu welcomeSignal={welcomeSignal} />
      {SelectedDemo ? (
        <SelectedDemo onReturn={() => setSelectedStationId(null)} />
      ) : (
        <>
          <header className="experience-toolbar">
            <button className="experience-back" type="button" onClick={onReturn}>
              <ArrowLeft size={18} aria-hidden="true" />
              Volver a KOH
            </button>
            <div className="experience-heading">
              <span>KOH · SIMON Suite</span>
              <h1>Mundo SIMON</h1>
            </div>
          </header>
          <StationLegend />
          {activeStation ? (
            <div className="station-interaction" role="status" aria-live="polite">
              <span className="station-interaction-eyebrow">Estación disponible</span>
              <strong>Presiona <kbd>E</kbd> para explorar {activeStation.name}</strong>
            </div>
          ) : null}
        </>
      )}
    </main>
  );
}
