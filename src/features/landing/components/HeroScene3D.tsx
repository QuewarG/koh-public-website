import { ArrowRight } from 'lucide-react';
import SimonWorldCanvas from '../../experience3d/components/SimonWorldCanvas';
import '../../experience3d/styles/experience.css';

interface HeroScene3DProps {
  onStartExperience: () => void;
  onWorldReady: () => void;
  onWorldError: (error: Error) => void;
}

export default function HeroScene3D({ onStartExperience, onWorldReady, onWorldError }: HeroScene3DProps) {
  return (
    <>
      <SimonWorldCanvas
        mode="preview"
        className="hero-scene-canvas"
        onWorldReady={onWorldReady}
        onWorldError={onWorldError}
      />
      <button className="hero-world-start" type="button" onClick={onStartExperience}>
        Comenzar experiencia <ArrowRight size={16} aria-hidden="true" />
      </button>
    </>
  );
}
