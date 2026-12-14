"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, useGLTF, useTexture } from "@react-three/drei";
import { useInView } from "./useInView";
import {
  SRGBColorSpace,
  type Group,
  type Material,
  type Mesh,
  type Texture,
} from "three";

function HackerRoom() {
  const { nodes, materials } = useGLTF("/3d/hacker-room.glb") as unknown as {
    nodes: Record<string, Mesh>;
    materials: Record<string, Material>;
  };
  const screenTexture = useTexture("/3d/screen.webp");
  const monitorTexture = useTexture("/3d/monitor.webp");
  const group = useRef<Group>(null);

  useEffect(() => {
    [screenTexture, monitorTexture].forEach((texture: Texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.needsUpdate = true;
    });
  }, [screenTexture, monitorTexture]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.02;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.3}>
      <group
        ref={group}
        position={[0.25, -5.5, 0]}
        rotation={[0.1, -Math.PI, 0]}
        scale={0.065}
        dispose={null}
      >
        <mesh
          geometry={nodes.screen_screens_0.geometry}
          material={materials.screens}
        >
          <meshMatcapMaterial map={screenTexture} />
        </mesh>
        <mesh
          geometry={nodes.screen_glass_glass_0.geometry}
          material={materials.glass}
        />
        <mesh
          geometry={nodes.table_table_mat_0_1.geometry}
          material={materials.table_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_2.geometry}
          material={materials.computer_mat}
        >
          <meshMatcapMaterial map={monitorTexture} />
        </mesh>
        <mesh
          geometry={nodes.table_table_mat_0_3.geometry}
          material={materials.server_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_4.geometry}
          material={materials.vhsPlayer_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_5.geometry}
          material={materials.stand_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_6.geometry}
          material={materials.mat_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_7.geometry}
          material={materials.arm_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_8.geometry}
          material={materials.tv_mat}
        >
          <meshMatcapMaterial map={monitorTexture} />
        </mesh>
        <mesh
          geometry={nodes.table_table_mat_0_9.geometry}
          material={materials.cables_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_10.geometry}
          material={materials.props_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_11.geometry}
          material={materials.ground_mat}
        />
        <mesh
          geometry={nodes.table_table_mat_0_12.geometry}
          material={materials.key_mat}
        />
      </group>
    </Float>
  );
}

export default function DesktopScene() {
  const [error, setError] = useState<string | null>(null);
  const { ref, inView } = useInView<HTMLDivElement>();

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl") || canvas.getContext("webgl2");
      if (!context) {
        setError("WebGL not available");
      }
    } catch {
      setError("WebGL context creation failed");
    }
  }, []);

  if (error) {
    return (
      <div className="terminal-card p-8 text-center text-gray-400">
        <h3 className="text-xl mb-4">3D Scene Unavailable</h3>
        <p className="mb-4">{error}</p>
        <p className="text-sm">
          WebGL could not be initialized. This may be due to browser restrictions,
          sandboxed environments, or hardware limitations.
        </p>
      </div>
    );
  }

  return (
    <div ref={ref} className="h-full w-full">
      <Canvas
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0, 20], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: "low-power" }}
      >
        <ambientLight intensity={1} />
        <directionalLight position={[10, 10, 10]} intensity={0.5} />
        <Suspense fallback={null}>
          <HackerRoom />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/3d/hacker-room.glb");
