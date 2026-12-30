'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import type { Group } from 'three';

export interface Pin {
  name: string;
  lat: number;
  lng: number;
}

function latLngToVec3(
  lat: number,
  lng: number,
  radius: number,
): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

function GlobePin({ lat, lng, name, radius }: Pin & { radius: number }) {
  const [hovered, setHovered] = useState(false);
  const position = latLngToVec3(lat, lng, radius);

  return (
    <group position={position}>
      <mesh
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial
          color="#ff5a5f"
          emissive="#ff5a5f"
          emissiveIntensity={hovered ? 2 : 1}
        />
      </mesh>
      {hovered && (
        <Html distanceFactor={6} style={{ pointerEvents: 'none' }}>
          <div className="rounded-lg bg-surface border border-border px-3 py-1.5 text-sm text-foreground whitespace-nowrap shadow-lg">
            {name}
          </div>
        </Html>
      )}
    </group>
  );
}

function Globe({ pins }: { pins: Pin[] }) {
  const groupRef = useRef<Group>(null);
  const texture = useTexture('/models/earth-texture.jpg');

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  const radius = 2;

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.7}
          metalness={0.1}
        />
      </mesh>
      {pins.map((pin, i) => (
        <GlobePin key={i} {...pin} radius={radius + 0.05} />
      ))}
    </group>
  );
}

export default function GlobeScene({ pins }: { pins: Pin[] }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 45, near: 0.1, far: 100, position: [0, 0, 6] }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <Globe pins={pins} />
    </Canvas>
  );
}
