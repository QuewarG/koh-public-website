import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { RapierRigidBody } from '@react-three/rapier';
import Avatar from './Avatar';
import KeyboardInput from './KeyboardInput';
import PointerLockCameraInput from './PointerLockCameraInput';
import PlayerMovement from './PlayerMovement';
import StationInteraction from './StationInteraction';
import ThirdPersonCamera from './ThirdPersonCamera';
import type { CameraOrbit } from './controllerTypes';
import type { PlayerBodyRef } from './controllerTypes';
import type { StationId } from '../SimonWorld';
import { SKYPORT_WELCOME_POSITION } from '../worldLayout';

interface ImmersiveControllerProps {
  selectedStationId: StationId | null;
  onActiveStationChange?: (stationId: StationId | null) => void;
  onStationSelected?: (stationId: StationId) => void;
  onWelcomeTriggered?: () => void;
}

function WelcomeControlsTrigger({ bodyRef, onTrigger }: { bodyRef: PlayerBodyRef; onTrigger: () => void }) {
  const triggered = useRef(false);

  useFrame(() => {
    const position = bodyRef.current?.translation();
    const overWelcome = Boolean(
      position
      && Math.abs(position.x - SKYPORT_WELCOME_POSITION[0]) <= 3.2
      && Math.abs(position.z - SKYPORT_WELCOME_POSITION[2]) <= 1.05,
    );
    if (!overWelcome) {
      triggered.current = false;
      return;
    }
    if (triggered.current) return;
    triggered.current = true;
    onTrigger();
  });

  return null;
}

export default function ImmersiveController({
  selectedStationId,
  onActiveStationChange = () => undefined,
  onStationSelected = () => undefined,
  onWelcomeTriggered = () => undefined,
}: ImmersiveControllerProps) {
  const avatarRef = useRef<Group>(null);
  const bodyRef = useRef<RapierRigidBody | null>(null);
  const groundedRef = useRef(true);
  const pressedKeysRef = useRef(new Set<string>());
  const cameraOrbitRef = useRef<CameraOrbit>({ yaw: 0, pitch: 0.34, distance: 5.8 });

  return (
    <>
      <KeyboardInput pressedKeysRef={pressedKeysRef} />
      <PointerLockCameraInput cameraOrbitRef={cameraOrbitRef} disabled={selectedStationId !== null} />
      <Avatar ref={avatarRef} bodyRef={bodyRef} groundedRef={groundedRef} />
      <WelcomeControlsTrigger bodyRef={bodyRef} onTrigger={onWelcomeTriggered} />
      <PlayerMovement
        avatarRef={avatarRef}
        bodyRef={bodyRef}
        groundedRef={groundedRef}
        pressedKeysRef={pressedKeysRef}
        cameraOrbitRef={cameraOrbitRef}
        paused={selectedStationId !== null}
      />
      <ThirdPersonCamera avatarRef={avatarRef} bodyRef={bodyRef} cameraOrbitRef={cameraOrbitRef} />
      <StationInteraction
        avatarRef={avatarRef}
        pressedKeysRef={pressedKeysRef}
        selectedStationId={selectedStationId}
        onActiveStationChange={onActiveStationChange}
        onStationSelected={onStationSelected}
      />
    </>
  );
}
