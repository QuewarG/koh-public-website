import { Matrix4, Vector3 } from 'three';
import type { BufferGeometry } from 'three';
import type { COMPRAS_BRIDGE_ADJUSTMENT, INVENTARIO_BRIDGE_ADJUSTMENT, SIMON_SUITE_BRIDGE_ADJUSTMENT, VENTAS_BRIDGE_ADJUSTMENT } from './worldLayout';

type BridgeAccessOpening =
  | typeof VENTAS_BRIDGE_ADJUSTMENT.accessOpening
  | typeof COMPRAS_BRIDGE_ADJUSTMENT.accessOpening
  | typeof INVENTARIO_BRIDGE_ADJUSTMENT.accessOpening
  | typeof SIMON_SUITE_BRIDGE_ADJUSTMENT.accessOpening;

/** Removes only the road-side rail triangles that cross the Ventas bridge entrance. */
export function trimBridgeAccessRail(source: BufferGeometry, opening: BridgeAccessOpening, worldMatrix = new Matrix4()) {
  const geometry = source.index ? source.clone() : source.toNonIndexed();
  if (!geometry.index) {
    geometry.setIndex(Array.from({ length: geometry.getAttribute('position').count }, (_, index) => index));
  }

  const index = geometry.index;
  const positions = geometry.getAttribute('position');
  if (!index || index.count % 3 !== 0) throw new Error('La baranda del acceso a Ventas no contiene triangulos validos.');

  const { minX, maxX, minZ, maxZ } = opening;
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const keptIndices: number[] = [];
  let removedTriangles = 0;

  for (let offset = 0; offset < index.count; offset += 3) {
    const ia = index.getX(offset);
    const ib = index.getX(offset + 1);
    const ic = index.getX(offset + 2);
    a.fromBufferAttribute(positions, ia).applyMatrix4(worldMatrix);
    b.fromBufferAttribute(positions, ib).applyMatrix4(worldMatrix);
    c.fromBufferAttribute(positions, ic).applyMatrix4(worldMatrix);
    const centerX = (a.x + b.x + c.x) / 3;
    const centerZ = (a.z + b.z + c.z) / 3;
    const crossesOpening = centerX >= minX && centerX <= maxX && centerZ >= minZ && centerZ <= maxZ;
    if (crossesOpening) {
      removedTriangles += 1;
      continue;
    }
    keptIndices.push(ia, ib, ic);
  }

  if (removedTriangles === 0) throw new Error('La malla de baranda no intersecta la abertura configurada del puente.');
  geometry.setIndex(keptIndices);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}
