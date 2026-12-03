import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function HelixMesh({
  pointer,
  paused,
  isCentered,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  paused: boolean;
  isCentered: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  const { strandA, strandB, rungs, particles } = useMemo(() => {
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const rungData: Array<{
      pos: THREE.Vector3;
      quat: THREE.Quaternion;
      len: number;
      color: string;
    }> = [];

    const turns = 2.2;
    const steps = 42;
    const height = 5.4;
    const radius = 0.92;
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * height;
      const vA = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      const vB = new THREE.Vector3(
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius,
      );
      ptsA.push(vA);
      ptsB.push(vB);

      if (i % 2 === 0 && i > 0 && i < steps) {
        const dir = new THREE.Vector3().subVectors(vB, vA);
        const mid = new THREE.Vector3().addVectors(vA, vB).multiplyScalar(0.5);
        const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
        const palette = ['#A5B4FC', '#99F6E4', '#C4B5FD', '#67E8F9'];
        rungData.push({ pos: mid, quat, len: dir.length(), color: palette[i % palette.length] });
      }
    }

    const orbPts: Array<[number, number, number]> = Array.from({ length: 16 }, (_, idx) => {
      const a = (idx / 16) * Math.PI * 2;
      const r = 1.45 + (idx % 3) * 0.35;
      return [Math.cos(a) * r, ((idx % 7) - 3) * 0.72, Math.sin(a) * r * 0.6];
    });

    return {
      strandA: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 96, 0.11, 14, false),
      strandB: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 96, 0.11, 14, false),
      rungs: rungData,
      particles: orbPts,
    };
  }, []);

  useFrame((state, delta) => {
    if (paused || !groupRef.current) return;
    groupRef.current.rotation.y += delta * (isCentered ? 0.55 : 0.32);
    const targetTiltX = pointer.current.y * 0.22 + 0.14;
    const targetTiltZ = pointer.current.x * -0.18 - 0.34;
    groupRef.current.rotation.x += (targetTiltX - groupRef.current.rotation.x) * 0.06;
    groupRef.current.rotation.z += (targetTiltZ - groupRef.current.rotation.z) * 0.06;
    if (pulseRef.current) {
      pulseRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.15) * 2.1;
    }
  });

  return (
    <group ref={groupRef} scale={isCentered ? 1.15 : 1.0}>
      <mesh geometry={strandA}>
        <meshPhysicalMaterial color="#C7D2FE" emissive="#A5B4FC" emissiveIntensity={0.22} roughness={0.18} clearcoat={0.9} />
      </mesh>
      <mesh geometry={strandB}>
        <meshPhysicalMaterial color="#99F6E4" emissive="#5EEAD4" emissiveIntensity={0.2} roughness={0.18} clearcoat={0.9} />
      </mesh>
      {rungs.map((rung, idx) => (
        <mesh key={idx} position={rung.pos} quaternion={rung.quat}>
          <cylinderGeometry args={[0.045, 0.045, rung.len, 10]} />
          <meshStandardMaterial color={rung.color} emissive={rung.color} emissiveIntensity={0.35} roughness={0.25} />
        </mesh>
      ))}
      <mesh ref={pulseRef}>
        <torusGeometry args={[1.05, 0.025, 12, 48]} />
        <meshBasicMaterial color="#4F46E5" transparent opacity={0.35} />
      </mesh>
      {particles.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#A5B4FC' : '#5EEAD4'} emissive={i % 2 === 0 ? '#818CF8' : '#2DD4BF'} emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}
