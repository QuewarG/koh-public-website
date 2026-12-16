import type { MutableRefObject } from 'react';
import type { RapierRigidBody } from '@react-three/rapier';
import type { Group } from 'three';

export type PressedKeysRef = MutableRefObject<Set<string>>;
export type AvatarMotionState = 'IDLE' | 'WALK' | 'JUMP' | 'FALL' | 'LAND';

export interface CameraOrbit {
  yaw: number;
  pitch: number;
  distance: number;
}

export type CameraOrbitRef = MutableRefObject<CameraOrbit>;
export type AvatarGroupRef = MutableRefObject<Group | null>;
export type PlayerBodyRef = MutableRefObject<RapierRigidBody | null>;
export type GroundedRef = MutableRefObject<boolean>;
