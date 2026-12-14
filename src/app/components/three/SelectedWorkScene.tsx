"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, OrbitControls } from "@react-three/drei";
import {
  MathUtils,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Material,
  type Mesh,
  type Texture,
} from "three";
import { useGLTF } from "@react-three/drei";
import { useInView } from "./useInView";

interface SelectedWorkSceneProps {
  images?: string[];
  imageInterval?: number;
  paused?: boolean;
}

const textureCache = new Map<string, Texture>();
const loader = new TextureLoader();

function loadTexture(url: string): Promise<Texture> {
  const cached = textureCache.get(url);
  if (cached) return Promise.resolve(cached);
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.flipY = false;
        texture.needsUpdate = true;
        textureCache.set(url, texture);
        resolve(texture);
      },
      undefined,
      reject
    );
  });
}

function useImageTextures(urls: string[]): Texture[] {
  const key = urls.join("|");
  const urlsRef = useRef(urls);
  urlsRef.current = urls;
  const [textures, setTextures] = useState<Texture[]>(() =>
    urls.map((url) => textureCache.get(url)).filter((t): t is Texture => !!t)
  );

  useEffect(() => {
    let cancelled = false;
    Promise.all(urlsRef.current.map(loadTexture))
      .then((loaded) => {
        if (!cancelled) setTextures(loaded);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [key]);

  return textures;
}

function Computer({ texture }: { texture?: Texture }) {
  const { nodes, materials } = useGLTF("/3d/computer.glb") as unknown as {
    nodes: Record<string, Mesh>;
    materials: Record<string, Material>;
  };
  const group = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    const target = Math.sin(state.clock.elapsedTime * 0.4) * 0.1;
    group.current.rotation.y = MathUtils.damp(
      group.current.rotation.y,
      target,
      3,
      delta
    );
  });

  return (
    <group ref={group} dispose={null}>
      <mesh
        name="monitor-screen"
        geometry={nodes["monitor-screen"].geometry}
        position={[0.127, 1.831, 0.511]}
        rotation={[1.571, -0.005, 0.031]}
        scale={[0.661, 0.608, 0.401]}
      >
        {texture ? (
          <meshBasicMaterial key="tex" map={texture} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="empty" color="#0a0a0a" />
        )}
      </mesh>
      <group
        name="Monitor-B-_computer_0"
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

function ImageScreen({
  images,
  imageInterval,
  paused,
}: {
  images: string[];
  imageInterval: number;
  paused?: boolean;
}) {
  const textures = useImageTextures(images);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [textures]);

  useEffect(() => {
    if (paused || textures.length < 2) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % textures.length);
    }, imageInterval);
    return () => clearInterval(timer);
  }, [paused, textures.length, imageInterval]);

  return <Computer texture={textures[index % Math.max(textures.length, 1)]} />;
}

export default function SelectedWorkScene({
  images = ["/3d/screen.webp"],
  imageInterval = 3000,
  paused = false,
}: SelectedWorkSceneProps) {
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

  const safeImages = images.length > 0 ? images : ["/3d/screen.webp"];

  return (
    <div ref={ref} className="h-full w-full">
    <Canvas
      frameloop={inView ? "always" : "never"}
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: "low-power" }}
    >
      <ambientLight intensity={Math.PI} />
      <directionalLight position={[10, 10, 5]} />
      <Center>
        <group scale={2.7} position={[0, -3, 0]} rotation={[0, -0.1, 0]}>
          <ImageScreen images={safeImages} imageInterval={imageInterval} paused={paused} />
        </group>
      </Center>
      <OrbitControls
        maxPolarAngle={Math.PI / 2}
        enableZoom={false}
        enablePan={false}
      />
    </Canvas>
    </div>
  );
}

useGLTF.preload("/3d/computer.glb");
