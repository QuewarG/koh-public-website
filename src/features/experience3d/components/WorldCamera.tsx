import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MOUSE, PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { WorldPresentationMode } from './worldLayout';

interface WorldCameraProps {
  mode: WorldPresentationMode;
}

const PREVIEW_TARGET_BOUNDS = {
  min: { x: -20, y: 8, z: -38 },
  max: { x: 32, y: 17, z: 38 },
};

export default function WorldCamera({ mode }: WorldCameraProps) {
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const domElement = useThree((state) => state.gl.domElement);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    if (mode !== 'preview' || !(camera instanceof PerspectiveCamera)) return undefined;

    const aspect = Math.max(width / Math.max(height, 1), 0.38);
    const fov = 40;
    // Start from the east-facing isometric angle in the approved reference:
    // the road reads diagonally across the frame instead of pointing into it.
    const yaw = 1.08;
    const elevation = 0.46;
    const target = { x: 8, y: 10, z: 0 };
    const worldWidth = PREVIEW_TARGET_BOUNDS.max.x - PREVIEW_TARGET_BOUNDS.min.x;
    const worldDepth = PREVIEW_TARGET_BOUNDS.max.z - PREVIEW_TARGET_BOUNDS.min.z;
    const worldHeight = PREVIEW_TARGET_BOUNDS.max.y - PREVIEW_TARGET_BOUNDS.min.y;
    const projectedWidth = worldWidth * Math.cos(yaw) + worldDepth * Math.sin(yaw);
    const projectedHeight = worldDepth * Math.sin(elevation) + worldHeight * Math.cos(elevation);
    const visibleSize = Math.max(projectedHeight, projectedWidth / aspect);
    const distance = Math.max(36, (visibleSize / (2 * Math.tan((fov * Math.PI) / 360))) * 1.12);

    camera.position.set(
      target.x + Math.sin(yaw) * distance * Math.cos(elevation),
      target.y + Math.sin(elevation) * distance,
      target.z + Math.cos(yaw) * distance * Math.cos(elevation),
    );
    camera.fov = fov;
    camera.lookAt(target.x, target.y, target.z);
    camera.updateProjectionMatrix();

    const controls = new OrbitControls(camera, domElement);
    controls.target.set(target.x, target.y, target.z);
    controls.enableDamping = true;
    controls.dampingFactor = 0.09;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = 1.28;
    controls.minDistance = Math.max(24, distance * 0.58);
    controls.maxDistance = distance * 1.45;
    controls.mouseButtons.LEFT = MOUSE.ROTATE;
    controls.mouseButtons.MIDDLE = MOUSE.DOLLY;
    controls.mouseButtons.RIGHT = MOUSE.PAN;

    const clampTarget = () => {
      const { target: viewTarget } = controls;
      viewTarget.x = Math.max(PREVIEW_TARGET_BOUNDS.min.x, Math.min(PREVIEW_TARGET_BOUNDS.max.x, viewTarget.x));
      viewTarget.y = Math.max(PREVIEW_TARGET_BOUNDS.min.y, Math.min(PREVIEW_TARGET_BOUNDS.max.y, viewTarget.y));
      viewTarget.z = Math.max(PREVIEW_TARGET_BOUNDS.min.z, Math.min(PREVIEW_TARGET_BOUNDS.max.z, viewTarget.z));
      invalidate();
    };
    const preventContextMenu = (event: MouseEvent) => event.preventDefault();
    controls.addEventListener('change', clampTarget);
    domElement.addEventListener('contextmenu', preventContextMenu);
    controlsRef.current = controls;
    controls.update();
    invalidate();

    return () => {
      controls.removeEventListener('change', clampTarget);
      domElement.removeEventListener('contextmenu', preventContextMenu);
      controls.dispose();
      if (controlsRef.current === controls) controlsRef.current = null;
    };
  }, [camera, domElement, height, invalidate, mode, width]);

  useFrame(() => {
    controlsRef.current?.update();
  });

  return null;
}
