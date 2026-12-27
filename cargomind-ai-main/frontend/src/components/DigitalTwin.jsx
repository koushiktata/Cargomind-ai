import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Html, MeshDistortMaterial, Environment } from '@react-three/drei';

function ShippingContainer({ isAnomalous, vibration }) {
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
            <div className="bg-danger/20 backdrop-blur-md border border-danger text-white px-2 py-1 rounded text-[10px] font-mono whitespace-nowrap pulse-border">
              IMPACT DETECTED ({vibration}G)
            </div>
          </Html>
        </mesh>
      )}
    </group>
  );
}

export default function DigitalTwin({ isAnomalous = true, vibration }) {
  return (
    <div className="w-full h-64 relative rounded-xl overflow-hidden bg-gradient-to-b from-transparent to-white/5 border border-white/5">
      <div className="absolute top-4 left-4 z-10">
        <h4 className="text-sm font-bold text-white tracking-wider uppercase">3D Digital Twin</h4>
        <p className="text-xs text-textMuted">Live Spatial Telemetry</p>
      </div>
      
      <Canvas camera={{ position: [3, 2, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} />
        <Environment preset="city" />
        <ShippingContainer isAnomalous={isAnomalous} vibration={vibration} />
        <OrbitControls enableZoom={false} autoRotate={false} />
      </Canvas>
      
      {/* Decorative scanning line */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(59,130,246,0.05)_50%)] bg-[length:100%_4px] opacity-30 mix-blend-overlay"></div>
    </div>
  );
}
