import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { SIMON_STATIONS } from '../worldLayout';
import type { StationId } from '../worldLayout';
import type { AvatarGroupRef, PressedKeysRef } from './controllerTypes';

const PROXIMITY_RADIUS = 6.25;

interface StationInteractionProps {
  avatarRef: AvatarGroupRef;
  pressedKeysRef: PressedKeysRef;
  selectedStationId: StationId | null;
  onActiveStationChange: (stationId: StationId | null) => void;
  onStationSelected: (stationId: StationId) => void;
}

export default function StationInteraction({
  avatarRef,
  pressedKeysRef,
  selectedStationId,
  onActiveStationChange,
  onStationSelected,
}: StationInteractionProps) {
  const previousStationRef = useRef<StationId | null>(null);
  const previousEPressedRef = useRef(false);
  const avatarPosition = useRef(new Vector3());

  useFrame(() => {
    const avatar = avatarRef.current;
    if (!avatar) return;

    avatar.getWorldPosition(avatarPosition.current);
    let nearest: StationId | null = null;
    let nearestDistance = PROXIMITY_RADIUS;

    for (const station of SIMON_STATIONS) {
      const interactionPosition = station.interactionPosition ?? station.position;
      const dx = avatarPosition.current.x - interactionPosition[0];
      const dz = avatarPosition.current.z - interactionPosition[2];
      const distance = Math.hypot(dx, dz);
      if (distance <= nearestDistance) {
        nearest = station.id;
        nearestDistance = distance;
      }
    }

    if (nearest !== previousStationRef.current) {
      previousStationRef.current = nearest;
      onActiveStationChange(nearest);
    }

    const ePressed = pressedKeysRef.current.has('KeyE');
    if (ePressed && !previousEPressedRef.current && nearest && !selectedStationId) {
      onStationSelected(nearest);
    }
    previousEPressedRef.current = ePressed;
  });

  return null;
}
