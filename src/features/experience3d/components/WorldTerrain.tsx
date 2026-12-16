const gridLines = Array.from({ length: 17 }, (_, index) => index - 8);

export default function WorldTerrain() {
  return (
    <group>
      <mesh position={[0, -0.42, 0]} receiveShadow>
        <boxGeometry args={[38, 0.5, 28]} />
        <meshStandardMaterial color="#10253b" roughness={0.86} />
      </mesh>

      {gridLines.map((line) => (
        <group key={line}>
          <mesh position={[line * 2.2, -0.155, 0]}>
            <boxGeometry args={[0.025, 0.012, 26]} />
            <meshBasicMaterial color="#326087" transparent opacity={0.38} />
          </mesh>
          <mesh position={[0, -0.155, line * 1.6]}>
            <boxGeometry args={[37, 0.012, 0.025]} />
            <meshBasicMaterial color="#326087" transparent opacity={0.38} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, -0.12, -13.65]}>
        <boxGeometry args={[37.4, 0.08, 0.12]} />
        <meshStandardMaterial color="#267dd6" emissive="#124a83" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, -0.12, 13.65]}>
        <boxGeometry args={[37.4, 0.08, 0.12]} />
        <meshStandardMaterial color="#267dd6" emissive="#124a83" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}
