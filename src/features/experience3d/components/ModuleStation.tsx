interface ModuleStationProps {
  id: string;
  name: string;
  accent: string;
  position: [number, number, number];
  style: 'tower' | 'portal' | 'gable';
  isActive?: boolean;
}

export default function ModuleStation({ id, name, accent, position, style, isActive = false }: ModuleStationProps) {
  return (
    <group name={`Estación ${name}`} userData={{ stationId: id }} position={position}>
      {isActive && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.13, 0]}>
          <torusGeometry args={[3.05, 0.055, 8, 48]} />
          <meshBasicMaterial color={accent} transparent opacity={0.85} />
        </mesh>
      )}
      <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[5, 0.24, 4.8]} />
        <meshStandardMaterial color="#1b3551" roughness={0.7} />
      </mesh>

      <mesh position={[0, 1.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.25, 3.2, 3.65]} />
        <meshStandardMaterial color="#dceafa" metalness={0.08} roughness={0.48} />
      </mesh>

      <mesh position={[0, 1.8, 1.84]}>
        <boxGeometry args={[3.5, 2.38, 0.09]} />
        <meshStandardMaterial color="#173a5d" metalness={0.2} roughness={0.3} />
      </mesh>

      {[-1.16, 1.16].map((x) => (
        <mesh key={x} position={[x, 1.8, 1.92]}>
          <boxGeometry args={[0.72, 1.65, 0.06]} />
          <meshStandardMaterial color="#75cdec" metalness={0.12} roughness={0.3} />
        </mesh>
      ))}

      <mesh position={[0, 1.12, 1.95]}>
        <boxGeometry args={[0.92, 1.7, 0.08]} />
        <meshStandardMaterial color="#0b2038" roughness={0.42} />
      </mesh>

      <mesh position={[0, 3.38, 0]} castShadow>
        <boxGeometry args={[4.8, 0.22, 4.1]} />
        <meshStandardMaterial color={accent} metalness={0.2} roughness={0.38} />
      </mesh>

      <mesh position={[0, 3.08, 1.98]}>
        <boxGeometry args={[2.9, 0.46, 0.16]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.18} roughness={0.38} />
      </mesh>

      {style === 'tower' && (
        <mesh position={[0, 4.05, 0]} castShadow>
          <boxGeometry args={[1.15, 1.1, 1.2]} />
          <meshStandardMaterial color={accent} metalness={0.18} roughness={0.36} />
        </mesh>
      )}

      {style === 'portal' && (
        <group>
          {[-1.55, 1.55].map((x) => (
            <mesh key={x} position={[x, 1.65, 2.12]} castShadow>
              <boxGeometry args={[0.22, 3.0, 0.28]} />
              <meshStandardMaterial color={accent} metalness={0.24} roughness={0.34} />
            </mesh>
          ))}
          <mesh position={[0, 3.18, 2.12]}>
            <boxGeometry args={[3.3, 0.22, 0.28]} />
            <meshStandardMaterial color={accent} metalness={0.24} roughness={0.34} />
          </mesh>
        </group>
      )}

      {style === 'gable' && (
        <mesh position={[0, 4.03, 0]} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[2.45, 1.15, 4]} />
          <meshStandardMaterial color={accent} metalness={0.16} roughness={0.4} />
        </mesh>
      )}
    </group>
  );
}
