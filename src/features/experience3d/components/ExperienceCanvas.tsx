import SimonWorldCanvas from './SimonWorldCanvas';
import type { StationId } from './SimonWorld';

interface ExperienceCanvasProps {
  activeStationId: StationId | null;
  selectedStationId: StationId | null;
  onActiveStationChange: (stationId: StationId | null) => void;
  onStationSelected: (stationId: StationId) => void;
  onWelcomeTriggered: () => void;
  onWorldReady: () => void;
  onWorldError: (error: Error) => void;
}

export default function ExperienceCanvas(props: ExperienceCanvasProps) {
  return <SimonWorldCanvas mode="immersive" className="experience-canvas" {...props} />;
}
