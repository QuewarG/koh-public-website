import { useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { Box3, CanvasTexture, ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, PropertyBinding, Quaternion, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import type { Material, Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import {
  COMPRAS_BRIDGE_ADJUSTMENT,
  INVENTARIO_BRIDGE_ADJUSTMENT,
  SIMON_SUITE_BRIDGE_ADJUSTMENT,
  SIMON_SUITE_SHIFT_X,
  SKYPORT_SHIFT_X,
  SKYPORT_SHIFT_Z,
  SKYPORT_WELCOME_POSITION,
  SIMON_TREE_TRUNK_POSITIONS,
  transformComprasBridgePoint,
  transformInventarioBridgePoint,
  transformSimonSuiteBridgePoint,
  transformVentasBridgePoint,
  VENTAS_BRIDGE_ADJUSTMENT,
  WALK_SURFACE_Y,
} from './worldLayout';
import { trimBridgeAccessRail } from './ventasBridgeGeometry';
import EnergyPath from '../components/effects/EnergyPath';
import IslandFresnel from '../components/effects/IslandFresnel';
import WelcomePulse from '../components/effects/WelcomePulse';

function seatBridgeOnConnectedSurfaces(bridge: Object3D, transformPoint: typeof transformVentasBridgePoint) {
  bridge.updateMatrixWorld(true);
  const vertex = new Vector3();

  bridge.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry = node.geometry.clone();
    const positions = node.geometry.getAttribute('position');
    const originalWorldMatrix = node.matrixWorld.clone();
    const inverseWorldMatrix = originalWorldMatrix.clone().invert();

    for (let index = 0; index < positions.count; index += 1) {
      vertex.fromBufferAttribute(positions, index).applyMatrix4(originalWorldMatrix);
      const [x, y] = transformPoint(vertex.x, vertex.y);
      vertex.set(x, y, vertex.z).applyMatrix4(inverseWorldMatrix);
      positions.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }

    positions.needsUpdate = true;
    node.geometry.computeVertexNormals();
    node.geometry.computeBoundingBox();
    node.geometry.computeBoundingSphere();
  });

  bridge.updateMatrixWorld(true);
}

function faceComprasEntranceToBridge(scene: Object3D) {
  const pivotX = -13;
  const pivotZ = -15;
  const normalizedPrefix = PropertyBinding.sanitizeNodeName('COMPRAS |');
  const worldYaw = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2);
  let rotatedParts = 0;
  scene.traverse((node) => {
    if (!node.name.startsWith('COMPRAS |') && !node.name.startsWith(normalizedPrefix)) return;
    if (node.parent !== scene) {
      throw new Error(`La pieza ${node.name} ya no es una malla raíz; revisar el giro de Compras.`);
    }
    const offset = new Vector3(node.position.x - pivotX, 0, node.position.z - pivotZ)
      .applyAxisAngle(new Vector3(0, 1, 0), Math.PI / 2);
    node.position.x = pivotX + offset.x;
    node.position.z = pivotZ + offset.z;
    node.quaternion.premultiply(worldYaw);
    rotatedParts += 1;
  });
  if (rotatedParts === 0) throw new Error('No se encontraron piezas visuales de Compras para orientar su entrada al puente.');

  const marketSign = findSimonWorldNode(scene, 'COMPRAS | sign');
  if (!marketSign) throw new Error('No se encontro el rotulo SIMON MARKET de Compras.');
  // Place the wordmark above the east-facing entrance, instead of leaving it floating
  // beyond the roof edge after the station rotation.
  marketSign.position.set(-10.32, 14.05, -15);
}

function faceInventarioEntranceToBridge(scene: Object3D) {
  const pivotX = 13;
  const pivotZ = -30;
  const normalizedPrefix = PropertyBinding.sanitizeNodeName('INVENTARIO |');
  const worldYaw = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -Math.PI / 2);
  let rotatedParts = 0;
  scene.traverse((node) => {
    if (!node.name.startsWith('INVENTARIO |') && !node.name.startsWith(normalizedPrefix)) return;
    if (node.parent !== scene) throw new Error(`La pieza ${node.name} ya no es una malla raíz; revisar el giro de Inventario.`);
    const offset = new Vector3(node.position.x - pivotX, 0, node.position.z - pivotZ)
      .applyAxisAngle(new Vector3(0, 1, 0), -Math.PI / 2);
    node.position.x = pivotX + offset.x;
    node.position.z = pivotZ + offset.z + 1.05;
    node.quaternion.premultiply(worldYaw);
    rotatedParts += 1;
  });
  if (rotatedParts === 0) throw new Error('No se encontraron piezas visuales de Inventario para orientar su entrada al puente.');

  const inventorySign = findSimonWorldNode(scene, 'INVENTARIO | sign');
  if (!inventorySign) throw new Error('No se encontro el rotulo de Inventario.');
  inventorySign.position.set(9.64, 13.85, -30);
}

function faceVentasEntranceToBridge(building: Object3D) {
  const angle = Math.PI / 2;
  const pivotX = -13;
  const pivotZ = 15;
  const offset = new Vector3(building.position.x - pivotX, 0, building.position.z - pivotZ)
    .applyAxisAngle(new Vector3(0, 1, 0), angle);
  building.position.x = pivotX + offset.x;
  building.position.z = pivotZ + offset.z;
  building.rotation.y += angle;
}

function createWelcomeFloorLabel() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No se pudo crear el rótulo de bienvenida del Skyport.');

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '800 150px Arial, sans-serif';
  context.shadowColor = '#20e4ff';
  context.shadowBlur = 54;
  context.fillStyle = '#f2feff';
  context.fillText('BIENVENIDO', canvas.width / 2, canvas.height / 2);
  context.shadowBlur = 0;
  context.lineWidth = 7;
  context.strokeStyle = 'rgba(31, 220, 255, 1)';
  context.strokeText('BIENVENIDO', canvas.width / 2, canvas.height / 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const label = new Mesh(
    new PlaneGeometry(8.2, 2.05),
    new MeshBasicMaterial({ map: texture, transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false }),
  );
  label.name = 'Skyport illuminated BIENVENIDO floor label';
  label.rotation.x = -Math.PI / 2;
  label.position.set(...SKYPORT_WELCOME_POSITION);
  label.renderOrder = 2;
  label.frustumCulled = false;
  return label;
}

function illuminateSkyport(scene: Object3D) {
  const emissiveDetails = [
    { name: 'KOH / ARRIVAL SKYPORT | inset deck', color: '#073344', intensity: 0.5 },
    { name: 'KOH / ARRIVAL SKYPORT | luminous ring', color: '#ffd17a', intensity: 2 },
    { name: 'KOH / ARRIVAL SKYPORT | perimeter light', color: '#24ddff', intensity: 2.8 },
  ];

  emissiveDetails.forEach(({ name, color, intensity }) => {
    const node = findSimonWorldNode(scene, name);
    if (!(node instanceof Mesh)) throw new Error(`No se encontro la pieza luminosa de Skyport: ${name}`);
    const addEmission = (material: Material) => {
      if (!(material instanceof MeshStandardMaterial)) return material;
      const glowingMaterial = material.clone();
      glowingMaterial.emissive.set(color);
      glowingMaterial.emissiveIntensity = intensity;
      return glowingMaterial;
    };
    node.material = Array.isArray(node.material)
      ? node.material.map(addEmission)
      : addEmission(node.material);
  });

  const platformLight = new PointLight('#32dfff', 16, 13, 2);
  platformLight.name = 'Skyport cyan platform glow';
  platformLight.position.set(SKYPORT_SHIFT_X, 10.5, 31 + SKYPORT_SHIFT_Z);
  scene.add(platformLight);
}

function positionSimonSuiteAndItsBridge(scene: Object3D) {
  const hubPrefix = PropertyBinding.sanitizeNodeName('SIMON / EXPERIENCE HUB |');
  let shiftedHubParts = 0;
  scene.children.forEach((node) => {
    if (node.name.startsWith(hubPrefix) || node.name.startsWith('SIMON / EXPERIENCE HUB |')) {
      node.position.x += SIMON_SUITE_SHIFT_X;
      shiftedHubParts += 1;
    }
  });

  const scienceCentre = findSimonWorldNode(scene, 'SIMON | Science Centre landmark');
  if (!scienceCentre || scienceCentre.parent !== scene) {
    throw new Error('No se encontro el edificio principal de SIMON SUITE para desplazar la isla.');
  }
  scienceCentre.position.x += SIMON_SUITE_SHIFT_X;
  shiftedHubParts += 1;
  if (shiftedHubParts < 5) throw new Error('No se encontraron las piezas principales de la isla SIMON SUITE.');

  const bridge = findSimonWorldNode(scene, SIMON_SUITE_BRIDGE_ADJUSTMENT.nodeName);
  if (!bridge) throw new Error(`No se encontro el puente de SIMON SUITE: ${SIMON_SUITE_BRIDGE_ADJUSTMENT.nodeName}`);
  seatBridgeOnConnectedSurfaces(bridge, transformSimonSuiteBridgePoint);
}

function positionSkyportIsland(scene: Object3D) {
  const skyportPrefix = PropertyBinding.sanitizeNodeName('KOH / ARRIVAL SKYPORT |');
  let movedParts = 0;
  scene.children.forEach((node) => {
    if (!node.name.startsWith(skyportPrefix)) return;
    node.position.x += SKYPORT_SHIFT_X;
    node.position.z += SKYPORT_SHIFT_Z;
    movedParts += 1;
  });
  if (movedParts < 8) throw new Error('No se encontraron todas las piezas de la isla Skyport para conectarla con el extremo del camino.');
}

function placeIslandDecoration(scene: Object3D, object: Object3D, x: number, z: number, scale: number) {
  scene.updateMatrixWorld(true);
  scene.attach(object);
  object.scale.multiplyScalar(scale);
  object.updateMatrixWorld(true);

  const bounds = new Box3().setFromObject(object);
  const center = bounds.getCenter(new Vector3());
  object.position.x += x - center.x;
  object.position.z += z - center.z;
  object.position.y += WALK_SURFACE_Y + 0.04 - bounds.min.y;
  object.updateMatrixWorld(true);
}

function createUprightIslandTree(x: number, z: number) {
  const tree = new Group();
  tree.name = 'SIMON Suite upright decorative tree';
  tree.position.set(x, WALK_SURFACE_Y + 0.04, z);

  const trunk = new Mesh(
    new CylinderGeometry(0.14, 0.24, 1.85, 10),
    new MeshStandardMaterial({ color: '#76502f', roughness: 0.88 }),
  );
  trunk.name = 'SIMON Suite tree trunk';
  trunk.position.y = 0.92;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const foliageMaterial = new MeshStandardMaterial({ color: '#4f963f', roughness: 0.82 });
  const foliage = [
    { position: [0, 2.15, 0] as [number, number, number], scale: [0.78, 0.86, 0.74] as [number, number, number] },
    { position: [-0.48, 1.92, 0.08] as [number, number, number], scale: [0.58, 0.62, 0.6] as [number, number, number] },
    { position: [0.43, 2.02, -0.06] as [number, number, number], scale: [0.6, 0.67, 0.58] as [number, number, number] },
  ];
  foliage.forEach(({ position, scale }, index) => {
    const canopy = new Mesh(
      index === 0 ? new SphereGeometry(1, 14, 12) : new ConeGeometry(0.78, 1.3, 10),
      foliageMaterial,
    );
    canopy.name = `SIMON Suite tree foliage ${index + 1}`;
    canopy.position.set(...position);
    canopy.scale.set(...scale);
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    tree.add(canopy);
  });
  return tree;
}

interface IslandDecorationLayout {
  group: string;
  gem: string;
  rocks: string;
  importedTree: string;
  gemPosition: [number, number];
  rockPositions: [[number, number], [number, number]];
  treePosition: [number, number];
}

function organizeIslandLandscaping(scene: Object3D, layout: IslandDecorationLayout) {
  const garden = findSimonWorldNode(scene, layout.group);
  const gem = findSimonWorldNode(scene, layout.gem);
  const rocks = findSimonWorldNode(scene, layout.rocks);
  const importedLandscape = findSimonWorldNode(scene, layout.importedTree);
  if (!garden || !gem || !rocks || !importedLandscape) {
    throw new Error(`No se encontraron todas las piezas decorativas de ${layout.group}.`);
  }

  // Remove the black square and the imported sideways tree assembly. Place the
  // crystal and two stone accents at separate deck corners; use an upright tree.
  placeIslandDecoration(scene, gem, ...layout.gemPosition, 0.82);
  placeIslandDecoration(scene, rocks, ...layout.rockPositions[0], 0.28);
  const secondRock = rocks.clone(true);
  scene.add(secondRock);
  placeIslandDecoration(scene, secondRock, ...layout.rockPositions[1], 0.22 / 0.28);
  garden.parent?.remove(garden);

  const tree = createUprightIslandTree(...layout.treePosition);
  scene.add(tree);
}

const ISLAND_DECORATION_LAYOUTS: IslandDecorationLayout[] = [
  {
    group: 'Landscape | Magic Tree | instance 2',
    gem: 'GEM_LP.001',
    rocks: 'KAMIEN_LP.001',
    importedTree: 'Sketchfab_model.009',
    gemPosition: [22.5, 4.0],
    rockPositions: [[33.0, 4.0], [22.5, -4.0]],
    treePosition: SIMON_TREE_TRUNK_POSITIONS[0],
  },
  {
    group: 'Landscape | Magic Tree | instance 3',
    gem: 'GEM_LP.002',
    rocks: 'KAMIEN_LP.002',
    importedTree: 'Sketchfab_model.010',
    gemPosition: [-17.6, -19.2],
    rockPositions: [[-8.4, -19.2], [-17.6, -10.8]],
    treePosition: SIMON_TREE_TRUNK_POSITIONS[1],
  },
  {
    group: 'Landscape | Magic Tree | instance 4',
    gem: 'GEM_LP.003',
    rocks: 'KAMIEN_LP.003',
    importedTree: 'Sketchfab_model.011',
    gemPosition: [8.2, -34.5],
    rockPositions: [[17.8, -34.5], [8.2, -25.5]],
    treePosition: SIMON_TREE_TRUNK_POSITIONS[2],
  },
];

function removeRoadPostsInsideOpening(scene: Object3D) {
  const openings = [SIMON_SUITE_BRIDGE_ADJUSTMENT.accessOpening];
  const posts: Object3D[] = [];
  scene.updateMatrixWorld(true);
  scene.traverse((node) => {
    if (!node.name.includes('rail post')) return;
    const position = node.getWorldPosition(new Vector3());
    if (openings.some(({ minX, maxX, minZ, maxZ }) => position.x >= minX && position.x <= maxX && position.z >= minZ && position.z <= maxZ)) posts.push(node);
  });
  posts.forEach((post) => post.parent?.remove(post));
}

export const SIMON_WORLD_MODEL_URL = `${import.meta.env.BASE_URL}models/simon-world.glb`;
export const SIMON_AVATAR_NODE = 'Avatar | chibi business visitor';

export function preloadSimonWorldModel() {
  useLoader.preload(GLTFLoader, SIMON_WORLD_MODEL_URL);
}

export function clearSimonWorldModelCache() {
  useLoader.clear(GLTFLoader, SIMON_WORLD_MODEL_URL);
}

export function findSimonWorldNode(root: Object3D, blenderName: string) {
  // GLTFLoader applies PropertyBinding.sanitizeNodeName to node names.
  const loaderName = PropertyBinding.sanitizeNodeName(blenderName);
  return root.getObjectByName(loaderName) ?? root.getObjectByName(blenderName) ?? null;
}

export function useSimonWorldModel() {
  return useLoader(GLTFLoader, SIMON_WORLD_MODEL_URL);
}

export default function SimonWorldModel({ onReady }: { onReady?: () => void }) {
  const readyRef = useRef(false);
  const gltf = useSimonWorldModel();
  const sourceScene = gltf.scene ?? gltf.scenes?.[0];
  const scene = useMemo(() => {
    if (!sourceScene) {
      throw new Error(`El archivo ${SIMON_WORLD_MODEL_URL} se cargó, pero no contiene una escena GLTF.`);
    }

    const copy = cloneSkeleton(sourceScene);
    const embeddedAvatar = findSimonWorldNode(copy, SIMON_AVATAR_NODE);
    embeddedAvatar?.parent?.remove(embeddedAvatar);
    [
      'KOH / ARRIVAL SKYPORT | title',
      'KOH / ARRIVAL SKYPORT | wayfinding plaque',
      'KOH / ARRIVAL SKYPORT | plaque accent',
    ].forEach((name) => {
      const obsoleteBarrier = findSimonWorldNode(copy, name);
      obsoleteBarrier?.parent?.remove(obsoleteBarrier);
    });
    positionSkyportIsland(copy);
    copy.add(createWelcomeFloorLabel());
    positionSimonSuiteAndItsBridge(copy);
    ISLAND_DECORATION_LAYOUTS.forEach((layout) => organizeIslandLandscaping(copy, layout));
    const ventasBridge = findSimonWorldNode(copy, VENTAS_BRIDGE_ADJUSTMENT.nodeName);
    if (!ventasBridge) throw new Error(`No se encontro el puente de Ventas: ${VENTAS_BRIDGE_ADJUSTMENT.nodeName}`);
    seatBridgeOnConnectedSurfaces(ventasBridge, transformVentasBridgePoint);
    const comprasBridge = findSimonWorldNode(copy, COMPRAS_BRIDGE_ADJUSTMENT.nodeName);
    if (!comprasBridge) throw new Error(`No se encontro el puente de Compras: ${COMPRAS_BRIDGE_ADJUSTMENT.nodeName}`);
    seatBridgeOnConnectedSurfaces(comprasBridge, transformComprasBridgePoint);
    const inventarioBridge = findSimonWorldNode(copy, INVENTARIO_BRIDGE_ADJUSTMENT.nodeName);
    if (!inventarioBridge) throw new Error(`No se encontro el puente de Inventario: ${INVENTARIO_BRIDGE_ADJUSTMENT.nodeName}`);
    seatBridgeOnConnectedSurfaces(inventarioBridge, transformInventarioBridgePoint);
    const salesBuilding = findSimonWorldNode(copy, 'VENTAS | Downtown landmark');
    if (!salesBuilding) throw new Error('No se encontro el edificio de Ventas en el GLB.');
    faceVentasEntranceToBridge(salesBuilding);
    faceComprasEntranceToBridge(copy);
    faceInventarioEntranceToBridge(copy);
    copy.updateMatrixWorld(true);
    const westRoadRail = findSimonWorldNode(copy, VENTAS_BRIDGE_ADJUSTMENT.roadRailNodeName);
    if (!(westRoadRail instanceof Mesh)) throw new Error('No se encontro la baranda oeste del camino SIMON.');
    westRoadRail.geometry = trimBridgeAccessRail(westRoadRail.geometry, VENTAS_BRIDGE_ADJUSTMENT.accessOpening, westRoadRail.matrixWorld);
    westRoadRail.geometry = trimBridgeAccessRail(westRoadRail.geometry, COMPRAS_BRIDGE_ADJUSTMENT.accessOpening, westRoadRail.matrixWorld);
    const eastRoadRail = findSimonWorldNode(copy, INVENTARIO_BRIDGE_ADJUSTMENT.roadRailNodeName);
    if (!(eastRoadRail instanceof Mesh)) throw new Error('No se encontro la baranda este del camino SIMON.');
    eastRoadRail.geometry = trimBridgeAccessRail(eastRoadRail.geometry, INVENTARIO_BRIDGE_ADJUSTMENT.accessOpening, eastRoadRail.matrixWorld);
    eastRoadRail.geometry = trimBridgeAccessRail(eastRoadRail.geometry, SIMON_SUITE_BRIDGE_ADJUSTMENT.accessOpening, eastRoadRail.matrixWorld);
    removeRoadPostsInsideOpening(copy);
    [...VENTAS_BRIDGE_ADJUSTMENT.accessPostNames, ...COMPRAS_BRIDGE_ADJUSTMENT.accessPostNames, ...INVENTARIO_BRIDGE_ADJUSTMENT.accessPostNames].forEach((name) => {
      const post = findSimonWorldNode(copy, name);
      post?.parent?.remove(post);
    });
    const importedLights: Object3D[] = [];
    const bounds = new Box3();
    const size = new Vector3();
    const inventoryShadowCasters = new Set([
      PropertyBinding.sanitizeNodeName('INVENTARIO | warehouse body'),
      PropertyBinding.sanitizeNodeName('INVENTARIO | dark roof'),
    ]);
    const excludedShadowCasters = /(?:light|marker|line|inlay|plaque|title|sign|mullion|solar|guidance|handrail|rail post|window|glass|ribbon)/i;
    copy.traverse((node) => {
      if ('isLight' in node && node.isLight) importedLights.push(node);
      if (!(node instanceof Mesh)) return;
      node.receiveShadow = true;
      if (inventoryShadowCasters.has(node.name)) {
        node.castShadow = true;
        return;
      }
      if (excludedShadowCasters.test(node.name)) {
        node.castShadow = false;
        return;
      }
      bounds.setFromObject(node);
      bounds.getSize(size);

      const largestDimension = Math.max(size.x, size.y, size.z);
      node.castShadow = largestDimension >= 0.75;
    });
    importedLights.forEach((light) => light.parent?.remove(light));
    illuminateSkyport(copy);
    return copy;
  }, [sourceScene]);

  useFrame(() => {
    if (readyRef.current) return;
    readyRef.current = true;
    onReady?.();
  });

  return (
    <>
      <primitive object={scene} dispose={null} />
      <EnergyPath scene={scene} />
      <IslandFresnel scene={scene} />
      <WelcomePulse />
    </>
  );
}
