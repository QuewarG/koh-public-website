import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { SIMON_SUITE_SHIFT_X, WALK_SURFACE_Y, WORLD_COLLISION_GROUPS } from './worldLayout';

const productColors = ['#19b9e6', '#5c91fa', '#e5f7ff', '#e9ad4c', '#8ed9bf'];

function DisplayRack({ z, rotation = 0 }: { z: number; rotation?: number }) {
  return (
    <group position={[14.7, WALK_SURFACE_Y + 0.04, z]} rotation-y={rotation}>
      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 1.8, 0.12]} />
        <meshStandardMaterial color="#102b43" metalness={0.35} roughness={0.48} />
      </mesh>
      {[0.42, 0.94, 1.46].map((height, level) => (
        <group key={height}>
          <mesh position={[0, height, 0.34]} castShadow receiveShadow>
            <boxGeometry args={[3.65, 0.09, 0.72]} />
            <meshStandardMaterial color="#dcebf4" metalness={0.18} roughness={0.4} />
          </mesh>
          {Array.from({ length: 5 }, (_, index) => (
            <mesh
              key={`${level}-${index}`}
              position={[-1.35 + index * 0.67, height + 0.22, 0.3]}
              castShadow
            >
              <boxGeometry args={[0.38, 0.34, 0.36]} />
              <meshStandardMaterial color={productColors[(index + level * 2) % productColors.length]} roughness={0.38} />
            </mesh>
          ))}
        </group>
      ))}
      {[-1.68, 1.68].map((x) => (
        <mesh key={x} position={[x, 0.92, 0.36]} castShadow>
          <boxGeometry args={[0.12, 1.84, 0.16]} />
          <meshStandardMaterial color="#8ba9b9" metalness={0.55} roughness={0.3} />
        </mesh>
      ))}
      <CuboidCollider
        name={`SIMON Suite display rack ${z} collision`}
        args={[1.83, 0.92, 0.36]}
        position={[0, 0.92, 0.3]}
        friction={0.8}
      />
    </group>
  );
}

export default function SimonSuiteShowroom() {
  return (
    <RigidBody type="fixed" colliders={false} collisionGroups={WORLD_COLLISION_GROUPS} name="SIMON Suite showroom collision body">
      <group position={[SIMON_SUITE_SHIFT_X, 0, 0]} name="SIMON SUITE showroom interior">
        {/* Open, illuminated threshold aligned with the bridge-facing side of the hub. */}
        <group position={[8.92, WALK_SURFACE_Y, 0]}>
        {[-1.35, 1.35].map((z) => (
          <group key={z}>
            <mesh position={[0, 1.15, z]} castShadow>
              <boxGeometry args={[0.16, 2.3, 0.16]} />
              <meshStandardMaterial color="#70dff3" metalness={0.35} roughness={0.25} emissive="#16829c" emissiveIntensity={0.22} />
            </mesh>
            <CuboidCollider name={`SIMON Suite entrance frame post ${z}`} args={[0.08, 1.15, 0.08]} position={[0, 1.15, z]} />
          </group>
        ))}
        <mesh position={[0, 2.28, 0]} castShadow>
          <boxGeometry args={[0.16, 0.16, 2.86]} />
          <meshStandardMaterial color="#70dff3" metalness={0.35} roughness={0.25} emissive="#16829c" emissiveIntensity={0.22} />
        </mesh>
        <CuboidCollider name="SIMON Suite entrance frame header" args={[0.08, 0.08, 1.43]} position={[0, 2.28, 0]} />
        </group>

        {/* Two product aisles leave a wide, direct route from the entrance. */}
        <DisplayRack z={-2.5} />
        <DisplayRack z={2.5} rotation={Math.PI} />

        <group position={[16.2, WALK_SURFACE_Y + 0.04, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.15, 1.1, 2.8]} />
          <meshStandardMaterial color="#0d3150" metalness={0.42} roughness={0.36} />
        </mesh>
        <mesh position={[-0.02, 1.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 0.12, 2.95]} />
          <meshStandardMaterial color="#e5f7ff" metalness={0.25} roughness={0.3} emissive="#256e8b" emissiveIntensity={0.12} />
        </mesh>
        <mesh position={[-0.62, 1.48, 0]}>
          <boxGeometry args={[0.05, 0.48, 2.5]} />
          <meshStandardMaterial color="#28c5e8" emissive="#28c5e8" emissiveIntensity={0.35} />
        </mesh>
        <CuboidCollider name="SIMON Suite checkout counter" args={[0.66, 0.6, 1.48]} position={[-0.02, 0.6, 0]} friction={0.8} />
        <CuboidCollider name="SIMON Suite checkout display" args={[0.03, 0.24, 1.25]} position={[-0.62, 1.48, 0]} />
        </group>

        <group position={[13.1, 12.1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.78, 4.2]} />
          <meshStandardMaterial color="#102a43" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[-0.09, 0, 0]}>
          <boxGeometry args={[0.035, 0.53, 3.45]} />
          <meshStandardMaterial color="#a5eafa" emissive="#54c9ed" emissiveIntensity={0.6} />
        </mesh>
        <CuboidCollider name="SIMON Suite interior wall display" args={[0.08, 0.39, 2.1]} />
        <CuboidCollider name="SIMON Suite interior wall display light" args={[0.018, 0.265, 1.725]} position={[-0.09, 0, 0]} />
        </group>
      </group>
    </RigidBody>
  );
}
