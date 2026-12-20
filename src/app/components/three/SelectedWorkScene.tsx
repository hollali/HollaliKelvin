"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, OrbitControls, useGLTF } from "@react-three/drei";
import {
  MathUtils,
  SRGBColorSpace,
  TextureLoader,
  type BufferGeometry,
  type Group,
  type Material,
  type Mesh,
  type MeshBasicMaterial,
  type Texture,
} from "three";
import { useInView } from "./useInView";

interface SelectedWorkSceneProps {
  images?: string[];
  imageInterval?: number;
  paused?: boolean;
  link?: string;
}

const MONITOR_SCALE = [0.661, 0.608, 0.401] as const;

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

interface MonitorProps {
  geometry: BufferGeometry;
  textures: Texture[];
  index: number;
  screenOn: boolean;
  onNext: () => void;
  onOpen: () => void;
}

function Monitor({
  geometry,
  textures,
  index,
  screenOn,
  onNext,
  onOpen,
}: MonitorProps) {
  const group = useRef<Group>(null);
  const topMaterial = useRef<MeshBasicMaterial>(null);
  const shown = useRef(index);
  const target = useRef(index);
  const fade = useRef(1);
  const hovered = useRef(false);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (clickTimer.current) clearTimeout(clickTimer.current);
      document.body.style.cursor = "";
    };
  }, []);

  useFrame((_, delta) => {
    if (group.current) {
      const factor = hovered.current ? 1.02 : 1;
      group.current.scale.x = MathUtils.damp(
        group.current.scale.x,
        MONITOR_SCALE[0] * factor,
        6,
        delta
      );
      group.current.scale.y = MathUtils.damp(
        group.current.scale.y,
        MONITOR_SCALE[1] * factor,
        6,
        delta
      );
      group.current.scale.z = MathUtils.damp(
        group.current.scale.z,
        MONITOR_SCALE[2] * factor,
        6,
        delta
      );
    }

    // Restart the crossfade whenever the requested slide changes
    if (target.current !== index) {
      target.current = index;
      fade.current = 0;
    }

    if (fade.current < 1) {
      fade.current = Math.min(1, fade.current + delta / 0.4);
      if (topMaterial.current) topMaterial.current.opacity = fade.current;
      if (fade.current >= 1) shown.current = target.current;
    }
  });

  const shownTexture = textures[shown.current];
  const nextTexture = textures[index];
  const screenColor = screenOn
    ? textures.length > 0
      ? "#ffffff"
      : "#0a0a0a"
    : "#000000";

  return (
    <group
      ref={group}
      position={[0.127, 1.831, 0.511]}
      rotation={[1.571, -0.005, 0.031]}
      scale={[MONITOR_SCALE[0], MONITOR_SCALE[1], MONITOR_SCALE[2]]}
      onClick={(event) => {
        // Ignore clicks that were really an orbit drag
        if (event.delta > 6) return;
        event.stopPropagation();
        if (clickTimer.current) clearTimeout(clickTimer.current);
        clickTimer.current = setTimeout(() => {
          clickTimer.current = null;
          onNext();
        }, 220);
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        if (clickTimer.current) {
          clearTimeout(clickTimer.current);
          clickTimer.current = null;
        }
        onOpen();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        hovered.current = true;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hovered.current = false;
        document.body.style.cursor = "";
      }}
    >
      <mesh geometry={geometry}>
        <meshBasicMaterial
          map={shownTexture}
          color={screenColor}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={geometry} raycast={() => null}>
        <meshBasicMaterial
          ref={topMaterial}
          map={nextTexture}
          color={screenColor}
          toneMapped={false}
          transparent
          opacity={index === shown.current ? 1 : 0}
        />
      </mesh>
    </group>
  );
}

interface ComputerProps {
  textures: Texture[];
  index: number;
  screenOn: boolean;
  onNext: () => void;
  onOpen: () => void;
  pressRef: { current: number };
}

function Computer({
  textures,
  index,
  screenOn,
  onNext,
  onOpen,
  pressRef,
}: ComputerProps) {
  const { nodes, materials } = useGLTF("/3d/computer.glb") as unknown as {
    nodes: Record<string, Mesh>;
    materials: Record<string, Material>;
  };
  const group = useRef<Group>(null);
  const keyboard = useRef<Group>(null);
  const press = useRef(0);
  const lastPress = useRef(0);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  useFrame((state, delta) => {
    if (group.current) {
      const target = Math.sin(state.clock.elapsedTime * 0.4) * 0.1;
      group.current.rotation.y = MathUtils.damp(
        group.current.rotation.y,
        target,
        3,
        delta
      );
    }

    if (pressRef.current !== lastPress.current) {
      lastPress.current = pressRef.current;
      press.current = 1;
    }
    press.current = MathUtils.damp(press.current, 0, 9, delta);
    if (keyboard.current) {
      keyboard.current.scale.y = 1 - press.current * 0.1;
      keyboard.current.position.y = -press.current * 0.15;
    }
  });

  return (
    <group ref={group} dispose={null}>
      <Monitor
        geometry={nodes["monitor-screen"].geometry}
        textures={textures}
        index={index}
        screenOn={screenOn}
        onNext={onNext}
        onOpen={onOpen}
      />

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
        <group
          ref={keyboard}
          onClick={(event) => {
            if (event.delta > 6) return;
            event.stopPropagation();
            pressRef.current += 1;
            onNext();
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <mesh
            geometry={nodes["Monitor-B-_computer_0_6"].geometry}
            material={materials.keys}
          />
          <mesh
            geometry={nodes["Monitor-B-_computer_0_7"].geometry}
            material={materials.keys2}
          />
        </group>
        <mesh
          geometry={nodes["Monitor-B-_computer_0_8"].geometry}
          material={materials.Material_37}
        />
      </group>
    </group>
  );
}

function ResetCamera({ trigger }: { trigger: number }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: { set: (x: number, y: number, z: number) => void };
    update: () => void;
  } | null;

  useEffect(() => {
    if (!trigger) return;
    camera.position.set(0, 0, 5);
    controls?.target.set(0, 0, 0);
    controls?.update();
  }, [trigger, camera, controls]);

  return null;
}

export default function SelectedWorkScene({
  images = ["/3d/screen.webp"],
  imageInterval = 3000,
  paused = false,
  link,
}: SelectedWorkSceneProps) {
  const [error, setError] = useState<string | null>(null);
  const { ref, inView } = useInView<HTMLDivElement>();
  const safeImages = images.length > 0 ? images : ["/3d/screen.webp"];
  const textures = useImageTextures(safeImages);
  const count = Math.max(textures.length, 1);
  const [index, setIndex] = useState(0);
  const [screenOn, setScreenOn] = useState(true);
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const pressRef = useRef(0);
  const typed = useRef("");

  useEffect(() => {
    setIndex(0);
  }, [textures]);

  useEffect(() => {
    if (paused || !screenOn || textures.length < 2) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % textures.length);
    }, imageInterval);
    return () => clearInterval(timer);
  }, [paused, screenOn, textures.length, imageInterval, index]);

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

  const step = (direction: number) => {
    setIndex((current) => (current + direction + count) % count);
    pressRef.current += 1;
  };

  const openLink = () => {
    if (!link) return;
    window.open(link, "_blank", "noopener,noreferrer");
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      step(1);
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      setResetKey((key) => key + 1);
      setAutoRotate(true);
    } else if (event.key.length === 1) {
      // Typing easter egg: type "open" to launch the project
      pressRef.current += 1;
      typed.current = (typed.current + event.key.toLowerCase()).slice(-8);
      if (typed.current.endsWith("open")) {
        typed.current = "";
        openLink();
      }
    }
  };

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

  const hudButton =
    "pointer-events-auto flex h-6 cursor-pointer items-center justify-center rounded border border-white/15 bg-black/55 px-1.5 font-mono text-[8px] text-white/70 backdrop-blur-sm transition-colors hover:border-white/40 hover:text-white focus-visible:border-white/60";
  const hudButtonActive = "border-white/50 bg-white/15 text-white";

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="group"
      aria-label="Project preview on a 3D computer. Drag to orbit. Click the screen or keyboard, or use the left and right arrow keys, to change screenshots. Press R to reset the view. Type 'open' to launch the project."
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).tagName === "CANVAS") {
          event.currentTarget.focus();
        }
      }}
      className="relative h-full w-full outline-none"
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: "low-power" }}
      >
        <ambientLight intensity={Math.PI} />
        <directionalLight position={[10, 10, 5]} />
        <Center>
          <group scale={2.7} position={[0, -3, 0]} rotation={[0, -0.1, 0]}>
            <Computer
              textures={textures}
              index={index}
              screenOn={screenOn}
              onNext={() => step(1)}
              onOpen={openLink}
              pressRef={pressRef}
            />
          </group>
        </Center>
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          maxPolarAngle={Math.PI / 2}
          enableZoom={zoomEnabled}
          minDistance={2.5}
          maxDistance={8}
          enablePan={false}
          autoRotate={autoRotate && !paused}
          autoRotateSpeed={0.6}
          onStart={() => setAutoRotate(false)}
        />
        <ResetCamera trigger={resetKey} />
      </Canvas>

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-end gap-1 p-2">
        <button
          type="button"
          onClick={() => {
            setResetKey((key) => key + 1);
            setAutoRotate(true);
          }}
          className={hudButton}
          aria-label="Reset camera view"
        >
          reset
        </button>
        <button
          type="button"
          onClick={() => setScreenOn((on) => !on)}
          className={`${hudButton} ${screenOn ? "" : hudButtonActive}`}
          aria-label={screenOn ? "Turn monitor off" : "Turn monitor on"}
          aria-pressed={!screenOn}
        >
          power
        </button>
        <button
          type="button"
          onClick={() => setZoomEnabled((enabled) => !enabled)}
          className={`${hudButton} ${zoomEnabled ? hudButtonActive : ""}`}
          aria-label="Toggle scroll zoom on the 3D scene"
          aria-pressed={zoomEnabled}
        >
          zoom
        </button>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-2 font-mono text-[9px] text-white/55">
        <span className="rounded border border-white/10 bg-black/55 px-2 py-1 backdrop-blur-sm">
          drag to orbit · click screen
        </span>
        <div className="pointer-events-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => step(-1)}
            className={hudButton}
            aria-label="Previous screenshot"
          >
            ‹
          </button>
          <span
            className="min-w-8 rounded border border-white/10 bg-black/55 px-1.5 py-1 text-center text-white/70 backdrop-blur-sm"
            aria-live="polite"
          >
            {index + 1}/{count}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            className={hudButton}
            aria-label="Next screenshot"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

useGLTF.preload("/3d/computer.glb");
