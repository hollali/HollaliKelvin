"use client";

import { Suspense } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";

export default function SelectedWorkScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 20], fov: 75 }}
      dpr={[1, Math.min(window.devicePixelRatio, 2)]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[10, 10, 10]} intensity={0.6} />
      <Suspense fallback={null}>
        <group rotation={[-Math.PI, 0, 0]} position={[0, -5, 0]}>
          <mesh
            geometry={new THREE.BoxGeometry(1, 1, 1)}
            material={new THREE.MeshStandardMaterial({ color: "#8b5cf6" })}
          />
          <mesh
            geometry={new THREE.BoxGeometry(1, 1, 1)}
            material={new THREE.MeshStandardMaterial({ color: "#a78bfa" })}
          />
        </group>
      </Suspense>
    </Canvas>
  );
}