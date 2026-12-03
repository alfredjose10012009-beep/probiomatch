import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function BacterialRodModel({ paused }: { paused: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (paused || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.25;
  });

  const piliAngles = [0.2, 1.0, 1.8, 2.7, 3.6, 4.5, 5.4];
  return (
    <group ref={groupRef} rotation={[0.25, 0.4, -0.35]}>
      <mesh>
        <capsuleGeometry args={[0.95, 2.2, 24, 32]} />
        <meshPhysicalMaterial color="#CFFAFE" emissive="#A5B4FC" emissiveIntensity={0.14} roughness={0.15} transmission={0.55} thickness={0.8} transparent opacity={0.78} />
      </mesh>
      <mesh scale={0.86}>
        <capsuleGeometry args={[0.9, 2.1, 18, 24]} />
        <meshStandardMaterial color="#C4B5FD" transparent opacity={0.35} roughness={0.3} />
      </mesh>
      <mesh rotation={[0.4, 0.2, 0.8]}>
        <torusKnotGeometry args={[0.42, 0.08, 64, 12, 2, 3]} />
        <meshStandardMaterial color="#4F46E5" emissive="#6366F1" emissiveIntensity={0.35} />
      </mesh>
      {piliAngles.map((ang, i) => (
        <mesh key={ang} position={[Math.cos(ang) * 1.15, (i - 3) * 0.35, Math.sin(ang) * 1.15]} rotation={[0, -ang, Math.PI / 2.2]}>
          <cylinderGeometry args={[0.025, 0.015, 0.65, 8]} />
          <meshStandardMaterial color="#14B8A6" emissive="#2DD4BF" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export function YeastBuddingModel({ paused }: { paused: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (paused || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.22;
  });

  return (
    <group ref={groupRef} rotation={[0.2, 0.3, -0.15]}>
      <mesh scale={[1.15, 1.38, 1.15]}>
        <sphereGeometry args={[1.05, 32, 32]} />
        <meshPhysicalMaterial color="#EDE9FE" emissive="#A78BFA" emissiveIntensity={0.15} roughness={0.2} transparent opacity={0.78} clearcoat={0.8} />
      </mesh>
      <mesh position={[0, -0.15, 0.1]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial color="#4F46E5" emissive="#818CF8" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.92, 1.12, 0.15]} scale={[0.92, 1.05, 0.92]}>
        <sphereGeometry args={[0.58, 28, 28]} />
        <meshPhysicalMaterial color="#CCFBF1" emissive="#5EEAD4" emissiveIntensity={0.2} roughness={0.22} transparent opacity={0.82} />
      </mesh>
    </group>
  );
}
