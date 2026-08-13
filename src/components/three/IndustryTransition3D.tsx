import { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TransitionShape {
  color: string;
  geometry: 'box' | 'torus' | 'octa' | 'ico' | 'dodeca' | 'cone';
  target: [number, number, number];
  scale: number;
}

const industryShapes: Record<string, TransitionShape[]> = {
  construction: [
    { color: '#ffc35a', geometry: 'box', target: [-2, 1.2, 0], scale: 1.0 },
    { color: '#f59e0b', geometry: 'cone', target: [2, 1.2, 0], scale: 0.8 },
    { color: '#fbbf24', geometry: 'box', target: [-1.8, -1.4, 0.5], scale: 0.7 },
    { color: '#ffc35a', geometry: 'octa', target: [1.8, -1.4, 0.5], scale: 0.65 },
    { color: '#f59e0b', geometry: 'dodeca', target: [0, 0, 1.8], scale: 0.9 },
  ],
  healthcare: [
    { color: '#4fd4c2', geometry: 'ico', target: [-2, 1.2, 0], scale: 0.9 },
    { color: '#2dd4bf', geometry: 'torus', target: [2, 1.2, 0], scale: 0.8 },
    { color: '#4fd4c2', geometry: 'octa', target: [-1.8, -1.4, 0.5], scale: 0.7 },
    { color: '#2dd4bf', geometry: 'ico', target: [1.8, -1.4, 0.5], scale: 0.65 },
    { color: '#4fd4c2', geometry: 'dodeca', target: [0, 0, 1.8], scale: 0.85 },
  ],
  tech: [
    { color: '#61a9ff', geometry: 'box', target: [-2, 1.2, 0], scale: 0.85 },
    { color: '#3b82f6', geometry: 'octa', target: [2, 1.2, 0], scale: 0.8 },
    { color: '#61a9ff', geometry: 'ico', target: [-1.8, -1.4, 0.5], scale: 0.7 },
    { color: '#3b82f6', geometry: 'torus', target: [1.8, -1.4, 0.5], scale: 0.65 },
    { color: '#61a9ff', geometry: 'dodeca', target: [0, 0, 1.8], scale: 0.85 },
  ],
  finance: [
    { color: '#f5cb6a', geometry: 'dodeca', target: [-2, 1.2, 0], scale: 0.9 },
    { color: '#fbbf24', geometry: 'ico', target: [2, 1.2, 0], scale: 0.8 },
    { color: '#f5cb6a', geometry: 'octa', target: [-1.8, -1.4, 0.5], scale: 0.7 },
    { color: '#fbbf24', geometry: 'torus', target: [1.8, -1.4, 0.5], scale: 0.65 },
    { color: '#f5cb6a', geometry: 'box', target: [0, 0, 1.8], scale: 0.8 },
  ],
  logistics: [
    { color: '#57d8ec', geometry: 'box', target: [-2, 1.2, 0], scale: 0.9 },
    { color: '#22d3ee', geometry: 'torus', target: [2, 1.2, 0], scale: 0.8 },
    { color: '#57d8ec', geometry: 'cone', target: [-1.8, -1.4, 0.5], scale: 0.7 },
    { color: '#22d3ee', geometry: 'octa', target: [1.8, -1.4, 0.5], scale: 0.65 },
    { color: '#57d8ec', geometry: 'ico', target: [0, 0, 1.8], scale: 0.85 },
  ],
  hospitality: [
    { color: '#f4a4ad', geometry: 'ico', target: [-2, 1.2, 0], scale: 0.9 },
    { color: '#fb7185', geometry: 'torus', target: [2, 1.2, 0], scale: 0.8 },
    { color: '#f4a4ad', geometry: 'octa', target: [-1.8, -1.4, 0.5], scale: 0.7 },
    { color: '#fb7185', geometry: 'dodeca', target: [1.8, -1.4, 0.5], scale: 0.65 },
    { color: '#f4a4ad', geometry: 'box', target: [0, 0, 1.8], scale: 0.8 },
  ],
  law: [
    { color: '#9bb9d1', geometry: 'dodeca', target: [-2, 1.2, 0], scale: 0.9 },
    { color: '#6b8aaa', geometry: 'octa', target: [2, 1.2, 0], scale: 0.8 },
    { color: '#9bb9d1', geometry: 'ico', target: [-1.8, -1.4, 0.5], scale: 0.7 },
    { color: '#6b8aaa', geometry: 'box', target: [1.8, -1.4, 0.5], scale: 0.65 },
    { color: '#9bb9d1', geometry: 'torus', target: [0, 0, 1.8], scale: 0.85 },
  ],
};

function makeGeometry(kind: string): THREE.BufferGeometry {
  switch (kind) {
    case 'box': return new THREE.BoxGeometry(0.8, 0.8, 0.8);
    case 'torus': return new THREE.TorusGeometry(0.55, 0.16, 16, 80);
    case 'octa': return new THREE.OctahedronGeometry(0.65, 0);
    case 'ico': return new THREE.IcosahedronGeometry(0.6, 1);
    case 'cone': return new THREE.ConeGeometry(0.5, 0.9, 6);
    default: return new THREE.DodecahedronGeometry(0.6, 0);
  }
}

function TransitionShapeMesh({ shape, delay }: { shape: TransitionShape; delay: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const startTime = useRef<number | null>(null);
  const geometry = useMemo(() => makeGeometry(shape.geometry), [shape.geometry]);

  useEffect(() => {
    if (ref.current) {
      ref.current.position.set(0, 0, -12);
      ref.current.scale.setScalar(0);
    }
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    if (startTime.current === null) startTime.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - startTime.current - delay;
    const progress = Math.min(Math.max(elapsed / 0.9, 0), 1);
    const eased = 1 - Math.pow(1 - progress, 4);

    const [tx, ty, tz] = shape.target;
    ref.current.position.x = THREE.MathUtils.lerp(0, tx, eased);
    ref.current.position.y = THREE.MathUtils.lerp(0, ty, eased);
    ref.current.position.z = THREE.MathUtils.lerp(-12, tz, eased);
    ref.current.scale.setScalar(THREE.MathUtils.lerp(0, shape.scale, eased));

    ref.current.rotation.x += 0.015;
    ref.current.rotation.y += 0.02;

    if (progress >= 1) {
      ref.current.position.y += Math.sin(state.clock.elapsedTime * 1.5 + delay * 3) * 0.005;
    }

    const mat = ref.current.material as THREE.MeshPhongMaterial;
    mat.opacity = eased;
  });

  return (
    <mesh ref={ref} geometry={geometry}>
      <meshPhongMaterial
        color={shape.color}
        emissive={shape.color}
        emissiveIntensity={0.6}
        shininess={100}
        transparent
        opacity={0}
        flatShading={shape.geometry === 'box' || shape.geometry === 'octa' || shape.geometry === 'cone'}
      />
    </mesh>
  );
}

function TransitionParticles({ color }: { color: string }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 400;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.08;
    const mat = ref.current.material as THREE.PointsMaterial;
    mat.opacity = Math.min(0.6, state.clock.elapsedTime / 0.8 * 0.6);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color={color} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

interface IndustryTransition3DProps {
  industryId: string;
  color: string;
}

export default function IndustryTransition3D({ industryId, color }: IndustryTransition3DProps) {
  const shapes = industryShapes[industryId] ?? industryShapes.construction;

  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 75 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} color={color} intensity={6} distance={30} />
      <pointLight position={[-5, -5, 2]} color={color} intensity={3} distance={30} />
      {shapes.map((s, i) => (
        <TransitionShapeMesh key={i} shape={s} delay={i * 0.08} />
      ))}
      <TransitionParticles color={color} />
    </Canvas>
  );
}
