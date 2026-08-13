import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Badge({ color, accent }: { color: string; accent: string }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = t * 0.6;
    group.current.position.y = Math.sin(t * 1.2) * 0.08;
    if (ring.current) ring.current.rotation.z = t * 0.3;
  });

  return (
    <group ref={group}>
      <mesh>
        <cylinderGeometry args={[1.1, 1.1, 0.22, 64]} />
        <meshStandardMaterial color={color} metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.35, 0.05, 24, 120]} />
        <meshStandardMaterial color={accent} metalness={0.9} roughness={0.2} emissive={accent} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.04, 64]} />
        <meshStandardMaterial color={accent} metalness={0.7} roughness={0.3} emissive={accent} emissiveIntensity={0.15} />
      </mesh>
    </group>
  );
}

function Confetti() {
  const ref = useRef<THREE.Points>(null);
  const positions = useRef<Float32Array | null>(null);

  const count = 180;
  const pos = (() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 8 + 4;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return arr;
  })();

  useFrame(() => {
    if (!ref.current) return;
    if (!positions.current) positions.current = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < positions.current.length; i += 3) {
      positions.current[i + 1] -= 0.04;
      if (positions.current[i + 1] < -4) positions.current[i + 1] = 4;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.12} color="#fbbf24" transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}

export default function BadgeReveal({ color, accent, mobile }: { color: string; accent: string; mobile: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0, 4], fov: 50 }} dpr={[1, mobile ? 1 : 2]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} color={accent} intensity={3} distance={20} />
      <Badge color={color} accent={accent} />
      {!mobile && <Confetti />}
    </Canvas>
  );
}
