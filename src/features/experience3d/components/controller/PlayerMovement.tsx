import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import { Vector3 } from 'three';
import type { AvatarGroupRef, CameraOrbitRef, GroundedRef, PlayerBodyRef, PressedKeysRef } from './controllerTypes';
import {
  SIMON_AVATAR_FORWARD_YAW,
  SIMON_AVATAR_WALK_SPEED,
  SIMON_SPAWN_POSITION,
  WORLD_QUERY_GROUPS,
} from '../worldLayout';

interface PlayerMovementProps {
  avatarRef: AvatarGroupRef;
  bodyRef: PlayerBodyRef;
  groundedRef: GroundedRef;
  pressedKeysRef: PressedKeysRef;
  cameraOrbitRef: CameraOrbitRef;
  paused: boolean;
}

const JUMP_SPEED = 4.9;
const JUMP_COOLDOWN_SECONDS = 0.18;
const TURN_SPEED = 11;
// The avatar node in the GLB faces local +Z; movement vectors use -Z as forward at yaw zero.
const FALL_RECOVERY_THRESHOLD = 8.25;
const GROUND_BALL_RADIUS = 0.24;
const GROUND_CAST_START_OFFSET = 0.34;
const GROUND_CAST_MAX_TOI = 0.18;
const GROUND_NORMAL_MIN_Y = 0.55;
const MAX_GROUNDED_UPWARD_SPEED = 1.2;

export default function PlayerMovement({ avatarRef, bodyRef, groundedRef, pressedKeysRef, cameraOrbitRef, paused }: PlayerMovementProps) {
  const { rapier, world } = useRapier();
  const forward = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const movement = useMemo(() => new Vector3(), []);
  const groundProbeShape = useMemo(() => new rapier.Ball(GROUND_BALL_RADIUS), [rapier]);
  const identityRotation = useMemo(() => ({ x: 0, y: 0, z: 0, w: 1 }), []);
  const downDirection = useMemo(() => ({ x: 0, y: -1, z: 0 }), []);
  const jumpWasPressed = useRef(false);
  const jumpCooldownRef = useRef(0);
  const debugElapsed = useRef(0);
  const debugEnabled = useMemo(() => new URLSearchParams(window.location.search).get('movementDebug') === '1', []);

  useFrame((_, frameDelta) => {
    const avatar = avatarRef.current;
    const body = bodyRef.current;
    if (!avatar || !body) return;

    const delta = Math.min(frameDelta, 0.05);
    jumpCooldownRef.current = Math.max(0, jumpCooldownRef.current - delta);

    if (body.translation().y < FALL_RECOVERY_THRESHOLD) {
      body.setTranslation({ x: SIMON_SPAWN_POSITION[0], y: SIMON_SPAWN_POSITION[1], z: SIMON_SPAWN_POSITION[2] }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      avatar.rotation.set(0, SIMON_AVATAR_FORWARD_YAW, 0);
      pressedKeysRef.current.clear();
      jumpWasPressed.current = false;
      jumpCooldownRef.current = 0;
      groundedRef.current = false;
      return;
    }

    const keys = pressedKeysRef.current;
    const jumpPressed = !paused && keys.has('Space');
    const jumpJustPressed = jumpPressed && !jumpWasPressed.current;
    jumpWasPressed.current = jumpPressed;

    const forwardInput = paused ? 0 : Number(keys.has('KeyW') || keys.has('ArrowUp'))
      - Number(keys.has('KeyS') || keys.has('ArrowDown'));
    const sideInput = paused ? 0 : Number(keys.has('KeyD') || keys.has('ArrowRight'))
      - Number(keys.has('KeyA') || keys.has('ArrowLeft'));

    movement.set(0, 0, 0);
    if (forwardInput !== 0 || sideInput !== 0) {
      const yaw = cameraOrbitRef.current.yaw;
      forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      right.set(Math.cos(yaw), 0, -Math.sin(yaw));
      movement.addScaledVector(forward, forwardInput).addScaledVector(right, sideInput).normalize();

      const targetRotation = Math.atan2(-movement.x, -movement.z) + SIMON_AVATAR_FORWARD_YAW;
      const rotationDelta = Math.atan2(
        Math.sin(targetRotation - avatar.rotation.y),
        Math.cos(targetRotation - avatar.rotation.y),
      );
      avatar.rotation.y += rotationDelta * (1 - Math.exp(-TURN_SPEED * delta));
    }

    const position = body.translation();
    const currentVelocity = body.linvel();
    const groundHit = world.castShape(
      { x: position.x, y: position.y + GROUND_CAST_START_OFFSET, z: position.z },
      identityRotation,
      downDirection,
      groundProbeShape,
      0,
      GROUND_CAST_MAX_TOI,
      true,
      undefined,
      WORLD_QUERY_GROUPS,
      undefined,
      body,
    );
    const isGrounded = jumpCooldownRef.current <= 0
      && groundHit !== null
      && groundHit.time_of_impact <= GROUND_CAST_MAX_TOI
      && groundHit.normal1.y >= GROUND_NORMAL_MIN_Y
      && currentVelocity.y <= MAX_GROUNDED_UPWARD_SPEED;
    groundedRef.current = isGrounded;

    const moveX = movement.x * SIMON_AVATAR_WALK_SPEED;
    const moveZ = movement.z * SIMON_AVATAR_WALK_SPEED;

    // Rapier remains the only system integrating position and parabolic gravity.
    if (jumpJustPressed && isGrounded) {
      body.setLinvel({ x: moveX, y: JUMP_SPEED, z: moveZ }, true);
      jumpCooldownRef.current = JUMP_COOLDOWN_SECONDS;
      groundedRef.current = false;
    } else {
      body.setLinvel({ x: moveX, y: currentVelocity.y, z: moveZ }, true);
    }

    if (debugEnabled) {
      debugElapsed.current += delta;
      if (debugElapsed.current >= 0.25) {
        debugElapsed.current = 0;
        console.debug('[SIMON movement]', {
          keys: [...keys], paused,
          direction: movement.toArray().map((value) => Number(value.toFixed(2))),
          position: [position.x, position.y, position.z].map((value) => Number(value.toFixed(2))),
          velocity: [currentVelocity.x, currentVelocity.y, currentVelocity.z].map((value) => Number(value.toFixed(2))),
          grounded: isGrounded,
          groundNormalY: groundHit ? Number(groundHit.normal1.y.toFixed(2)) : null,
          groundCollider: groundHit?.collider.handle ?? null,
        });
      }
    }
  });

  return null;
}
