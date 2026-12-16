import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { PressedKeysRef } from './controllerTypes';

interface KeyboardInputProps {
  pressedKeysRef: PressedKeysRef;
}

const movementCodes = new Set([
  'KeyW', 'ArrowUp', 'KeyS', 'ArrowDown',
  'KeyA', 'ArrowLeft', 'KeyD', 'ArrowRight', 'Space',
]);
const interactionCodes = new Set(['KeyE']);

function isEditableTarget(target: EventTarget | null) {
  return target instanceof HTMLElement
    && (target.isContentEditable || Boolean(target.closest('input, textarea, select, [contenteditable="true"]')));
}

export default function KeyboardInput({ pressedKeysRef }: KeyboardInputProps) {
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const clearKeys = () => pressedKeysRef.current.clear();
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((!movementCodes.has(event.code) && !interactionCodes.has(event.code)) || isEditableTarget(event.target)) return;
      pressedKeysRef.current.add(event.code);
      if (event.code.startsWith('Arrow') || interactionCodes.has(event.code) || event.code === 'Space') event.preventDefault();
    };
    const handleKeyUp = (event: KeyboardEvent) => pressedKeysRef.current.delete(event.code);
    const handleVisibilityChange = () => {
      if (document.hidden) clearKeys();
    };
    const handlePointerLockChange = () => {
      if (document.pointerLockElement !== canvas) clearKeys();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    return () => {
      clearKeys();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, [canvas, pressedKeysRef]);

  return null;
}
