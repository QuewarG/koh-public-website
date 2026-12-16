const stations = [
  { name: 'Ventas', color: '#27c5e8' },
  { name: 'Compras', color: '#4b91f5' },
  { name: 'Inventario', color: '#b9e8ff' },
];

interface StationLegendProps {
  mode?: 'preview' | 'immersive';
}

export default function StationLegend({ mode = 'immersive' }: StationLegendProps) {
  return (
    <ul className={`experience-station-legend experience-station-legend--${mode}`} aria-label="Estaciones del mundo SIMON">
      {stations.map((station) => (
        <li key={station.name}>
          <span className="station-legend-dot" style={{ backgroundColor: station.color }} />
          {station.name}
        </li>
      ))}
    </ul>
  );
}
