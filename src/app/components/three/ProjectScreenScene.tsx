"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { useInView } from "./useInView";
import {
  SRGBColorSpace,
  type Group,
  type Material,
  type Mesh,
  type Texture,
} from "three";

interface ProjectScreenSceneProps {
  images: string[];
  activeIndex: number;
}

function Monitor({ images, activeIndex }: ProjectScreenSceneProps) {
  const { nodes, materials } = useGLTF("/3d/computer.glb") as unknown as {
    nodes: Record<string, Mesh>;
    materials: Record<string, Material>;
  };
  const textures = useTexture(images) as unknown as Texture[];
  const group = useRef<Group>(null);

  useEffect(() => {
    textures.forEach((texture) => {
      texture.colorSpace = SRGBColorSpace;
    });
  }, [textures]);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y =
        -0.1 + Math.sin(state.clock.elapsedTime * 0.4) * 0.12;
    }
  });

  const activeTexture = textures[activeIndex % textures.length];

  return (
    <group ref={group} scale={2} position={[0, -3, 0]} dispose={null}>
      <mesh
        geometry={nodes["monitor-screen"].geometry}
        material={nodes["monitor-screen"].material}
        position={[0.127, 1.831, 0.511]}
        rotation={[1.571, -0.005, 0.031]}
        scale={[0.661, 0.608, 0.401]}
      >
        <meshBasicMaterial map={activeTexture} toneMapped={false} />
      </mesh>
      <group
        position={[0.266, 1.132, 0.051]}
        rotation={[0, -0.033, 0]}
        scale={[0.042, 0.045, 0.045]}
      >
        <mesh
          geometry={nodes["Monitor-B-_computer_0_1"].geometry}
          material={materials.computer}
        />
        <mesh
          geometry={nodes["Monitor-B-_computer_0_2"].geometry}
          material={materials.base__0}
        />
        <mesh
          geometry={nodes["Monitor-B-_computer_0_3"].geometry}
          material={materials.Material_36}
        />
        <mesh
          geometry={nodes["Monitor-B-_computer_0_4"].geometry}
          material={materials.Material_35}
        />
        <mesh
          geometry={nodes["Monitor-B-_computer_0_5"].geometry}
          material={materials.Material_34}
        />
        <mesh
          geometry={nodes["Monitor-B-_computer_0_6"].geometry}
          material={materials.keys}
        />
        <mesh
          geometry={nodes["Monitor-B-_computer_0_7"].geometry}
          material={materials.keys2}
        />
        <mesh
          geometry={nodes["Monitor-B-_computer_0_8"].geometry}
          material={materials.Material_37}
        />
      </group>
    </group>
  );
}

export default function ProjectScreenScene(props: ProjectScreenSceneProps) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className="h-full w-full">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: "low-power" }}
        camera={{ position: [0, 0.5, 5], fov: 45 }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[10, 10, 5]} intensity={0.8} />
        <Suspense fallback={null}>
          <Monitor {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/3d/computer.glb");
