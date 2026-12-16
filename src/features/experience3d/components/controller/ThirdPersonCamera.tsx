import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import { MathUtils, Vector3 } from 'three';
import type { AvatarGroupRef, CameraOrbitRef, PlayerBodyRef } from './controllerTypes';
import { SIMON_SUITE_SHIFT_X, WORLD_QUERY_GROUPS } from '../worldLayout';

interface ThirdPersonCameraProps {
  avatarRef: AvatarGroupRef;
  bodyRef: PlayerBodyRef;
  cameraOrbitRef: CameraOrbitRef;
}

const SIMON_SUITE_INTERIOR_CAMERA_DISTANCE = 3.2;
const TARGET_FOLLOW_SPEED = 14;
const CAMERA_PULL_IN_SPEED = 24;
const CAMERA_EASE_OUT_SPEED = 7;
const CAMERA_COLLISION_RADIUS = 0.18;
const CAMERA_COLLISION_CLEARANCE = 0.22;
const CAMERA_MIN_DISTANCE = 0.85;
const CAMERA_TELEPORT_DISTANCE_SQUARED = 64;

export default function ThirdPersonCamera({ avatarRef, bodyRef, cameraOrbitRef }: ThirdPersonCameraProps) {
  const camera = useThree((state) => state.camera);
  const { rapier, world } = useRapier();
  const cameraProbeShape = useMemo(() => new rapier.Ball(CAMERA_COLLISION_RADIUS), [rapier]);
  const identityRotation = useMemo(() => ({ x: 0, y: 0, z: 0, w: 1 }), []);
  const lookTarget = useRef(new Vector3(0, 1.3, 46));
  const previousTarget = useRef(new Vector3());
  const activeDistanceRef = useRef(cameraOrbitRef.current.distance);
  const desiredPosition = useMemo(() => new Vector3(), []);
  const desiredTarget = useMemo(() => new Vector3(), []);
  const cameraDirection = useMemo(() => new Vector3(), []);
  const initializedRef = useRef(false);

  useFrame((_, frameDelta) => {
    const avatar = avatarRef.current;
    if (!avatar) return;

    const delta = Math.min(frameDelta, 0.05);
    const { yaw, pitch, distance } = cameraOrbitRef.current;
    avatar.getWorldPosition(desiredTarget);
    desiredTarget.y += 0.25;

    const insideSimonSuite = desiredTarget.x >= SIMON_SUITE_SHIFT_X + 8.8
      && desiredTarget.x <= SIMON_SUITE_SHIFT_X + 17.2
      && Math.abs(desiredTarget.z) <= 4.5;
    const targetDistance = insideSimonSuite
      ? Math.min(distance, SIMON_SUITE_INTERIOR_CAMERA_DISTANCE)
      : distance;

    const horizontalUnit = Math.cos(pitch);
    cameraDirection.set(
      Math.sin(yaw) * horizontalUnit,
      Math.sin(pitch),
      Math.cos(yaw) * horizontalUnit,
    ).normalize();

    const body = bodyRef.current;
    const obstruction = world.castShape(
      { x: desiredTarget.x, y: desiredTarget.y, z: desiredTarget.z },
      identityRotation,
      { x: cameraDirection.x, y: cameraDirection.y, z: cameraDirection.z },
      cameraProbeShape,
      0,
      targetDistance,
      true,
      undefined,
      WORLD_QUERY_GROUPS,
      undefined,
      body ?? undefined,
    );

    const safeDistance = obstruction
      ? Math.max(CAMERA_MIN_DISTANCE, obstruction.time_of_impact - CAMERA_COLLISION_CLEARANCE)
      : targetDistance;

    const teleported = initializedRef.current
      && previousTarget.current.distanceToSquared(desiredTarget) > CAMERA_TELEPORT_DISTANCE_SQUARED;

    if (!initializedRef.current || teleported) {
      activeDistanceRef.current = safeDistance;
      lookTarget.current.copy(desiredTarget);
      desiredPosition.copy(lookTarget.current).addScaledVector(cameraDirection, safeDistance);
      desiredPosition.y = Math.max(desiredPosition.y, lookTarget.current.y - 0.55);
      camera.position.copy(desiredPosition);
      camera.lookAt(lookTarget.current);
      initializedRef.current = true;
      previousTarget.current.copy(desiredTarget);
      return;
    }

    const targetSmoothing = 1 - Math.exp(-TARGET_FOLLOW_SPEED * delta);
    lookTarget.current.lerp(desiredTarget, targetSmoothing);

    const distanceRate = safeDistance < activeDistanceRef.current
      ? CAMERA_PULL_IN_SPEED
      : CAMERA_EASE_OUT_SPEED;
    activeDistanceRef.current = MathUtils.damp(activeDistanceRef.current, safeDistance, distanceRate, delta);
    if (obstruction) {
      activeDistanceRef.current = Math.min(activeDistanceRef.current, safeDistance);
    }

    desiredPosition.copy(lookTarget.current).addScaledVector(cameraDirection, activeDistanceRef.current);
    desiredPosition.y = Math.max(desiredPosition.y, lookTarget.current.y - 0.55);

    camera.position.copy(desiredPosition);
    camera.lookAt(lookTarget.current);
    previousTarget.current.copy(desiredTarget);
  });

  return null;
}
