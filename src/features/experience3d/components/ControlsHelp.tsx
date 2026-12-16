interface ControlsHelpProps {
  visible: boolean;
}

export default function ControlsHelp({ visible }: ControlsHelpProps) {
  if (!visible) return null;

  return (
    <aside className="experience-controls-help" aria-label="Ayuda para desplazarse por la experiencia">
      <h2>¡Bienvenido! Así puedes explorar</h2>
      <p><kbd>WASD / flechas</kbd><span>Mover el avatar por el camino</span></p>
      <p><kbd>Ratón / táctil</kbd><span>Arrastrar para orientar la cámara; soltar para detener</span></p>
      <p><kbd>Espacio</kbd><span>Saltar</span></p>
      <p><kbd>E</kbd><span>Entrar a Ventas, Compras o Inventario al acercarte</span></p>
      <p><kbd>Volver a KOH</kbd><span>Salir de la experiencia inmersiva</span></p>
    </aside>
  );
}
