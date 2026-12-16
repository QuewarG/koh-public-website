import { useMemo } from 'react';
import { CuboidCollider, CylinderCollider, RigidBody, TrimeshCollider, useRapier } from '@react-three/rapier';
import type { TrimeshArgs } from '@react-three/rapier';
import { Box3, Matrix4, Mesh, PropertyBinding, Vector3 } from 'three';
import type { BufferGeometry } from 'three';
import { findSimonWorldNode, useSimonWorldModel } from './SimonWorldModel';
import {
  BOUNDARY_COLLISION_GROUPS,
  COMPRAS_BRIDGE_ADJUSTMENT,
  INVENTARIO_BRIDGE_ADJUSTMENT,
  SIMON_BRIDGE_DECK_SPANS,
  SIMON_PLATFORM_BOUNDARIES,
  SIMON_STATIONS,
  SIMON_SUITE_BRIDGE_ADJUSTMENT,
  SIMON_SUITE_SHIFT_X,
  SIMON_TREE_TRUNK_POSITIONS,
  SKYPORT_SHIFT_X,
  SKYPORT_SHIFT_Z,
  VENTAS_BRIDGE_ADJUSTMENT,
  WALK_SURFACE_Y,
  WORLD_COLLISION_GROUPS,
} from './worldLayout';
import { trimBridgeAccessRail } from './ventasBridgeGeometry';

const PATH_OBSTACLE_PREFIXES = [
  'SIMON | continuous S-curve sky trail | illuminated handrail',
  'SIMON | continuous S-curve sky trail | rail post',
].map((name) => PropertyBinding.sanitizeNodeName(name));
const BRIDGE_ACCESS_POSTS = new Set([
  ...VENTAS_BRIDGE_ADJUSTMENT.accessPostNames,
  ...COMPRAS_BRIDGE_ADJUSTMENT.accessPostNames,
  ...INVENTARIO_BRIDGE_ADJUSTMENT.accessPostNames,
].map((name) => PropertyBinding.sanitizeNodeName(name)));

const WALKABLE_SURFACES = [
  { name: '01 / VENTAS | inset deck', reverseWinding: false },
  { name: 'SIMON / EXPERIENCE HUB | inset deck', reverseWinding: false },
  { name: '02 / COMPRAS | inset deck', reverseWinding: false },
  { name: '03 / INVENTARIO | inset deck', reverseWinding: false },
  // The Blender mesh has its top face wound downward; Rapier needs the walkable face upward.
  { name: 'SIMON | continuous S-curve sky trail | arched composite deck', reverseWinding: true },
];

interface PreparedTrimesh {
  name: string;
  vertices: Float32Array;
  indices: Uint32Array;
}

type PreparedPathObstacle =
  | { kind: 'mesh'; name: string; vertices: Float32Array; indices: Uint32Array }
  | { kind: 'box'; name: string; position: [number, number, number]; halfExtents: [number, number, number] };

interface BridgeColliderSpec {
  key: string;
  deckPosition: [number, number, number];
  deckRotation: [number, number, number];
  deckHalfExtents: [number, number, number];
  guardPositions: [[number, number, number], [number, number, number]];
  guardRotation: [number, number, number];
  guardHalfExtents: [number, number, number];
}

const BRIDGE_CENTERS = [15, 0, -15, -30] as const;

function getBridgeColliderSpecs(): BridgeColliderSpec[] {
  return SIMON_BRIDGE_DECK_SPANS.map(({ key, centerZ, startX, startY, endX, endY }) => {
    const dx = endX - startX;
    const dy = endY - startY;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const halfThickness = 0.07;
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    const guardHalfHeight = 1.15;
    const guardCenterY = midY + Math.cos(angle) * guardHalfHeight;
    const guardCenterX = midX - Math.sin(angle) * guardHalfHeight;
    const guardHalfLength = Math.max(0.4, length / 2 - 0.12);
    return {
      key,
      deckPosition: [midX + Math.sin(angle) * halfThickness, midY - Math.cos(angle) * halfThickness, centerZ],
      deckRotation: [0, 0, angle],
      // Overlap slightly into the island deck and road edge so crossings have zero gaps.
      deckHalfExtents: [length / 2 + 0.15, halfThickness, 0.68],
      guardPositions: [
        [guardCenterX, guardCenterY, centerZ - 0.72],
        [guardCenterX, guardCenterY, centerZ + 0.72],
      ],
      guardRotation: [0, 0, angle],
      guardHalfExtents: [guardHalfLength, guardHalfHeight, 0.08],
    };
  });
}

function getSkyportRoadTransitionRamp() {
  const startZ = 39.3;
  const startY = 9.535;
  const endZ = 38.95;
  const endY = 9.58;
  const dz = Math.abs(endZ - startZ);
  const dy = endY - startY;
  const length = Math.hypot(dz, dy);
  const angleX = Math.atan2(dy, dz);
  const halfThickness = 0.04;
  return {
    position: [
      SKYPORT_SHIFT_X,
      (startY + endY) / 2 - Math.cos(angleX) * halfThickness,
      (startZ + endZ) / 2,
    ] as [number, number, number],
    rotation: [angleX, 0, 0] as [number, number, number],
    args: [2.1, halfThickness, length / 2] as [number, number, number],
  };
}

function isAtBridgeMouth(x: number, z: number) {
  return BRIDGE_CENTERS.some((centerZ) =>
    (Math.hypot(x, z - centerZ) < 1.35)
      || (Math.hypot(x - 13, z - centerZ) < 1.35)
      || (Math.hypot(x + 13, z - centerZ) < 1.35));
}

function getPreparedPathObstacles(root: import('three').Object3D): PreparedPathObstacle[] {
  const obstacles: PreparedPathObstacle[] = [];
  const bounds = new Box3();
  const center = new Vector3();
  const size = new Vector3();
  root.traverse((node) => {
    if (!(node instanceof Mesh) || !PATH_OBSTACLE_PREFIXES.some((prefix) => node.name.startsWith(prefix))) return;
    if (BRIDGE_ACCESS_POSTS.has(node.name)) return;
    const isRailPost = node.name.includes('rail_post');
    if (isRailPost) {
      node.updateWorldMatrix(true, false);
      node.getWorldPosition(center);
      const openings = [SIMON_SUITE_BRIDGE_ADJUSTMENT.accessOpening];
      if (openings.some(({ minX, maxX, minZ, maxZ }) => center.x >= minX && center.x <= maxX && center.z >= minZ && center.z <= maxZ)) return;
      if (isAtBridgeMouth(center.x, center.z)) return;
      bounds.setFromObject(node);
      bounds.getCenter(center);
      bounds.getSize(size);
      obstacles.push({
        kind: 'box',
        name: node.name,
        position: center.toArray(),
        halfExtents: [Math.max(size.x / 2, 0.04), Math.max(size.y / 2, 0.04), Math.max(size.z / 2, 0.04)],
      });
      return;
    }
    let geometry = node.geometry.clone();
    geometry.applyMatrix4(node.matrixWorld);
    if (node.name === PropertyBinding.sanitizeNodeName(VENTAS_BRIDGE_ADJUSTMENT.roadRailNodeName)) {
      geometry = trimBridgeAccessRail(geometry, VENTAS_BRIDGE_ADJUSTMENT.accessOpening);
      geometry = trimBridgeAccessRail(geometry, COMPRAS_BRIDGE_ADJUSTMENT.accessOpening);
    }
    if (node.name === PropertyBinding.sanitizeNodeName(INVENTARIO_BRIDGE_ADJUSTMENT.roadRailNodeName)) {
      geometry = trimBridgeAccessRail(geometry, INVENTARIO_BRIDGE_ADJUSTMENT.accessOpening);
      geometry = trimBridgeAccessRail(geometry, SIMON_SUITE_BRIDGE_ADJUSTMENT.accessOpening);
    }
    obstacles.push({ kind: 'mesh', ...geometryToTrimesh(node.name, geometry) });
  });
  if (obstacles.length === 0) throw new Error('No se encontraron los pasamanos físicos del camino SIMON.');
  return obstacles;
}

function getSimonSuiteBuildingSurfaces(root: import('three').Object3D): PreparedTrimesh[] {
  const building = findSimonWorldNode(root, 'SIMON | Science Centre landmark');
  if (!building) throw new Error('No se encontro el edificio SIMON Suite para preparar sus colisiones.');

  const buildingOffset = new Matrix4().makeTranslation(SIMON_SUITE_SHIFT_X, 0, 0);
  const surfaces: PreparedTrimesh[] = [];
  ['Group2', 'Group9'].forEach((groupName) => {
    const group = findSimonWorldNode(building, groupName);
    if (!group) throw new Error(`No se encontro la geometria ${groupName} del primer nivel de SIMON Suite.`);
    group.updateWorldMatrix(true, true);
    group.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const geometry = node.geometry.clone();
      geometry.applyMatrix4(node.matrixWorld);
      geometry.applyMatrix4(buildingOffset);
      surfaces.push(geometryToTrimesh(node.name, geometry));
    });
  });

  if (surfaces.length === 0) throw new Error('El primer nivel de SIMON Suite no contiene superficies colisionables.');
  return surfaces;
}

function geometryToTrimesh(name: string, geometry: BufferGeometry): PreparedTrimesh {
  const positions = geometry.getAttribute('position');
  const vertices = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i += 1) {
    vertices[i * 3] = positions.getX(i);
    vertices[i * 3 + 1] = positions.getY(i);
    vertices[i * 3 + 2] = positions.getZ(i);
  }
  const index = geometry.index;
  const indices = new Uint32Array(index ? index.count : positions.count);
  if (index) {
    for (let i = 0; i < index.count; i += 1) indices[i] = index.getX(i);
  } else {
    for (let i = 0; i < positions.count; i += 1) indices[i] = i;
  }
  return { name, vertices, indices };
}

function extractWalkableTopTrimesh(name: string, geometry: BufferGeometry): PreparedTrimesh {
  const index = geometry.index;
  const positions = geometry.getAttribute('position');
  if (!index || index.count % 3 !== 0) {
    throw new Error(`La superficie transitable ${name} requiere una geometría indexada en triángulos.`);
  }

  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const edge = new Vector3();
  const normal = new Vector3();
  const topIndices: number[] = [];

  for (let offset = 0; offset < index.count; offset += 3) {
    const ia = index.getX(offset);
    const ib = index.getX(offset + 1);
    const ic = index.getX(offset + 2);
    a.fromBufferAttribute(positions, ia);
    b.fromBufferAttribute(positions, ib);
    c.fromBufferAttribute(positions, ic);
    normal.subVectors(b, a).cross(edge.subVectors(c, a)).normalize();
    if (normal.y >= 0.7) {
      topIndices.push(ia, ib, ic);
    }
  }

  if (topIndices.length === 0) {
    throw new Error(`No se encontraron caras superiores transitables en ${name}.`);
  }

  const vertices = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i += 1) {
    vertices[i * 3] = positions.getX(i);
    vertices[i * 3 + 1] = positions.getY(i);
    vertices[i * 3 + 2] = positions.getZ(i);
  }

  return {
    name,
    vertices,
    indices: new Uint32Array(topIndices),
  };
}

function angularDistance(a: number, b: number) {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}

function reverseTriangleWinding(geometry: BufferGeometry) {
  const index = geometry.index;
  if (!index || index.count % 3 !== 0) {
    throw new Error('El collider del camino requiere una geometría indexada en triángulos.');
  }

  for (let offset = 0; offset < index.count; offset += 3) {
    const second = index.getX(offset + 1);
    index.setX(offset + 1, index.getX(offset + 2));
    index.setX(offset + 2, second);
  }
  index.needsUpdate = true;
}

function getPlatformBoundaryColliders() {
  const segments = 24;
  const step = (Math.PI * 2) / segments;
  const colliders: Array<{ key: string; position: [number, number, number]; rotation: [number, number, number]; args: [number, number, number] }> = [];

  for (const platform of SIMON_PLATFORM_BOUNDARIES) {
    const radius = platform.radius - 0.22;
    const gateHalfAngle = Math.asin(Math.min(0.95, (platform.openingWidth / 2 + 0.18) / radius));
    const segmentLength = radius * 2 * Math.sin(step / 2) + 0.08;

    for (let index = 0; index < segments; index += 1) {
      const angle = index * step;
      if (platform.openingWidth > 0 && angularDistance(angle, platform.openingAngle) < gateHalfAngle + step * 0.52) continue;
      colliders.push({
        key: `${platform.name}-${index}`,
        position: [platform.center[0] + Math.cos(angle) * radius, WALK_SURFACE_Y + 1.8, platform.center[2] + Math.sin(angle) * radius],
        rotation: [0, angle + Math.PI / 2, 0],
        args: [segmentLength / 2, 1.8, 0.18],
      });
    }
  }

  return colliders;
}

export default function WorldColliders() {
  const { rapier } = useRapier();
  const gltf = useSimonWorldModel();
  const surfaces = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    return WALKABLE_SURFACES.map(({ name, reverseWinding }): PreparedTrimesh => {
      const source = findSimonWorldNode(gltf.scene, name);
      if (!(source instanceof Mesh)) {
        throw new Error(`No se encontró la malla transitable requerida: ${name}`);
      }
      const geometry = source.geometry.clone();
      geometry.applyMatrix4(source.matrixWorld);
      if (name === 'SIMON / EXPERIENCE HUB | inset deck') {
        geometry.applyMatrix4(new Matrix4().makeTranslation(SIMON_SUITE_SHIFT_X, 0, 0));
      }
      if (reverseWinding) reverseTriangleWinding(geometry);
      return extractWalkableTopTrimesh(name, geometry);
    });
  }, [gltf.scene]);
  const simonSuiteBuildingSurfaces = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    return getSimonSuiteBuildingSurfaces(gltf.scene);
  }, [gltf.scene]);
  const pathObstacles = useMemo(() => {
    gltf.scene.updateMatrixWorld(true);
    return getPreparedPathObstacles(gltf.scene);
  }, [gltf.scene]);
  const perimeterColliders = useMemo(getPlatformBoundaryColliders, []);
  const bridgeSpecs = useMemo(getBridgeColliderSpecs, []);
  const skyportRoadRamp = useMemo(getSkyportRoadTransitionRamp, []);

  return (
    <>
      <RigidBody type="fixed" colliders={false} name="SIMON walkable surfaces">
        <CylinderCollider
          name="Skyport full circular landing support"
          args={[0.08, 5.45]}
          position={[SKYPORT_SHIFT_X, 9.455, 31 + SKYPORT_SHIFT_Z]}
          friction={0}
          restitution={0}
          collisionGroups={WORLD_COLLISION_GROUPS}
        />
        <CuboidCollider
          name="Skyport to road step transition ramp"
          args={skyportRoadRamp.args}
          position={skyportRoadRamp.position}
          rotation={skyportRoadRamp.rotation}
          friction={0}
          restitution={0}
          collisionGroups={WORLD_COLLISION_GROUPS}
        />
        {surfaces.map(({ name, vertices, indices }) => (
          <TrimeshCollider
            key={name}
            name={`${name} | collision mesh`}
            args={[vertices, indices, rapier.TriMeshFlags.FIX_INTERNAL_EDGES] as unknown as TrimeshArgs}
            friction={0}
            restitution={0}
            collisionGroups={WORLD_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>

      <RigidBody type="fixed" colliders={false} name="SIMON continuous bridge decks">
        {bridgeSpecs.map((bridge) => (
          <group key={bridge.key}>
            <CuboidCollider
              name={`${bridge.key} | deck`}
              args={bridge.deckHalfExtents}
              position={bridge.deckPosition}
              rotation={bridge.deckRotation}
              friction={0}
              restitution={0}
              collisionGroups={WORLD_COLLISION_GROUPS}
            />
            {bridge.guardPositions.map((position, side) => (
              <CuboidCollider
                key={`${bridge.key}-guard-${side}`}
                name={`${bridge.key} | side boundary ${side}`}
                args={bridge.guardHalfExtents}
                position={position}
                rotation={bridge.guardRotation}
                friction={0}
                restitution={0}
                collisionGroups={BOUNDARY_COLLISION_GROUPS}
              />
            ))}
          </group>
        ))}
      </RigidBody>

      <RigidBody type="fixed" colliders={false} name="SIMON path rail obstacles" collisionGroups={WORLD_COLLISION_GROUPS}>
        {pathObstacles.map((obstacle) => obstacle.kind === 'box' ? (
          <CuboidCollider
            key={obstacle.name}
            name={`${obstacle.name} | simplified collision`}
            args={obstacle.halfExtents}
            position={obstacle.position}
            friction={0}
            restitution={0}
            collisionGroups={WORLD_COLLISION_GROUPS}
          />
        ) : (
          <TrimeshCollider
            key={obstacle.name}
            name={`${obstacle.name} | collision mesh`}
            args={[obstacle.vertices, obstacle.indices]}
            friction={0}
            restitution={0}
            collisionGroups={WORLD_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>

      <RigidBody type="fixed" colliders={false} name="SIMON station buildings">
        {SIMON_STATIONS.map((station) => (
          <CuboidCollider
            key={station.id}
            args={station.buildingHalfExtents}
            position={station.buildingPosition}
            friction={0}
            restitution={0}
            collisionGroups={WORLD_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>

      <RigidBody type="fixed" colliders={false} name="SIMON Suite ground-floor building geometry">
        {simonSuiteBuildingSurfaces.map(({ name, vertices, indices }, index) => (
          <TrimeshCollider
            key={`${name}-${index}`}
            name={`${name} | SIMON Suite collision mesh`}
            args={[vertices, indices]}
            friction={0}
            restitution={0}
            collisionGroups={WORLD_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>

      <RigidBody type="fixed" colliders={false} name="SIMON invisible island boundaries">
        {perimeterColliders.map((collider) => (
          <CuboidCollider
            key={collider.key}
            args={collider.args}
            position={collider.position}
            rotation={collider.rotation}
            friction={0}
            restitution={0}
            collisionGroups={BOUNDARY_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>

      <RigidBody type="fixed" colliders={false} name="SIMON island tree trunks">
        {SIMON_TREE_TRUNK_POSITIONS.map(([x, z], index) => (
          <CylinderCollider
            key={`island-tree-${index}`}
            name={`SIMON island tree trunk ${index + 1}`}
            args={[0.925, 0.24]}
            position={[x, WALK_SURFACE_Y + 0.04 + 0.925, z]}
            friction={0}
            restitution={0}
            collisionGroups={WORLD_COLLISION_GROUPS}
          />
        ))}
      </RigidBody>
    </>
  );
}
