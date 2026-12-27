import { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, MeshDistortMaterial, Environment } from '@react-three/drei';

function ShippingContainer({ isAnomalous, label }) {
  const meshRef = useRef();
  
  // Slowly rotate the container to show off the 3D aspect
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Main Container Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4, 1.5, 1.5]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Container Ribs / Details */}
      {[...Array(8)].map((_, i) => (
        <mesh key={i} position={[-1.75 + i * 0.5, 0, 0.76]}>
          <boxGeometry args={[0.1, 1.5, 0.05]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
      ))}
      {[...Array(8)].map((_, i) => (
        <mesh key={`back-${i}`} position={[-1.75 + i * 0.5, 0, -0.76]}>
          <boxGeometry args={[0.1, 1.5, 0.05]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
      ))}

      {/* Damage / Anomaly Indicator */}
      {isAnomalous && (
        <mesh position={[1.2, 0.2, 0.76]}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <MeshDistortMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={2} distort={0.5} speed={5} />
          <Html position={[0, 0.5, 0]} center>
            <div className="bg-danger/20 backdrop-blur-md border border-danger text-white px-2 py-1 rounded text-[10px] font-mono uppercase whitespace-nowrap pulse-border">
              {label}
            </div>
          </Html>
        </mesh>
      )}
    </group>
  );
}

export default function DigitalTwin({ isAnomalous = true, label }) {
  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden bg-gradient-to-b from-transparent to-white/5 border border-white/5">
      
      <Canvas camera={{ position: [3, 2, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} />
        {/* Its own boundary: otherwise loading the lighting hides the whole page and drops the 3D context */}
        <Suspense fallback={null}>
          <Environment preset="city" />
        </Suspense>
        <ShippingContainer isAnomalous={isAnomalous} label={label} />
        <OrbitControls enableZoom={false} autoRotate={false} />
      </Canvas>
      
      {/* Decorative scanning line */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(59,130,246,0.05)_50%)] bg-[length:100%_4px] opacity-30 mix-blend-overlay"></div>
    </div>
  );
}
