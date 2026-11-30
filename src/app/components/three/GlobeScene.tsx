"use client";

import { useEffect, useRef, useState } from "react";
import Globe from "react-globe.gl";
import { useTheme } from "../../context/ThemeContext";

const accentColors = {
  green: "#00ff41",
  amber: "#ffb000",
  blue: "#00bfff",
  purple: "#bf7fff",
  red: "#ff4444",
} as const;

interface Marker {
  lat: number;
  lng: number;
  label: string;
}

interface Arc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
}

const markers: Marker[] = [{ lat: 5.6037, lng: -0.187, label: "Accra, Ghana" }];

const arcs: Arc[] = [
  { startLat: 5.6037, startLng: -0.187, endLat: 40.7128, endLng: -74.006 },
  { startLat: 5.6037, startLng: -0.187, endLat: 51.5072, endLng: -0.1276 },
  { startLat: 5.6037, startLng: -0.187, endLat: 1.3521, endLng: 103.8198 },
];

export default function GlobeScene() {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { mode } = useTheme();
  const accent = accentColors[mode] ?? accentColors.green;

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.round(width), height: Math.round(height) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="h-full w-full" aria-hidden="true">
      {size.width > 0 && size.height > 0 && (
        <Globe
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0, 0, 0, 0)"
          globeImageUrl="/3d/earth-night.webp"
          bumpImageUrl="/3d/earth-topology.webp"
          showAtmosphere
          showGraticules
          atmosphereColor={accent}
          pointsData={markers}
          pointLat="lat"
          pointLng="lng"
          pointColor={() => accent}
          pointAltitude={0.015}
          pointRadius={0.45}
          pointLabel="label"
          labelsData={markers}
          labelLat="lat"
          labelLng="lng"
          labelText="label"
          labelColor={() => "#e0e0e0"}
          labelSize={1.1}
          labelDotRadius={0.3}
          labelResolution={2}
          arcsData={arcs}
          arcStartLat="startLat"
          arcStartLng="startLng"
          arcEndLat="endLat"
          arcEndLng="endLng"
          arcColor={() => accent}
          arcStroke={0.4}
          arcDashLength={0.4}
          arcDashGap={0.2}
          arcDashAnimateTime={3200}
        />
      )}
    </div>
  );
}
