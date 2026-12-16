import { forwardRef, useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { CapsuleCollider, CoefficientCombineRule, RigidBody } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import type { MutableRefObject } from 'react';
import {
  AnimationClip,
  AnimationMixer,
  Box3,
  LoopOnce,
  LoopRepeat,
  MathUtils,
  Mesh,
  PropertyBinding,
  Quaternion,
  QuaternionKeyframeTrack,
  Vector3,
  VectorKeyframeTrack,
} from 'three';
import type { AnimationAction, Group, KeyframeTrack, Object3D } from 'three';
import type { AvatarMotionState, GroundedRef } from './controllerTypes';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { findSimonWorldNode, SIMON_AVATAR_NODE, SIMON_WORLD_MODEL_URL } from '../SimonWorldModel';
import {
  PLAYER_COLLISION_GROUPS,
  SIMON_AVATAR_FORWARD_YAW,
  SIMON_AVATAR_NATURAL_WALK_SPEED,
  SIMON_SPAWN_POSITION,
} from '../worldLayout';

interface AvatarProps {
  bodyRef: MutableRefObject<RapierRigidBody | null>;
  groundedRef: GroundedRef;
}

interface NodeTransform {
  node: Object3D;
  position: Vector3;
  quaternion: Quaternion;
  scale: Vector3;
}

interface BonePoseAdjustment {
  nodeName: string;
  worldAxis?: [number, number, number];
  angleRad?: number;
  positionOffset?: [number, number, number];
}

const MOTION_STATES: readonly AvatarMotionState[] = ['IDLE', 'WALK', 'JUMP', 'FALL', 'LAND'];
const VISUAL_PIVOT_HEIGHT = 1.075;
const TARGET_VISUAL_HEIGHT = 1.7;
const WALK_SPEED_THRESHOLD = 0.14;
const GROUND_LOST_GRACE_SECONDS = 0.12;
const LANDING_DURATION_SECONDS = 0.16;

function captureMixamoNeutralPose(character: Object3D, walkClip: AnimationClip): Map<string, NodeTransform> {
  const samplerMixer = new AnimationMixer(character);
  const sampleAction = samplerMixer.clipAction(walkClip);
  sampleAction.play();

  const snapshotAt = (time: number) => {
    samplerMixer.setTime(time);
    character.updateMatrixWorld(true);
    const map = new Map<string, NodeTransform>();
    for (const track of walkClip.tracks) {
      const nodeName = track.name.split('.')[0];
      if (map.has(nodeName)) continue;
      const node = character.getObjectByName(nodeName) ?? findSimonWorldNode(character, nodeName);
      if (!node) continue;
      map.set(nodeName, {
        node,
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone(),
      });
    }
    return map;
  };

  // Averaging the two symmetric double-support crossings aligns the +Z Mixamo rig
  // with neutral standing legs and arms relaxed naturally at the sides.
  const halfA = snapshotAt(0);
  const halfB = snapshotAt(walkClip.duration * 0.5);
  samplerMixer.stopAllAction();
  samplerMixer.uncacheRoot(character);

  const neutral = new Map<string, NodeTransform>();
  for (const [nodeName, a] of halfA) {
    const b = halfB.get(nodeName);
    const position = b ? a.position.clone().lerp(b.position, 0.5) : a.position.clone();
    const quaternion = b ? a.quaternion.clone().slerp(b.quaternion, 0.5).normalize() : a.quaternion.clone();
    const scale = b ? a.scale.clone().lerp(b.scale, 0.5) : a.scale.clone();
    neutral.set(nodeName, { node: a.node, position, quaternion, scale });
    a.node.position.copy(position);
    a.node.quaternion.copy(quaternion);
    a.node.scale.copy(scale);
  }
  character.updateMatrixWorld(true);
  return neutral;
}

function buildStaticPoseClip(
  name: string,
  neutralPose: Map<string, NodeTransform>,
  adjustments: readonly BonePoseAdjustment[],
  duration = 0.4,
): AnimationClip {
  const adjustmentMap = new Map<string, BonePoseAdjustment[]>();
  for (const adjustment of adjustments) {
    const key = PropertyBinding.sanitizeNodeName(adjustment.nodeName);
    const list = adjustmentMap.get(key) ?? [];
    list.push(adjustment);
    adjustmentMap.set(key, list);
  }

  const tracks: KeyframeTrack[] = [];
  const times = [0, duration];

  for (const [nodeName, base] of neutralPose) {
    const pos = base.position.clone();
    const quat = base.quaternion.clone();
    const nodeAdjustments = adjustmentMap.get(nodeName);
    if (nodeAdjustments && base.node.parent) {
      const parentWorldQuat = base.node.parent.getWorldQuaternion(new Quaternion());
      const invParentWorldQuat = parentWorldQuat.clone().invert();
      for (const adj of nodeAdjustments) {
        if (adj.positionOffset) {
          pos.add(new Vector3(...adj.positionOffset));
        }
        if (adj.worldAxis && adj.angleRad) {
          const localAxis = new Vector3(...adj.worldAxis).normalize().applyQuaternion(invParentWorldQuat).normalize();
          const deltaQuat = new Quaternion().setFromAxisAngle(localAxis, adj.angleRad);
          quat.premultiply(deltaQuat).normalize();
        }
      }
    }

    tracks.push(
      new VectorKeyframeTrack(`${base.node.uuid}.position`, times, [...pos.toArray(), ...pos.toArray()]),
      new QuaternionKeyframeTrack(`${base.node.uuid}.quaternion`, times, [...quat.toArray(), ...quat.toArray()]),
      new VectorKeyframeTrack(`${base.node.uuid}.scale`, times, [...base.scale.toArray(), ...base.scale.toArray()]),
    );
  }

  return new AnimationClip(name, duration, tracks);
}

function buildIdleBreathingClip(neutralPose: Map<string, NodeTransform>): AnimationClip {
  const duration = 2.8;
  const midTime = duration * 0.5;
  const times = [0, midTime, duration];
  const tracks: KeyframeTrack[] = [];

  const breathNodes = new Map<string, { axis: [number, number, number]; angle: number }>([
    [PropertyBinding.sanitizeNodeName('Bip001 Spine2_33'), { axis: [1, 0, 0], angle: -0.025 }],
    [PropertyBinding.sanitizeNodeName('Bip001 Head_29'), { axis: [1, 0, 0], angle: 0.018 }],
    [PropertyBinding.sanitizeNodeName('Bip001 L UpperArm_12'), { axis: [0, 0, 1], angle: 0.026 }],
    [PropertyBinding.sanitizeNodeName('Bip001 R UpperArm_26'), { axis: [0, 0, -1], angle: 0.026 }],
  ]);

  for (const [nodeName, base] of neutralPose) {
    const breath = breathNodes.get(nodeName);
    if (breath && base.node.parent) {
      const parentWorldQuat = base.node.parent.getWorldQuaternion(new Quaternion());
      const localAxis = new Vector3(...breath.axis).normalize().applyQuaternion(parentWorldQuat.invert()).normalize();
      const peakQuat = base.quaternion.clone()
        .premultiply(new Quaternion().setFromAxisAngle(localAxis, breath.angle))
        .normalize();
      tracks.push(
        new VectorKeyframeTrack(`${base.node.uuid}.position`, [0, duration], [...base.position.toArray(), ...base.position.toArray()]),
        new QuaternionKeyframeTrack(`${base.node.uuid}.quaternion`, times, [
          ...base.quaternion.toArray(),
          ...peakQuat.toArray(),
          ...base.quaternion.toArray(),
        ]),
        new VectorKeyframeTrack(`${base.node.uuid}.scale`, [0, duration], [...base.scale.toArray(), ...base.scale.toArray()]),
      );
      continue;
    }

    tracks.push(
      new VectorKeyframeTrack(`${base.node.uuid}.position`, [0, duration], [...base.position.toArray(), ...base.position.toArray()]),
      new QuaternionKeyframeTrack(`${base.node.uuid}.quaternion`, [0, duration], [...base.quaternion.toArray(), ...base.quaternion.toArray()]),
      new VectorKeyframeTrack(`${base.node.uuid}.scale`, [0, duration], [...base.scale.toArray(), ...base.scale.toArray()]),
    );
  }

  return new AnimationClip('KOH Mixamo idle breathing', duration, tracks);
}

const Avatar = forwardRef<Group, AvatarProps>(function Avatar({ bodyRef, groundedRef }, ref) {
  const gltf = useLoader(GLTFLoader, SIMON_WORLD_MODEL_URL);
  const mixerRef = useRef<AnimationMixer | null>(null);
  const actionsRef = useRef<Record<AvatarMotionState, AnimationAction | null>>({
    IDLE: null,
    WALK: null,
    JUMP: null,
    FALL: null,
    LAND: null,
  });
  const weightsRef = useRef<Record<AvatarMotionState, number>>({
    IDLE: 1,
    WALK: 0,
    JUMP: 0,
    FALL: 0,
    LAND: 0,
  });
  const groundLostTimeRef = useRef(0);
  const airborneRef = useRef(false);
  const landingTimeRef = useRef(0);

  const character = useMemo(() => {
    const source = findSimonWorldNode(gltf.scene, SIMON_AVATAR_NODE);
    if (!source) return null;
    const clone = cloneSkeleton(source);
    clone.position.set(0, 0, 0);
    clone.rotation.set(0, 0, 0);
    const unmaterialedArtifact = findSimonWorldNode(clone, 'Icosphere.004');
    unmaterialedArtifact?.parent?.remove(unmaterialedArtifact);
    clone.traverse((node) => {
      if (node instanceof Mesh) node.castShadow = true;
    });

    clone.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(clone);
    const sourceHeight = bounds.getSize(new Vector3()).y;
    if (sourceHeight <= 0) throw new Error('El modelo riggeado del avatar no tiene una altura válida.');

    const normalizationScale = TARGET_VISUAL_HEIGHT / sourceHeight;
    clone.scale.multiplyScalar(normalizationScale);
    clone.position.y = -VISUAL_PIVOT_HEIGHT - bounds.min.y * normalizationScale;
    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    const walkClip = gltf.animations.find((clip) => clip.name.includes('mixamo.com'));
    if (!character || !walkClip) return undefined;

    const neutralPose = captureMixamoNeutralPose(character, walkClip);
    const idleClip = buildIdleBreathingClip(neutralPose);
    // The GLB does not include jump/fall/land clips for this Mixamo rig; synthesize
    // conservative poses in the same +Z rig space so all states stay inside AnimationMixer.
    const jumpClip = buildStaticPoseClip('KOH Mixamo jump pose', neutralPose, [
      { nodeName: 'Bip001 Spine2_33', worldAxis: [1, 0, 0], angleRad: -0.06 },
      { nodeName: 'Bip001 L UpperArm_12', worldAxis: [-0.7, 0, 0.7], angleRad: 0.34 },
      { nodeName: 'Bip001 R UpperArm_26', worldAxis: [-0.7, 0, -0.7], angleRad: 0.34 },
      { nodeName: 'Bip001 L Forearm_11', worldAxis: [-1, 0, 0], angleRad: 0.32 },
      { nodeName: 'Bip001 R Forearm_25', worldAxis: [-1, 0, 0], angleRad: 0.32 },
      { nodeName: 'Bip001 L Thigh_38', worldAxis: [-1, 0, 0], angleRad: 0.3 },
      { nodeName: 'Bip001 L Calf_37', worldAxis: [1, 0, 0], angleRad: 0.44 },
      { nodeName: 'Bip001 R Thigh_42', worldAxis: [-1, 0, 0], angleRad: 0.16 },
      { nodeName: 'Bip001 R Calf_41', worldAxis: [1, 0, 0], angleRad: 0.24 },
    ]);
    const fallClip = buildStaticPoseClip('KOH Mixamo fall pose', neutralPose, [
      { nodeName: 'Bip001 Spine2_33', worldAxis: [1, 0, 0], angleRad: 0.04 },
      { nodeName: 'Bip001 L UpperArm_12', worldAxis: [-0.5, 0, 0.85], angleRad: 0.36 },
      { nodeName: 'Bip001 R UpperArm_26', worldAxis: [-0.5, 0, -0.85], angleRad: 0.36 },
      { nodeName: 'Bip001 L Forearm_11', worldAxis: [-1, 0, 0], angleRad: 0.28 },
      { nodeName: 'Bip001 R Forearm_25', worldAxis: [-1, 0, 0], angleRad: 0.28 },
      { nodeName: 'Bip001 L Thigh_38', worldAxis: [-1, 0, 0], angleRad: 0.18 },
      { nodeName: 'Bip001 L Calf_37', worldAxis: [1, 0, 0], angleRad: 0.26 },
      { nodeName: 'Bip001 R Thigh_42', worldAxis: [-1, 0, 0], angleRad: 0.14 },
      { nodeName: 'Bip001 R Calf_41', worldAxis: [1, 0, 0], angleRad: 0.2 },
    ]);
    const landClip = buildStaticPoseClip('KOH Mixamo land pose', neutralPose, [
      { nodeName: 'Bip001 Spine2_33', worldAxis: [1, 0, 0], angleRad: 0.08 },
      { nodeName: 'Bip001 L UpperArm_12', worldAxis: [-0.7, 0, 0.7], angleRad: 0.18 },
      { nodeName: 'Bip001 R UpperArm_26', worldAxis: [-0.7, 0, -0.7], angleRad: 0.18 },
      { nodeName: 'Bip001 L Thigh_38', worldAxis: [-1, 0, 0], angleRad: 0.24 },
      { nodeName: 'Bip001 L Calf_37', worldAxis: [1, 0, 0], angleRad: 0.38 },
      { nodeName: 'Bip001 R Thigh_42', worldAxis: [-1, 0, 0], angleRad: 0.24 },
      { nodeName: 'Bip001 R Calf_41', worldAxis: [1, 0, 0], angleRad: 0.38 },
    ], 0.2);

    const mixer = new AnimationMixer(character);
    const idleAction = mixer.clipAction(idleClip);
    idleAction.setLoop(LoopRepeat, Infinity);
    idleAction.setEffectiveWeight(1);
    idleAction.play();

    const walkAction = mixer.clipAction(walkClip);
    walkAction.setLoop(LoopRepeat, Infinity);
    walkAction.setEffectiveWeight(0);
    walkAction.setEffectiveTimeScale(0);
    walkAction.play();

    const configurePoseAction = (clip: AnimationClip) => {
      const action = mixer.clipAction(clip);
      action.setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      action.setEffectiveWeight(0);
      action.play();
      return action;
    };

    actionsRef.current = {
      IDLE: idleAction,
      WALK: walkAction,
      JUMP: configurePoseAction(jumpClip),
      FALL: configurePoseAction(fallClip),
      LAND: configurePoseAction(landClip),
    };
    weightsRef.current = { IDLE: 1, WALK: 0, JUMP: 0, FALL: 0, LAND: 0 };
    mixer.update(0);
    mixerRef.current = mixer;

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(character);
      mixerRef.current = null;
      actionsRef.current = { IDLE: null, WALK: null, JUMP: null, FALL: null, LAND: null };
      weightsRef.current = { IDLE: 1, WALK: 0, JUMP: 0, FALL: 0, LAND: 0 };
      groundLostTimeRef.current = 0;
      airborneRef.current = false;
      landingTimeRef.current = 0;
    };
  }, [character, gltf.animations]);

  useFrame((_, frameDelta) => {
    const mixer = mixerRef.current;
    const body = bodyRef.current;
    if (!mixer || !body) return;

    const delta = Math.min(frameDelta, 0.05);
    const velocity = body.linvel();
    const horizontalSpeed = Math.hypot(velocity.x, velocity.z);
    let motionState: AvatarMotionState;

    if (groundedRef.current) {
      groundLostTimeRef.current = 0;
      if (airborneRef.current) {
        airborneRef.current = false;
        landingTimeRef.current = LANDING_DURATION_SECONDS;
      }
      if (landingTimeRef.current > 0) {
        landingTimeRef.current = Math.max(0, landingTimeRef.current - delta);
        motionState = 'LAND';
      } else {
        motionState = horizontalSpeed > WALK_SPEED_THRESHOLD ? 'WALK' : 'IDLE';
      }
    } else {
      groundLostTimeRef.current += delta;
      if (velocity.y > 0.85 || velocity.y < -1.1 || groundLostTimeRef.current > GROUND_LOST_GRACE_SECONDS) {
        airborneRef.current = true;
      }
      if (airborneRef.current) {
        motionState = velocity.y > 0.2 ? 'JUMP' : 'FALL';
      } else {
        motionState = horizontalSpeed > WALK_SPEED_THRESHOLD ? 'WALK' : 'IDLE';
      }
    }

    const actions = actionsRef.current;
    const weights = weightsRef.current;
    if (motionState === 'WALK' && weights.WALK < 0.05 && actions.WALK) {
      actions.WALK.time = 0;
    }

    const dampRate = motionState === 'JUMP' || motionState === 'LAND' ? 20 : 12;
    let totalWeight = 0;
    for (const state of MOTION_STATES) {
      const target = state === motionState ? 1 : 0;
      weights[state] = MathUtils.damp(weights[state], target, dampRate, delta);
      totalWeight += weights[state];
    }
    if (totalWeight > 0) {
      for (const state of MOTION_STATES) {
        weights[state] /= totalWeight;
        actions[state]?.setEffectiveWeight(weights[state]);
      }
    }

    if (actions.WALK) {
      const timeScale = weights.WALK > 0.02
        ? MathUtils.clamp(horizontalSpeed / SIMON_AVATAR_NATURAL_WALK_SPEED, 0.4, 3.2)
        : 0;
      actions.WALK.setEffectiveTimeScale(timeScale);
    }

    mixer.update(delta);
  });

  return (
    <RigidBody
      ref={bodyRef}
      name="Avatar SIMON"
      type="dynamic"
      colliders={false}
      position={SIMON_SPAWN_POSITION}
      mass={1}
      gravityScale={1}
      lockRotations
      linearDamping={0.05}
      angularDamping={8}
      enabledTranslations={[true, true, true]}
    >
      <CapsuleCollider
        args={[0.42, 0.3]}
        position={[0, 0.72, 0]}
        friction={0}
        frictionCombineRule={CoefficientCombineRule.Min}
        restitution={0}
        restitutionCombineRule={CoefficientCombineRule.Min}
        collisionGroups={PLAYER_COLLISION_GROUPS}
      />
      <group ref={ref} name="Avatar visual" position={[0, VISUAL_PIVOT_HEIGHT, 0]} rotation-y={SIMON_AVATAR_FORWARD_YAW}>
        {character ? (
          <primitive object={character} dispose={null} />
        ) : (
          <>
            <mesh position={[0, 0.78, 0]} castShadow>
              <capsuleGeometry args={[0.3, 0.72, 5, 10]} />
              <meshStandardMaterial color="#1769ed" roughness={0.38} metalness={0.12} />
            </mesh>
            <mesh position={[0, 1.62, 0]} castShadow>
              <sphereGeometry args={[0.27, 16, 12]} />
              <meshStandardMaterial color="#dceafa" roughness={0.4} />
            </mesh>
          </>
        )}
      </group>
    </RigidBody>
  );
});

export default Avatar;
