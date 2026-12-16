import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
import type { CameraOrbitRef } from './controllerTypes';

interface PointerLockCameraInputProps {
  cameraOrbitRef: CameraOrbitRef;
  disabled?: boolean;
}

const POINTER_SENSITIVITY = 0.0034;
const ZOOM_SENSITIVITY = 0.004;
const MIN_PITCH = 0.12;
const MAX_PITCH = 1.05;
const MIN_DISTANCE = 3.6;
const MAX_DISTANCE = 8.8;

export default function PointerLockCameraInput({ cameraOrbitRef, disabled = false }: PointerLockCameraInputProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const activePointerId = useRef<number | null>(null);
  const lastPosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const stopDragging = (event?: PointerEvent) => {
      if (event && activePointerId.current !== event.pointerId) return;
      if (activePointerId.current !== null && canvas.hasPointerCapture(activePointerId.current)) {
        canvas.releasePointerCapture(activePointerId.current);
      }
      activePointerId.current = null;
      canvas.style.cursor = disabled ? '' : 'grab';
    };

    if (disabled) {
      stopDragging();
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      activePointerId.current = event.pointerId;
      lastPosition.current = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = 'grabbing';
      event.preventDefault();
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (activePointerId.current !== event.pointerId) return;
      const deltaX = event.clientX - lastPosition.current.x;
      const deltaY = event.clientY - lastPosition.current.y;
      lastPosition.current = { x: event.clientX, y: event.clientY };
      cameraOrbitRef.current.yaw -= deltaX * POINTER_SENSITIVITY;
      cameraOrbitRef.current.pitch = MathUtils.clamp(
        cameraOrbitRef.current.pitch - deltaY * POINTER_SENSITIVITY,
        MIN_PITCH,
        MAX_PITCH,
      );
      event.preventDefault();
    };
    const handleWheel = (event: WheelEvent) => {
      cameraOrbitRef.current.distance = MathUtils.clamp(
        cameraOrbitRef.current.distance + event.deltaY * ZOOM_SENSITIVITY,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
      event.preventDefault();
    };
    const handleBlur = () => stopDragging();

    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', stopDragging);
    canvas.addEventListener('pointercancel', stopDragging);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('blur', handleBlur);

    return () => {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', stopDragging);
      canvas.removeEventListener('pointercancel', stopDragging);
      canvas.removeEventListener('wheel', handleWheel);
      window.removeEventListener('blur', handleBlur);
      stopDragging();
      canvas.style.touchAction = '';
      canvas.style.cursor = '';
    };
  }, [cameraOrbitRef, canvas, disabled]);

  return null;
}
