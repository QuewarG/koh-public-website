import { Component, Suspense } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three';
import ImmersiveController from './controller/ImmersiveController';
import type { StationId, WorldPresentationMode } from './worldLayout';
import SimonWorld from './SimonWorld';
import WorldCamera from './WorldCamera';
import WorldColliders from './WorldColliders';

interface CanvasErrorBoundaryProps {
  children: ReactNode;
  className: string;
  onError?: (error: Error) => void;
}

interface CanvasErrorBoundaryState {
  error: Error | null;
}

class CanvasErrorBoundary extends Component<CanvasErrorBoundaryProps, CanvasErrorBoundaryState> {
  state: CanvasErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): CanvasErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    if (this.props.onError) this.props.onError(error);
    else console.error('No se pudo cargar la escena Web 3D de SIMON.', error);
  }

  render() {
    if (this.state.error) {
      return (
        <div className={this.props.className} role="alert" aria-live="assertive">
          <strong>No se pudo cargar el mundo SIMON.</strong>
          <span>Revisa que el archivo del escenario esté disponible y vuelve a intentarlo.</span>
        </div>
      );
    }

    return this.props.children;
  }
}

interface SimonWorldCanvasProps {
  mode: WorldPresentationMode;
  className: string;
  activeStationId?: StationId | null;
  selectedStationId?: StationId | null;
  onActiveStationChange?: (stationId: StationId | null) => void;
  onStationSelected?: (stationId: StationId) => void;
  onWelcomeTriggered?: () => void;
  onWorldReady?: () => void;
  onWorldError?: (error: Error) => void;
}

export default function SimonWorldCanvas({
  mode,
  className,
  activeStationId = null,
  selectedStationId = null,
  onActiveStationChange,
  onStationSelected,
  onWelcomeTriggered = () => undefined,
  onWorldReady,
  onWorldError,
}: SimonWorldCanvasProps) {
  return (
    <CanvasErrorBoundary className={className} onError={onWorldError}>
      <Canvas
        className={className}
        shadows="soft"
        dpr={[1, 1.5]}
        camera={{ position: [0, 4, 8], fov: mode === 'preview' ? 42 : 52, near: 0.1, far: 600 }}
        gl={{
          antialias: true,
          alpha: mode === 'preview',
          outputColorSpace: SRGBColorSpace,
          toneMapping: ACESFilmicToneMapping,
          toneMappingExposure: 1,
          powerPreference: 'high-performance',
        }}
        frameloop={mode === 'preview' || selectedStationId !== null ? 'demand' : 'always'}
      >
        {mode === 'preview' ? (
          <Suspense fallback={null}>
            <WorldCamera mode="preview" />
            <SimonWorld mode={mode} onWorldReady={onWorldReady} />
          </Suspense>
        ) : (
          <Physics
            gravity={[0, -9.81, 0]}
            debug={new URLSearchParams(window.location.search).get('rapierDebug') === '1'}
          >
            <Suspense fallback={null}>
              <ImmersiveController
                selectedStationId={selectedStationId}
                onActiveStationChange={onActiveStationChange}
                onStationSelected={onStationSelected}
                onWelcomeTriggered={onWelcomeTriggered}
              />
              <SimonWorld mode={mode} activeStationId={activeStationId} onWorldReady={onWorldReady} />
              <WorldColliders />
            </Suspense>
          </Physics>
        )}
      </Canvas>
    </CanvasErrorBoundary>
  );
}
