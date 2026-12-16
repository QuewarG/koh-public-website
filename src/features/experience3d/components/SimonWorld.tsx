import WorldEnvironment from './WorldEnvironment';
import SimonWorldModel from './SimonWorldModel';
import SimonSuiteShowroom from './SimonSuiteShowroom';
import type { StationId, WorldPresentationMode } from './worldLayout';
import { SIMON_STATIONS } from './worldLayout';

export type { StationId } from './worldLayout';
export { SIMON_STATIONS } from './worldLayout';
export type { WorldPresentationMode } from './worldLayout';

interface SimonWorldProps {
  mode: WorldPresentationMode;
  activeStationId?: StationId | null;
  onWorldReady?: () => void;
}

export default function SimonWorld({ mode, activeStationId = null, onWorldReady }: SimonWorldProps) {
  return (
    <>
      <WorldEnvironment mode={mode} />
      <SimonWorldModel onReady={onWorldReady} />
      {mode === 'immersive' && <SimonSuiteShowroom />}
      {mode === 'immersive' && SIMON_STATIONS.map((station) => (
        activeStationId === station.id ? (
          <mesh
            key={station.id}
            position={[(station.interactionPosition ?? station.position)[0], station.position[1] + 0.08, (station.interactionPosition ?? station.position)[2]]}
            rotation-x={-Math.PI / 2}
          >
            <torusGeometry args={[1.45, 0.075, 8, 40]} />
            <meshBasicMaterial color={station.accent} transparent opacity={0.9} />
          </mesh>
        ) : null
      ))}
    </>
  );
}
