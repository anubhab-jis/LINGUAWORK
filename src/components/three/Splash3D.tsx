import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type ShapeKind = 'ico' | 'box' | 'torus' | 'octa' | 'dodeca';

interface FloatingShape {
  kind: ShapeKind;
  color: string;
  target: [number, number, number];
}

const shapes: FloatingShape[] = [
  { kind: 'ico', color: '#2dd4bf', target: [-2.2, 1.4, 0] },
  { kind: 'box', color: '#f59e0b', target: [2.2, 1.4, 0] },
  { kind: 'torus', color: '#3b82f6', target: [-2.2, -1.4, 0] },
  { kind: 'octa', color: '#fbbf24', target: [2.2, -1.4, 0] },
  { kind: 'dodeca', color: '#22d3ee', target: [0, 0, 1.6] },
];

function Shape({ shape, delay }: { shape: FloatingShape; delay: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const startTime = useRef<number | null>(null);

  const geometry = useMemo(() => {
    switch (shape.kind) {
      case 'ico': return new THREE.IcosahedronGeometry(0.7, 1);
      case 'box': return new THREE.BoxGeometry(0.9, 0.9, 0.9);
      case 'torus': return new THREE.TorusGeometry(0.6, 0.18, 16, 100);
      case 'octa': return new THREE.OctahedronGeometry(0.7, 0);
      default: return new THREE.DodecahedronGeometry(0.65, 0);
    }
  }, [shape.kind]);

  useFrame((state) => {
    if (!ref.current) return;
    if (startTime.current === null) startTime.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - startTime.current - delay;
    const progress = Math.min(Math.max(elapsed / 2.5, 0), 1);
    const eased = 1 - Math.pow(1 - progress, 5);

    const [tx, ty, tz] = shape.target;
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, tx, 0.04 * eased);
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, ty, 0.04 * eased);
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, tz, 0.04 * eased);

    ref.current.rotation.x += 0.005;
    ref.current.rotation.y += 0.007;

    if (progress > 0.8) {
      ref.current.position.y += Math.sin(state.clock.elapsedTime * 1.2 + delay) * 0.004;
    }

    const mat = ref.current.material as THREE.MeshPhongMaterial;
    mat.opacity = eased;
  });

  return (
    <mesh
      ref={ref}
      position={[THREE.MathUtils.randFloat(-12, 12), THREE.MathUtils.randFloat(-12, 12), -10]}
      geometry={geometry}
    >
      <meshPhongMaterial
        color={shape.color}
        emissive={shape.color}
        emissiveIntensity={0.7}
        shininess={120}
        transparent
        opacity={0}
        flatShading={shape.kind === 'box' || shape.kind === 'octa'}
      />
    </mesh>
  );
}

function Particles() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 800;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 25;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 25;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 25;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] -= 0.02;
      if (arr[i + 1] < -12.5) arr[i + 1] = 12.5;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.rotation.y += delta * 0.05;
    const mat = ref.current.material as THREE.PointsMaterial;
    mat.opacity = Math.min(0.7, state.clock.elapsedTime / 3 * 0.7);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#38bdf8" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

export default function Splash3D() {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 75 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} color="#00d2ff" intensity={5} distance={30} />
      <pointLight position={[-5, -5, 2]} color="#4f46e5" intensity={4} distance={30} />
      {shapes.map((s, i) => <Shape key={i} shape={s} delay={i * 0.15} />)}
      <Particles />
    </Canvas>
  );
}
