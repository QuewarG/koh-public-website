interface MainPathProps {
  stationPositions: number[];
}

export default function MainPath({ stationPositions }: MainPathProps) {
  return (
    <group>
      <mesh position={[0, -0.035, 1.8]} receiveShadow>
        <boxGeometry args={[33, 0.16, 3.2]} />
        <meshStandardMaterial color="#243d5a" roughness={0.68} metalness={0.12} />
      </mesh>

      {[-1.55, 1.55].map((z) => (
        <mesh key={z} position={[0, 0.055, 1.8 + z]}>
          <boxGeometry args={[33, 0.08, 0.12]} />
          <meshStandardMaterial color="#4b91f5" emissive="#1a559b" emissiveIntensity={0.45} />
        </mesh>
      ))}

      {Array.from({ length: 12 }, (_, index) => (
        <mesh key={index} position={[-14 + index * 2.55, 0.05, 1.8]}>
          <boxGeometry args={[0.95, 0.035, 0.12]} />
          <meshBasicMaterial color="#c9eeff" />
        </mesh>
      ))}

      {stationPositions.map((x) => (
        <mesh key={x} position={[x, -0.015, -0.95]} receiveShadow>
          <boxGeometry args={[1.45, 0.1, 4.55]} />
          <meshStandardMaterial color="#376389" roughness={0.72} />
        </mesh>
      ))}
    </group>
  );
}
