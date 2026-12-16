import type { WorldPresentationMode } from './worldLayout';

interface WorldEnvironmentProps {
  mode: WorldPresentationMode;
}

export default function WorldEnvironment({ mode }: WorldEnvironmentProps) {
  return (
    <>
      {mode === 'immersive' && <color attach="background" args={['#8ecaf5']} />}
      <hemisphereLight args={['#eaf7ff', '#5b6c79', 0.42]} />
      <ambientLight intensity={0.24} />
      <directionalLight
        castShadow
        color="#fff8e9"
        intensity={0.9}
        position={[-24, 40, 28]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.1}
        shadow-camera-far={130}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-bias={-0.0001}
        shadow-normalBias={0.04}
        shadow-radius={4}
      />
    </>
  );
}
