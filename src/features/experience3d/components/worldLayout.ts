export type WorldPresentationMode = 'preview' | 'immersive';

export type StationId = 'ventas' | 'compras' | 'inventario';

export interface SimonStation {
  id: StationId;
  name: string;
  accent: string;
  position: [number, number, number];
  interactionPosition?: [number, number, number];
  buildingPosition: [number, number, number];
  buildingHalfExtents: [number, number, number];
}

// The Blender scene uses meters. glTF exports its Z-up coordinates as Three.js Y-up.
export const WALK_SURFACE_Y = 9.495;
// Move Skyport to the existing road's terminal tip without changing the road.
export const SKYPORT_SHIFT_X = 0;
export const SKYPORT_SHIFT_Z = 12;
export const SKYPORT_WELCOME_POSITION: [number, number, number] = [SKYPORT_SHIFT_X, 9.555, 31.2 + SKYPORT_SHIFT_Z];
// Move the central hub outward to create a longer, walkable approach bridge.
export const SIMON_SUITE_SHIFT_X = 15;
// The Skyport deck top is y=9.535. Start slightly above it so Rapier settles
// the capsule onto the landing collider after the world initializes.
export const SIMON_SPAWN_SURFACE_Y = 9.535;
export const SIMON_SPAWN_CLEARANCE = 0.18;
export const SIMON_SPAWN_POSITION: [number, number, number] = [
  SKYPORT_SHIFT_X,
  SIMON_SPAWN_SURFACE_Y + SIMON_SPAWN_CLEARANCE,
  34 + SKYPORT_SHIFT_Z,
];
// The imported avatar faces local +Z; a half-turn aligns it with world -Z at spawn.
export const SIMON_AVATAR_FORWARD_YAW = Math.PI;
// Scaled chibi stride (~0.76 m / 1.1667 s cycle) yields ~0.652 m/s at 1x playback.
export const SIMON_AVATAR_NATURAL_WALK_SPEED = 0.652;
export const SIMON_AVATAR_WALK_SPEED = 1.8;

// Rapier interaction group bit indices (used with @react-three/rapier interactionGroups).
export const COLLISION_GROUP_WORLD = 0;
export const COLLISION_GROUP_BOUNDARY = 1;
export const COLLISION_GROUP_PLAYER = 2;
export const COLLISION_GROUP_QUERY = 3;
export const WORLD_COLLISION_GROUPS = ((1 << COLLISION_GROUP_WORLD) << 16) | (1 << COLLISION_GROUP_PLAYER) | (1 << COLLISION_GROUP_QUERY);
export const BOUNDARY_COLLISION_GROUPS = ((1 << COLLISION_GROUP_BOUNDARY) << 16) | (1 << COLLISION_GROUP_PLAYER);
export const PLAYER_COLLISION_GROUPS = ((1 << COLLISION_GROUP_PLAYER) << 16) | (1 << COLLISION_GROUP_WORLD) | (1 << COLLISION_GROUP_BOUNDARY);
export const WORLD_QUERY_GROUPS = ((1 << COLLISION_GROUP_QUERY) << 16) | (1 << COLLISION_GROUP_WORLD);
export const SIMON_TREE_TRUNK_POSITIONS: [number, number][] = [
  [32.95, -3.6],
  [-8.4, -10.8],
  [17.8, -25.5],
];

// The Ventas bridge GLB is too long for its gap: it overlaps the station building.
// Scale only its longitudinal (X) axis and center its walkable deck between the
// Ventas platform opening and the S-curve road. The Blender source remains untouched.
export const VENTAS_BRIDGE_ADJUSTMENT = {
  nodeName: 'BRIDGE | sky trail to Ventas',
  meshNodeName: 'SM_bridge__0',
  centerZ: 15,
  sourceCenterX: -6.489426,
  targetCenterX: -2.55,
  lengthScale: 0.59,
  deckSourceStartX: -11.5,
  deckSourceEndX: -1.5,
  platformSurfaceY: 9.535,
  roadSurfaceY: 9.58,
  roadRailNodeName: 'SIMON | continuous S-curve sky trail | illuminated handrail.001',
  accessPostNames: [
    'SIMON | continuous S-curve sky trail | rail post.062',
    'SIMON | continuous S-curve sky trail | rail post.063',
  ],
  accessOpening: { minX: -0.5, maxX: 0.05, minZ: 13.65, maxZ: 16.1 },
} as const;

// Compras shares the Blender bridge mesh, with its own road-side rail opening.
export const COMPRAS_BRIDGE_ADJUSTMENT = {
  ...VENTAS_BRIDGE_ADJUSTMENT,
  nodeName: 'BRIDGE | sky trail to Compras',
  meshNodeName: 'SM_bridge__0.002',
  centerZ: -15,
  // Connect the platform edge (-5.6) to the nearest road rail (-2.1),
  // instead of extending across the road as the original Ventas adjustment does.
  targetCenterX: -3.85,
  lengthScale: 0.35,
  accessPostNames: [
    'SIMON | continuous S-curve sky trail | rail post.082',
    'SIMON | continuous S-curve sky trail | rail post.083',
  ],
  accessOpening: { minX: -2.85, maxX: -1.35, minZ: -16.35, maxZ: -14.25 },
} as const;

// Inventory bridge adjustment previously present before the latest partial rollback.
export const INVENTARIO_BRIDGE_ADJUSTMENT = {
  ...VENTAS_BRIDGE_ADJUSTMENT,
  nodeName: 'BRIDGE | sky trail to Inventario',
  meshNodeName: 'SM_bridge__0.003',
  centerZ: -30,
  sourceCenterX: 6.5,
  targetCenterX: 4.053,
  lengthScale: 0.2406,
  deckSourceStartX: 1.5,
  deckSourceEndX: 11.5,
  deckStartSurfaceY: 9.58,
  deckEndSurfaceY: 9.535,
  roadRailNodeName: 'SIMON | continuous S-curve sky trail | illuminated handrail',
  accessPostNames: [
    'SIMON | continuous S-curve sky trail | rail post.044',
    'SIMON | continuous S-curve sky trail | rail post.045',
  ],
  accessOpening: { minX: 2.1, maxX: 3.6, minZ: -31.5, maxZ: -28.5 },
} as const;

// Match the bridge span to the measured road opening and the farther hub platform edge.
export const SIMON_SUITE_BRIDGE_ADJUSTMENT = {
  ...VENTAS_BRIDGE_ADJUSTMENT,
  nodeName: 'BRIDGE | sky trail to SIMON',
  meshNodeName: 'SM_bridge__0.001',
  centerZ: 0,
  sourceCenterX: 6.565,
  targetCenterX: 10.702,
  lengthScale: 1.8343,
  deckSourceStartX: 1.55,
  deckSourceEndX: 11.58,
  deckStartSurfaceY: 9.58,
  deckEndSurfaceY: 9.535,
  roadRailNodeName: 'SIMON | continuous S-curve sky trail | illuminated handrail',
  accessPostNames: [],
  accessOpening: { minX: 1.0, maxX: 1.9, minZ: -1.5, maxZ: 1.5 },
} as const;

const VENTAS_BRIDGE_DECK_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [-11.5, 10.386], [-11, 10.275], [-10.5, 10.15], [-10, 10.013], [-9.5, 9.936],
  [-9, 9.87], [-8.5, 9.816], [-8, 9.773], [-7.5, 9.741], [-7, 9.721],
  [-6.5, 9.713], [-6, 9.711], [-5.5, 9.748], [-5, 9.774], [-4.5, 9.794],
  [-4, 9.83], [-3.5, 9.891], [-3, 9.975], [-2.5, 10.085], [-1.5, 10.286],
];
// Measured top-deck profile of the central bridge mesh in the GLB.
export const SIMON_SUITE_BRIDGE_DECK_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [1.55, 10.24], [2, 10.077], [2.5, 9.967], [3, 9.891],
  [3.5, 9.83], [4, 9.774], [4.5, 9.718], [5, 9.674], [5.5, 9.701],
  [6, 9.64], [6.5, 9.632], [7, 9.649], [7.5, 9.672], [8, 9.702],
  [8.5, 9.746], [9, 9.81], [9.5, 9.879], [10, 9.962], [10.5, 10.063],
  [11, 10.165], [11.5, 10.292], [11.58, 10.298],
];
export const INVENTARIO_BRIDGE_DECK_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [1.5, 10.386], [2, 10.275], [2.5, 10.15], [3, 10.013], [3.5, 9.936],
  [4, 9.87], [4.5, 9.816], [5, 9.773], [5.5, 9.741], [6, 9.721], [6.5, 9.713],
  [7, 9.711], [7.5, 9.747], [8, 9.774], [8.5, 9.794], [9, 9.83], [9.5, 9.891],
  [10, 9.975], [10.5, 10.085], [11, 10.15], [11.5, 10.286],
];

function sampleBridgeDeckY(sourceX: number, profile: ReadonlyArray<readonly [number, number]>) {
  const first = profile[0];
  const last = profile[profile.length - 1];
  if (sourceX <= first[0]) return first[1];
  if (sourceX >= last[0]) return last[1];

  for (let index = 0; index < profile.length - 1; index += 1) {
    const [x0, y0] = profile[index];
    const [x1, y1] = profile[index + 1];
    if (sourceX <= x1) return y0 + ((sourceX - x0) / (x1 - x0)) * (y1 - y0);
  }
  return last[1];
}

function transformBridgePoint(
  sourceX: number,
  sourceY: number,
  adjustment: typeof VENTAS_BRIDGE_ADJUSTMENT | typeof COMPRAS_BRIDGE_ADJUSTMENT | typeof INVENTARIO_BRIDGE_ADJUSTMENT | typeof SIMON_SUITE_BRIDGE_ADJUSTMENT,
  sourceDeckProfile = VENTAS_BRIDGE_DECK_PROFILE,
): [number, number] {
  const { sourceCenterX, targetCenterX, lengthScale, deckSourceStartX, deckSourceEndX, platformSurfaceY, roadSurfaceY } = adjustment;
  const x = targetCenterX + (sourceX - sourceCenterX) * lengthScale;
  const startX = targetCenterX + (deckSourceStartX - sourceCenterX) * lengthScale;
  const endX = targetCenterX + (deckSourceEndX - sourceCenterX) * lengthScale;
  const progress = Math.max(0, Math.min(1, (x - startX) / (endX - startX)));
  const startY = 'deckStartSurfaceY' in adjustment ? adjustment.deckStartSurfaceY : platformSurfaceY;
  const endY = 'deckEndSurfaceY' in adjustment ? adjustment.deckEndSurfaceY : roadSurfaceY;
  const targetDeckY = startY + progress * (endY - startY);
  return [x, sourceY + targetDeckY - sampleBridgeDeckY(sourceX, sourceDeckProfile)];
}

export function transformVentasBridgePoint(sourceX: number, sourceY: number): [number, number] {
  return transformBridgePoint(sourceX, sourceY, VENTAS_BRIDGE_ADJUSTMENT);
}

export function transformComprasBridgePoint(sourceX: number, sourceY: number): [number, number] {
  return transformBridgePoint(sourceX, sourceY, COMPRAS_BRIDGE_ADJUSTMENT);
}

export function transformInventarioBridgePoint(sourceX: number, sourceY: number): [number, number] {
  return transformBridgePoint(sourceX, sourceY, INVENTARIO_BRIDGE_ADJUSTMENT, INVENTARIO_BRIDGE_DECK_PROFILE);
}

export function transformSimonSuiteBridgePoint(sourceX: number, sourceY: number): [number, number] {
  return transformBridgePoint(sourceX, sourceY, SIMON_SUITE_BRIDGE_ADJUSTMENT, SIMON_SUITE_BRIDGE_DECK_PROFILE);
}

export function transformVentasBridgeDeckPoint(sourceX: number): [number, number] {
  return transformBridgePoint(sourceX, sampleBridgeDeckY(sourceX, VENTAS_BRIDGE_DECK_PROFILE), VENTAS_BRIDGE_ADJUSTMENT);
}

export function transformComprasBridgeDeckPoint(sourceX: number): [number, number] {
  return transformBridgePoint(sourceX, sampleBridgeDeckY(sourceX, VENTAS_BRIDGE_DECK_PROFILE), COMPRAS_BRIDGE_ADJUSTMENT);
}

export function transformInventarioBridgeDeckPoint(sourceX: number): [number, number] {
  return transformBridgePoint(
    sourceX,
    sampleBridgeDeckY(sourceX, INVENTARIO_BRIDGE_DECK_PROFILE),
    INVENTARIO_BRIDGE_ADJUSTMENT,
    INVENTARIO_BRIDGE_DECK_PROFILE,
  );
}

export function transformSimonSuiteBridgeDeckPoint(sourceX: number): [number, number] {
  return transformBridgePoint(
    sourceX,
    sampleBridgeDeckY(sourceX, SIMON_SUITE_BRIDGE_DECK_PROFILE),
    SIMON_SUITE_BRIDGE_ADJUSTMENT,
    SIMON_SUITE_BRIDGE_DECK_PROFILE,
  );
}

export interface BridgeDeckSpan {
  key: string;
  centerZ: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

function getBridgeDeckSpan(
  key: string,
  adjustment: typeof VENTAS_BRIDGE_ADJUSTMENT | typeof COMPRAS_BRIDGE_ADJUSTMENT | typeof INVENTARIO_BRIDGE_ADJUSTMENT | typeof SIMON_SUITE_BRIDGE_ADJUSTMENT,
): BridgeDeckSpan {
  const { sourceCenterX, targetCenterX, lengthScale, deckSourceStartX, deckSourceEndX, platformSurfaceY, roadSurfaceY, centerZ } = adjustment;
  return {
    key,
    centerZ,
    startX: targetCenterX + (deckSourceStartX - sourceCenterX) * lengthScale,
    startY: 'deckStartSurfaceY' in adjustment ? adjustment.deckStartSurfaceY : platformSurfaceY,
    endX: targetCenterX + (deckSourceEndX - sourceCenterX) * lengthScale,
    endY: 'deckEndSurfaceY' in adjustment ? adjustment.deckEndSurfaceY : roadSurfaceY,
  };
}

export const SIMON_BRIDGE_DECK_SPANS: readonly BridgeDeckSpan[] = [
  getBridgeDeckSpan('bridge-0-ventas', VENTAS_BRIDGE_ADJUSTMENT),
  getBridgeDeckSpan('bridge-1-simon-suite', SIMON_SUITE_BRIDGE_ADJUSTMENT),
  getBridgeDeckSpan('bridge-2-compras', COMPRAS_BRIDGE_ADJUSTMENT),
  getBridgeDeckSpan('bridge-3-inventario', INVENTARIO_BRIDGE_ADJUSTMENT),
];

export const SIMON_STATIONS: SimonStation[] = [
  {
    id: 'ventas',
    name: 'Ventas',
    accent: '#27c5e8',
    position: [-5.9, WALK_SURFACE_Y, 15],
    interactionPosition: [-5.9, WALK_SURFACE_Y, 15],
    buildingPosition: [-13, 11.83, 15],
    buildingHalfExtents: [6.6, 2.3, 4.25],
  },
  {
    id: 'compras',
    name: 'Compras',
    accent: '#4b91f5',
    position: [-8.8, WALK_SURFACE_Y, -15],
    interactionPosition: [-8.8, WALK_SURFACE_Y, -15],
    buildingPosition: [-13, 11.67, -15],
    // Includes the rotated storefront and ground-level raised plinth.
    buildingHalfExtents: [3.5, 2.13, 4.9],
  },
  {
    id: 'inventario',
    name: 'Inventario',
    accent: '#b9e8ff',
    position: [8.2, WALK_SURFACE_Y, -30],
    interactionPosition: [8.2, WALK_SURFACE_Y, -30],
    buildingPosition: [13, 11.29, -28.95],
    // Includes the rotated warehouse and ground-level logistics podium.
    buildingHalfExtents: [4.1, 1.76, 5.1],
  },
];

export const SIMON_PLATFORM_BOUNDARIES = [
  { name: 'Skyport', center: [SKYPORT_SHIFT_X, WALK_SURFACE_Y, 31 + SKYPORT_SHIFT_Z] as [number, number, number], radius: 5.45, openingAngle: -Math.PI / 2, openingWidth: 4.8 },
  { name: 'Ventas', center: [-13, WALK_SURFACE_Y, 15] as [number, number, number], radius: 7.65, openingAngle: 0, openingWidth: 2.8 },
  { name: 'SIMON Suite', center: [13 + SIMON_SUITE_SHIFT_X, WALK_SURFACE_Y, 0] as [number, number, number], radius: 8.1, openingAngle: Math.PI, openingWidth: 2.8 },
  { name: 'Compras', center: [-13, WALK_SURFACE_Y, -15] as [number, number, number], radius: 7.4, openingAngle: 0, openingWidth: 2.8 },
  { name: 'Inventario', center: [13, WALK_SURFACE_Y, -30] as [number, number, number], radius: 7.75, openingAngle: Math.PI, openingWidth: 2.8 },
];
