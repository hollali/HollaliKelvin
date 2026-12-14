"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useInView } from "./useInView";
import { Bounds, Float, OrbitControls } from "@react-three/drei";
import { DoubleSide, type Mesh } from "three";

export type MiniObjectVariant =
  | "terminal"
  | "keyboard"
  | "server"
  | "floppy"
  | "desk"
  | "rocket";

interface ModelProps {
  accent: string;
}

function Terminal({ accent }: ModelProps) {
  return (
    <group rotation={[0, -0.45, 0]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[2.4, 1.7, 1.5]} />
        <meshStandardMaterial color="#b9b2a0" metalness={0.25} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.62, 0.76]}>
        <boxGeometry args={[2.0, 1.25, 0.08]} />
        <meshStandardMaterial color="#111111" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.62, 0.81]}>
        <planeGeometry args={[1.75, 1.0]} />
        <meshStandardMaterial
          color="#03170a"
          emissive={accent}
          emissiveIntensity={0.7}
          roughness={0.2}
        />
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[0, 0.32 + i * 0.15, 0.815]}>
          <planeGeometry args={[1.7, 0.02]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.35} />
        </mesh>
      ))}
      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[0.7, 0.25, 0.6]} />
        <meshStandardMaterial color="#8f887a" metalness={0.3} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.68, 0.15]}>
        <boxGeometry args={[2.2, 0.12, 1.35]} />
        <meshStandardMaterial color="#a49c8b" metalness={0.25} roughness={0.65} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[-0.99 + i * 0.22, -0.6, 0.35]}>
          <boxGeometry args={[0.18, 0.05, 0.18]} />
          <meshStandardMaterial color="#3a352d" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Keyboard({ accent }: ModelProps) {
  const keys = useRef<(Mesh | null)[]>([]);
  const rows = 4;
  const cols = 12;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    keys.current.forEach((key, i) => {
      if (key) key.position.y = 0.16 + Math.sin(t * 3 + i * 0.35) * 0.012;
    });
  });

  return (
    <group rotation={[0.45, -0.35, 0]}>
      <mesh>
        <boxGeometry args={[3, 0.22, 1.25]} />
        <meshStandardMaterial color="#262626" metalness={0.45} roughness={0.45} />
      </mesh>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const i = r * cols + c;
          const isAccent =
            (r === 3 && (c === 0 || c === cols - 1)) ||
            (r === 0 && c === cols - 1);
          return (
            <mesh
              key={i}
              ref={(el) => {
                keys.current[i] = el;
              }}
              position={[-1.28 + c * 0.232, 0.16, -0.45 + r * 0.24]}
            >
              <boxGeometry args={[0.2, 0.09, 0.2]} />
              <meshStandardMaterial
                color={isAccent ? accent : "#3b3b3b"}
                emissive={isAccent ? accent : "#000000"}
                emissiveIntensity={isAccent ? 0.6 : 0}
                roughness={0.55}
              />
            </mesh>
          );
        })
      )}
      <mesh position={[0, 0.16, 0.6]}>
        <boxGeometry args={[1.0, 0.09, 0.2]} />
        <meshStandardMaterial color="#4a4a4a" roughness={0.55} />
      </mesh>
    </group>
  );
}

function Server({ accent }: ModelProps) {
  const leds = useRef<(Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    leds.current.forEach((led, i) => {
      if (led) {
        const scale = 0.7 + Math.sin(t * 4 + i * 1.7) * 0.3;
        led.scale.setScalar(Math.max(0.35, scale));
      }
    });
  });

  return (
    <group rotation={[0.1, -0.5, 0]}>
      <mesh>
        <boxGeometry args={[1.6, 2.8, 1.1]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.18} roughness={0.6} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={i} position={[0, 1.1 - i * 0.4, 0.57]}>
          <mesh>
            <boxGeometry args={[1.4, 0.3, 0.08]} />
            <meshStandardMaterial color="#464646" metalness={0.2} roughness={0.55} />
          </mesh>
          {Array.from({ length: 5 }).map((__, s) => (
            <mesh key={s} position={[-0.38 + s * 0.12, 0, 0.05]}>
              <boxGeometry args={[0.04, 0.18, 0.02]} />
              <meshBasicMaterial color="#141414" />
            </mesh>
          ))}
          <mesh
            ref={(el) => {
              leds.current[i] = el;
            }}
            position={[0.55, 0.06, 0.06]}
          >
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={2}
            />
          </mesh>
          <mesh position={[0.45, 0.06, 0.06]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial
              color="#ffb000"
              emissive="#ffb000"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Floppy({ accent }: ModelProps) {
  return (
    <group rotation={[0.4, -0.5, 0]}>
      {Array.from({ length: 4 }).map((_, i) => (
        <group
          key={i}
          position={[i % 2 ? 0.12 : -0.1, -0.5 + i * 0.12, i % 2 ? -0.08 : 0.08]}
          rotation={[0, (i - 1.5) * 0.08, i % 2 ? 0.05 : -0.05]}
        >
          <mesh>
            <boxGeometry args={[1.7, 0.08, 1.7]} />
            <meshStandardMaterial
              color={i % 2 ? "#1f3b6e" : "#202020"}
              metalness={0.2}
              roughness={0.65}
            />
          </mesh>
          <mesh position={[0, 0.05, -0.15]}>
            <boxGeometry args={[1.0, 0.01, 0.8]} />
            <meshStandardMaterial color="#e8e4d8" roughness={0.8} />
          </mesh>
          <mesh position={[-0.2, 0.06, -0.55]}>
            <boxGeometry args={[0.5, 0.01, 0.12]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={0.4}
            />
          </mesh>
          <mesh position={[0.55, 0.05, 0.45]}>
            <boxGeometry args={[0.45, 0.02, 0.5]} />
            <meshStandardMaterial
              color="#9aa0a6"
              metalness={0.9}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Desk({ accent }: ModelProps) {
  return (
    <group rotation={[0.05, -0.4, 0]} position={[0, -0.2, 0]}>
      <mesh position={[0, -0.9, 0]}>
        <boxGeometry args={[3.2, 0.12, 1.9]} />
        <meshStandardMaterial color="#4a3628" roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[-1.0, -0.8, 0.2]}>
        <cylinderGeometry args={[0.22, 0.28, 0.1, 20]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[-1.0, -0.25, 0.2]} rotation={[0, 0, 0.15]}>
        <cylinderGeometry args={[0.035, 0.035, 1.1, 12]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[-0.72, 0.28, 0.2]} rotation={[0, 0, -0.9]}>
        <cylinderGeometry args={[0.03, 0.03, 0.7, 12]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[-0.45, 0.42, 0.2]} rotation={[0, 0, -0.9]}>
        <coneGeometry args={[0.28, 0.34, 20, 1, true]} />
        <meshStandardMaterial
          color="#1c1c1c"
          side={DoubleSide}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[-0.45, 0.28, 0.2]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial
          color="#fff2cc"
          emissive="#ffcf8a"
          emissiveIntensity={2.2}
        />
      </mesh>
      <pointLight
        position={[-0.45, 0.2, 0.2]}
        color="#ffcf8a"
        intensity={12}
        distance={3}
      />
      <group position={[0.7, -0.7, 0.2]}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.17, 0.36, 20]} />
          <meshStandardMaterial color="#e8e4d8" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.19, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.02, 20]} />
          <meshStandardMaterial color="#3a1e12" roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.12, 0.03, 8, 20]} />
          <meshStandardMaterial color="#e8e4d8" roughness={0.6} />
        </mesh>
      </group>
      <mesh position={[0.05, -0.82, 0.45]} rotation={[0, -0.15, 0]}>
        <boxGeometry args={[0.9, 0.06, 0.65]} />
        <meshStandardMaterial color="#202e24" roughness={0.7} />
      </mesh>
      <mesh position={[-0.38, -0.78, 0.45]} rotation={[0, -0.15, 0]}>
        <boxGeometry args={[0.05, 0.1, 0.65]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0.15, -0.71, 0.35]} rotation={[0, 0.4, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 0.6, 8]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Rocket({ accent }: ModelProps) {
  const flame = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!flame.current) return;
    const scale = 0.8 + Math.sin(clock.getElapsedTime() * 18) * 0.25;
    flame.current.scale.set(1, scale, 1);
  });

  return (
    <group rotation={[0.1, 0, 0.18]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.32, 0.38, 1.5, 24]} />
        <meshStandardMaterial color="#e6e6e6" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <coneGeometry args={[0.32, 0.55, 24]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.35}
          metalness={0.4}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0.75, 0.31]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial
          color="#0b1a24"
          emissive="#59c7ff"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </mesh>
      {Array.from({ length: 3 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.sin(i * 2.094) * 0.42,
            -0.35,
            Math.cos(i * 2.094) * 0.42,
          ]}
          rotation={[0, i * 2.094, 0.3]}
        >
          <boxGeometry args={[0.08, 0.55, 0.4]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.2, 0.28, 0.22, 20, 1, true]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.8}
          roughness={0.3}
          side={DoubleSide}
        />
      </mesh>
      <mesh ref={flame} position={[0, -0.95, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.18, 0.5, 16]} />
        <meshStandardMaterial
          color="#ff9d2e"
          emissive="#ff6a00"
          emissiveIntensity={2.5}
        />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.345, 0.03, 8, 24]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[0.7, 0.8, 0.12, 24]} />
        <meshStandardMaterial color="#1b1b1b" metalness={0.5} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Model({
  variant,
  accent,
}: {
  variant: MiniObjectVariant;
  accent: string;
}) {
  switch (variant) {
    case "terminal":
      return <Terminal accent={accent} />;
    case "keyboard":
      return <Keyboard accent={accent} />;
    case "server":
      return <Server accent={accent} />;
    case "floppy":
      return <Floppy accent={accent} />;
    case "desk":
      return <Desk accent={accent} />;
    case "rocket":
      return <Rocket accent={accent} />;
  }
}

export default function MiniObjectScene({
  variant,
  accent = "#00ff41",
}: {
  variant: MiniObjectVariant;
  accent?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className="h-full w-full">
    <Canvas
      frameloop={inView ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 40 }}
      gl={{ antialias: true, powerPreference: "low-power", alpha: true }}
    >
      <ambientLight intensity={1.35} />
      <directionalLight position={[4, 6, 4]} intensity={2.6} />
      <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#9fc3ff" />
      <pointLight
        position={[-4, 2, 3]}
        intensity={14}
        color={accent}
        distance={12}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.7}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 1.8}
      />
      <Bounds fit clip observe margin={1.02}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.45}>
          <Model variant={variant} accent={accent} />
        </Float>
      </Bounds>
    </Canvas>
    </div>
  );
}
