"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useTexture } from "@react-three/drei";
import {
  CanvasTexture,
  MathUtils,
  MeshStandardMaterial,
  SRGBColorSpace,
  type Group,
  type PointLight,
  type Texture,
} from "three";
import { useInView } from "./useInView";

export type RgbMode = "rainbow" | "breathing" | "off";

interface ProjectLaptopSceneProps {
  image: string;
  link?: string;
  accent?: string;
  title: string;
  description: string;
  technologies: string[];
  githubLink?: string;
  demoLink?: string;
  detailsOpen: boolean;
  rgbMode: RgbMode;
  onRgbToggle: () => void;
  turbo?: boolean;
}

// Screen aperture in the laptop model's local units
const SCREEN_WIDTH = 3.05;
const SCREEN_HEIGHT = 1.75;
const TEXTURE_WIDTH = 1024;
const TEXTURE_HEIGHT = 588;
const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, monospace";

// Staggered rows so the highlighted WASD keys sit under their own letters.
const KEY_ROWS = [
  " 1234567890-=",
  "  qwertyuiop",
  "  asdfghjkl;",
  "   zxcvbnm,.",
];

const keyLabelCache = new Map<string, CanvasTexture>();

function keyLabelTexture(label: string): CanvasTexture | null {
  const cached = keyLabelCache.get(label);
  if (cached) return cached;

  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  ctx.font = `bold 42px ${MONO_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  // Dark outline keeps the legend legible on every RGB colour.
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(0, 0, 0, 0.8)";
  ctx.strokeText(label.toUpperCase(), size / 2, size / 2 + 2);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label.toUpperCase(), size / 2, size / 2 + 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  keyLabelCache.set(label, texture);
  return texture;
}

function KeyLabel({ label, x, z }: { label: string; x: number; z: number }) {
  const texture = useMemo(
    () => (typeof document === "undefined" ? null : keyLabelTexture(label)),
    [label]
  );
  if (!texture) return null;
  return (
    <mesh position={[x, 0.056, z]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
      <planeGeometry args={[0.16, 0.13]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

interface TerminalContent {
  title: string;
  description: string;
  technologies: string[];
  githubLink?: string;
  demoLink?: string;
  accent: string;
}

interface TerminalLine {
  text: string;
  color: string;
  size: number;
  bold?: boolean;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string
): string[] {
  ctx.font = font;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function shortenUrl(url: string): string {
  const clean = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return clean.length > 52 ? `${clean.slice(0, 51)}…` : clean;
}

function drawTerminal(canvas: HTMLCanvasElement, content: TerminalContent) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const pad = 36;
  const radius = 26;

  ctx.clearRect(0, 0, W, H);

  // Window
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, radius);
  ctx.fillStyle = "rgba(5, 9, 6, 0.945)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(0, 255, 65, 0.28)";
  ctx.stroke();

  // Title bar
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, radius);
  ctx.clip();
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  ctx.fillRect(pad, pad, W - pad * 2, 54);
  ctx.restore();

  ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => {
    ctx.beginPath();
    ctx.arc(pad + 30 + i * 26, pad + 27, 8, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });

  ctx.font = `20px ${MONO_FONT}`;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText("~/projects", W / 2, pad + 34);
  ctx.textAlign = "left";

  // Scanlines
  ctx.fillStyle = "rgba(255,255,255,0.018)";
  for (let y = pad + 54; y < H - pad; y += 6) {
    ctx.fillRect(pad + 2, y, W - pad * 2 - 4, 1);
  }

  // Content
  const maxWidth = W - pad * 2 - 76;
  const lines: TerminalLine[] = [];
  const prompt = (cmd: string) =>
    lines.push({ text: `$ ${cmd}`, color: content.accent, size: 28 });
  const output = (
    text: string,
    size = 26,
    color = "rgba(255,255,255,0.72)"
  ) => lines.push({ text, color, size });

  prompt("cat about.txt");
  output(content.title, 32, "rgba(255,255,255,0.95)");
  wrapText(ctx, content.description, maxWidth, `26px ${MONO_FONT}`)
    .slice(0, 4)
    .forEach((line) => output(line));

  prompt("stack --list");
  wrapText(ctx, content.technologies.join(" · "), maxWidth, `26px ${MONO_FONT}`)
    .slice(0, 2)
    .forEach((line) => output(line));

  prompt("links");
  if (content.githubLink) {
    output(`code  ${shortenUrl(content.githubLink)}`, 24, "rgba(0,191,255,0.9)");
  }
  if (content.demoLink) {
    output(`demo  ${shortenUrl(content.demoLink)}`, 24, "rgba(0,191,255,0.9)");
  }

  let y = pad + 54 + 54;
  const maxY = H - pad - 24;
  for (const line of lines) {
    if (y > maxY) break;
    ctx.font = `${line.bold ? "600 " : ""}${line.size}px ${MONO_FONT}`;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, pad + 38, y);
    y += line.size + 12;
  }
}

function Laptop({
  image,
  link,
  accent = "#00ff41",
  title,
  description,
  technologies,
  githubLink,
  demoLink,
  detailsOpen,
  rgbMode,
  onRgbToggle,
  turbo = false,
}: ProjectLaptopSceneProps) {
  const texture = useTexture(image) as Texture;

  const materials = useMemo(() => {
    const rgb = () =>
      new MeshStandardMaterial({
        color: "#141417",
        roughness: 0.55,
        metalness: 0.2,
        emissive: "#ff004c",
        emissiveIntensity: 1.2,
      });
    return {
      rows: Array.from({ length: 4 }, rgb),
      space: rgb(),
      strip: rgb(),
      vents: rgb(),
      wasd: new MeshStandardMaterial({
        color: "#0b0b0d",
        roughness: 0.4,
        metalness: 0.3,
        emissive: "#ffffff",
        emissiveIntensity: 1.4,
      }),
    };
  }, []);

  const keyboardGlow = useRef<PointLight>(null);
  const underglow = useRef<PointLight>(null);
  const keyboard = useRef<Group>(null);
  const fanLeft = useRef<Group>(null);
  const fanRight = useRef<Group>(null);
  const hueBase = useRef(0);
  const keyboardPress = useRef(0);

  useFrame(({ clock }, delta) => {
    hueBase.current = (hueBase.current + delta * (turbo ? 0.45 : 0.16)) % 1;
    const t = clock.getElapsedTime();
    const hue = (offset: number) => (hueBase.current + offset) % 1;

    const applyRgb = (material: MeshStandardMaterial, offset: number) => {
      if (rgbMode === "off") {
        material.emissiveIntensity = 0;
        return;
      }
      if (rgbMode === "breathing") {
        material.emissive.setHSL(hue(0.35 + offset * 0.15), 0.9, 0.5);
        material.emissiveIntensity = 0.45 + (Math.sin(t * 1.4) + 1) * 0.55;
        return;
      }
      material.emissive.setHSL(hue(offset), 1, 0.5);
      material.emissiveIntensity = 1.1 + Math.sin(t * 2.2 + offset * 8) * 0.35;
    };

    materials.rows.forEach((material, index) => applyRgb(material, index * 0.06));
    applyRgb(materials.space, 0.28);
    applyRgb(materials.strip, 0.5);
    applyRgb(materials.vents, 0.75);
    materials.wasd.emissiveIntensity =
      rgbMode === "off" ? 0.1 : 1.2 + Math.sin(t * 4) * 0.4;

    const lightLevel =
      rgbMode === "off"
        ? 0
        : rgbMode === "breathing"
          ? 0.6 + (Math.sin(t * 1.4) + 1) * 0.7
          : 2.4;

    if (keyboardGlow.current) {
      keyboardGlow.current.color.setHSL(hue(0.1), 1, 0.55);
      keyboardGlow.current.intensity = lightLevel;
    }
    if (underglow.current) {
      underglow.current.color.setHSL(hue(0.55), 1, 0.55);
      underglow.current.intensity = lightLevel * 0.8;
    }

    // Key-press bounce
    keyboardPress.current = MathUtils.damp(keyboardPress.current, 0, 10, delta);
    if (keyboard.current) {
      keyboard.current.scale.y = 1 - keyboardPress.current * 0.06;
    }

    // Fan spin (faster while orbiting)
    const fanSpeed = turbo ? 14 : 3.5;
    if (fanLeft.current) fanLeft.current.rotation.z += delta * fanSpeed;
    if (fanRight.current) fanRight.current.rotation.z += delta * fanSpeed;
  });

  const terminalTexture = useMemo(() => {
    if (!detailsOpen) return null;
    const canvas = document.createElement("canvas");
    canvas.width = TEXTURE_WIDTH;
    canvas.height = TEXTURE_HEIGHT;
    drawTerminal(canvas, {
      title,
      description,
      technologies,
      githubLink,
      demoLink,
      accent,
    });
    const next = new CanvasTexture(canvas);
    next.colorSpace = SRGBColorSpace;
    next.anisotropy = 4;
    next.needsUpdate = true;
    return next;
  }, [detailsOpen, title, description, technologies, githubLink, demoLink, accent]);

  useEffect(() => {
    return () => {
      materials.rows.forEach((material) => material.dispose());
      materials.space.dispose();
      materials.strip.dispose();
      materials.vents.dispose();
      materials.wasd.dispose();
    };
  }, [materials]);

  useEffect(() => {
    return () => {
      terminalTexture?.dispose();
    };
  }, [terminalTexture]);

  useEffect(() => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }, [texture]);

  // Fit the screenshot inside the screen without stretching or cropping it
  const source = texture.image as
    | { width?: number; height?: number }
    | undefined;
  const imageAspect =
    source?.width && source?.height
      ? source.width / source.height
      : SCREEN_WIDTH / SCREEN_HEIGHT;
  const screenAspect = SCREEN_WIDTH / SCREEN_HEIGHT;

  let imageWidth = SCREEN_WIDTH;
  let imageHeight = SCREEN_WIDTH / imageAspect;
  if (imageAspect < screenAspect) {
    imageHeight = SCREEN_HEIGHT;
    imageWidth = SCREEN_HEIGHT * imageAspect;
  }

  const openProject = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 6 || !link) return;
    window.open(link, "_blank", "noopener,noreferrer");
  };

  return (
    <group position={[0, -0.6, 0]} rotation={[0, -0.18, 0]}>
      {/* RGB keyboard glow */}
      <pointLight ref={keyboardGlow} position={[0, 0.3, 0.7]} intensity={3} distance={2.8} />
      {/* RGB underglow */}
      <pointLight ref={underglow} position={[0, -0.28, 0.9]} intensity={2.2} distance={2.6} />
      {/* Screen spill light */}
      <pointLight position={[0, 1.0, 0.8]} color="#ffffff" intensity={1.1} distance={3.2} />

      {/* Base */}
      <mesh position={[0, -0.09, 0.85]}>
        <boxGeometry args={[3.78, 0.18, 2.36]} />
        <meshStandardMaterial color="#151518" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Angled front lip */}
      <mesh position={[0, -0.06, 2.01]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[3.62, 0.1, 0.18]} />
        <meshStandardMaterial color="#1c1c20" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Deck */}
      <mesh position={[0, 0.015, 0.85]}>
        <boxGeometry args={[3.6, 0.03, 2.15]} />
        <meshStandardMaterial color="#0e0e10" metalness={0.6} roughness={0.45} />
      </mesh>

      {/* Rear exhaust + vents (kept below the deck so they don't read as keys from the front) */}
      <mesh position={[0, -0.13, -0.38]}>
        <boxGeometry args={[3.4, 0.12, 0.22]} />
        <meshStandardMaterial color="#101013" metalness={0.7} roughness={0.3} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-1.2 + i * 0.3, -0.13, -0.5]} material={materials.vents}>
          <boxGeometry args={[0.18, 0.06, 0.012]} />
        </mesh>
      ))}
      {/* Side vents */}
      <mesh position={[-1.9, -0.02, 0.7]} material={materials.vents}>
        <boxGeometry args={[0.012, 0.07, 0.7]} />
      </mesh>
      <mesh position={[1.9, -0.02, 0.7]} material={materials.vents}>
        <boxGeometry args={[0.012, 0.07, 0.7]} />
      </mesh>

      {/* Spinning fans behind the rear vents */}
      {[fanLeft, fanRight].map((fanRef, index) => (
        <group
          key={index}
          ref={fanRef}
          position={[index === 0 ? -0.9 : 0.9, -0.14, -0.44]}
        >
          {Array.from({ length: 7 }).map((_, blade) => (
            <group key={blade} rotation={[0, 0, (blade / 7) * Math.PI * 2]}>
              <mesh position={[0, 0.055, 0]} material={materials.vents}>
                <boxGeometry args={[0.03, 0.09, 0.008]} />
              </mesh>
            </group>
          ))}
          <mesh>
            <cylinderGeometry args={[0.025, 0.025, 0.02, 12]} />
            <meshStandardMaterial color="#0a0a0c" />
          </mesh>
        </group>
      ))}

      {/* Keyboard well */}
      <mesh position={[0, 0.03, 0.55]}>
        <boxGeometry args={[3.05, 0.03, 1.25]} />
        <meshStandardMaterial color="#040405" metalness={0.2} roughness={0.8} />
      </mesh>
      <group
        ref={keyboard}
        onClick={(event) => {
          if (event.delta > 6) return;
          event.stopPropagation();
          keyboardPress.current = 1;
          onRgbToggle();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        {Array.from({ length: 4 }).map((_, row) =>
          Array.from({ length: 12 }).map((__, col) => {
            const isWasd =
              (row === 1 && col === 3) || (row === 2 && col >= 2 && col <= 4);
            const x = -1.265 + col * 0.23;
            const z = 0.16 + row * 0.2;
            const label = KEY_ROWS[row]?.[col]?.trim() ?? "";
            return (
              <group key={`${row}-${col}`}>
                <mesh
                  position={[x, 0.048, z]}
                  material={isWasd ? materials.wasd : materials.rows[row]}
                >
                  <boxGeometry args={[0.19, 0.012, 0.16]} />
                </mesh>
                {label && <KeyLabel label={label} x={x} z={z} />}
              </group>
            );
          })
        )}
        {/* Space bar */}
        <mesh position={[0, 0.048, 0.96]} material={materials.space}>
          <boxGeometry args={[1.2, 0.012, 0.16]} />
        </mesh>
      </group>

      {/* Trackpad */}
      <mesh position={[0, 0.035, 1.5]}>
        <boxGeometry args={[1.15, 0.012, 0.5]} />
        <meshStandardMaterial color="#232327" metalness={0.4} roughness={0.45} />
      </mesh>

      {/* Deck logo + power light */}
      <mesh position={[0, 0.042, 1.9]} rotation={[0, Math.PI / 4, 0]} material={materials.strip}>
        <boxGeometry args={[0.12, 0.008, 0.12]} />
      </mesh>
      <mesh position={[1.55, 0.045, 0.05]} material={materials.strip}>
        <cylinderGeometry args={[0.045, 0.045, 0.01, 16]} />
      </mesh>

      {/* Front RGB strip */}
      <mesh position={[0, -0.1, 2.02]} material={materials.strip}>
        <boxGeometry args={[2.8, 0.03, 0.02]} />
      </mesh>

      {/* Hinge */}
      <mesh position={[0, 0.02, -0.35]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 3.3, 16]} />
        <meshStandardMaterial color="#1e1e22" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Lid */}
      <group position={[0, 0, -0.3]} rotation={[-0.18, 0, 0]}>
        <mesh position={[0, 1.0, -0.02]}>
          <boxGeometry args={[3.45, 2.0, 0.1]} />
          <meshStandardMaterial color="#1b1b1e" metalness={0.75} roughness={0.3} />
        </mesh>

        {/* Black bezel */}
        <mesh position={[0, 1.0, 0.04]}>
          <planeGeometry args={[SCREEN_WIDTH + 0.14, SCREEN_HEIGHT + 0.14]} />
          <meshBasicMaterial color="#050505" />
        </mesh>

        {/* Screen backing */}
        <mesh position={[0, 1.0, 0.045]}>
          <planeGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT]} />
          <meshBasicMaterial color="#0a0a0a" />
        </mesh>

        {/* Screenshot, aspect preserved */}
        <mesh
          position={[0, 1.0, 0.05]}
          onClick={openProject}
          onPointerOver={(event) => {
            event.stopPropagation();
            if (link) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <planeGeometry args={[imageWidth, imageHeight]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>

        {/* In-screen terminal with project details */}
        {terminalTexture && (
          <mesh position={[0, 1.0, 0.055]}>
            <planeGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT]} />
            <meshBasicMaterial map={terminalTexture} transparent toneMapped={false} />
          </mesh>
        )}

        {/* Camera */}
        <mesh position={[0, 1.94, 0.045]}>
          <circleGeometry args={[0.02, 12]} />
          <meshBasicMaterial color="#0a0a0a" />
        </mesh>

        {/* Chin glow */}
        <mesh position={[0, 0.06, 0.055]} material={materials.strip}>
          <boxGeometry args={[1.8, 0.018, 0.008]} />
        </mesh>
      </group>
    </group>
  );
}

export default function ProjectLaptopScene(props: ProjectLaptopSceneProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [turbo, setTurbo] = useState(false);

  return (
    <div ref={ref} className="h-full w-full">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.0, 5.5], fov: 32 }}
        gl={{ antialias: true, powerPreference: "low-power" }}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} />
        <pointLight
          position={[-4, 2, 3]}
          intensity={10}
          color={props.accent ?? "#00ff41"}
          distance={12}
        />
        <Suspense fallback={null}>
          <Laptop {...props} turbo={turbo} />
        </Suspense>
        <ContactShadows
          position={[0, -0.75, 0.55]}
          opacity={0.55}
          scale={8}
          blur={2.6}
          far={2}
          resolution={256}
          frames={1}
        />
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.9}
          enableDamping
          dampingFactor={0.08}
          onStart={() => setTurbo(true)}
          onEnd={() => setTurbo(false)}
        />
      </Canvas>
    </div>
  );
}
