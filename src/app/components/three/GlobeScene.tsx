"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Globe, { GlobeMethods } from "react-globe.gl";
import { useTheme } from "../../context/ThemeContext";

const accentColors = {
  green: "#00ff41",
  amber: "#ffb000",
  blue: "#00bfff",
  purple: "#bf7fff",
  red: "#ff4444",
} as const;

// Accra, Ghana - base of operations
const HQ = { lat: 5.6037, lng: -0.187 };

// Camera altitude limits (in globe radii). Lower = closer to the surface.
const INITIAL_ALTITUDE = 1.8;
const MIN_ALTITUDE = 0.2; // deep zoom, city level
const MAX_ALTITUDE = 4;
const CITY_ALTITUDE = 0.6;
const CLUSTER_ALTITUDE = 1.2;
const CLUSTER_THRESHOLD = 2; // above this altitude, cities group per continent
const RESUME_ROTATION_MS = 5000;

interface Marker {
  lat: number;
  lng: number;
  label: string;
  continent?: string;
  hq?: boolean;
  cluster?: boolean;
}

interface Arc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
}

// Customers across every inhabited continent
const markers: Marker[] = [
  { ...HQ, label: "Accra, Ghana · HQ", continent: "Africa", hq: true },
  { lat: 40.7128, lng: -74.006, label: "New York, USA", continent: "North America" },
  { lat: 43.6532, lng: -79.3832, label: "Toronto, Canada", continent: "North America" },
  { lat: 37.7749, lng: -122.4194, label: "San Francisco, USA", continent: "North America" },
  { lat: 19.4326, lng: -99.1332, label: "Mexico City, Mexico", continent: "North America" },
  { lat: -23.5505, lng: -46.6333, label: "São Paulo, Brazil", continent: "South America" },
  { lat: -34.6037, lng: -58.3816, label: "Buenos Aires, Argentina", continent: "South America" },
  { lat: 51.5072, lng: -0.1276, label: "London, UK", continent: "Europe" },
  { lat: 52.52, lng: 13.405, label: "Berlin, Germany", continent: "Europe" },
  { lat: 52.3676, lng: 4.9041, label: "Amsterdam, Netherlands", continent: "Europe" },
  { lat: 25.2048, lng: 55.2708, label: "Dubai, UAE", continent: "Asia" },
  { lat: 19.076, lng: 72.8777, label: "Mumbai, India", continent: "Asia" },
  { lat: 12.9716, lng: 77.5946, label: "Bengaluru, India", continent: "Asia" },
  { lat: 1.3521, lng: 103.8198, label: "Singapore", continent: "Asia" },
  { lat: 37.5665, lng: 126.978, label: "Seoul, South Korea", continent: "Asia" },
  { lat: 35.6762, lng: 139.6503, label: "Tokyo, Japan", continent: "Asia" },
  { lat: 30.0444, lng: 31.2357, label: "Cairo, Egypt", continent: "Africa" },
  { lat: -1.2921, lng: 36.8219, label: "Nairobi, Kenya", continent: "Africa" },
  { lat: -33.9249, lng: 18.4241, label: "Cape Town, South Africa", continent: "Africa" },
  { lat: -33.8688, lng: 151.2093, label: "Sydney, Australia", continent: "Oceania" },
  { lat: -36.8485, lng: 174.7633, label: "Auckland, New Zealand", continent: "Oceania" },
];

// One marker per continent (plus HQ) for the zoomed-out view
function buildClusters(): Marker[] {
  const byContinent = new Map<string, Marker[]>();
  for (const marker of markers) {
    if (marker.hq || !marker.continent) continue;
    const list = byContinent.get(marker.continent) ?? [];
    list.push(marker);
    byContinent.set(marker.continent, list);
  }

  const clusters: Marker[] = [];
  byContinent.forEach((list, continent) => {
    clusters.push({
      lat: list.reduce((sum, marker) => sum + marker.lat, 0) / list.length,
      lng: list.reduce((sum, marker) => sum + marker.lng, 0) / list.length,
      label: `${continent} · ${list.length}`,
      continent,
      cluster: true,
    });
  });
  return [markers[0], ...clusters];
}

const toArcs = (data: Marker[]): Arc[] =>
  data
    .filter((marker) => !marker.hq)
    .map((marker) => ({
      startLat: HQ.lat,
      startLng: HQ.lng,
      endLat: marker.lat,
      endLng: marker.lng,
    }));

export default function GlobeScene() {
  const container = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const hasInitialView = useRef(false);
  const idleTimer = useRef<number | undefined>(undefined);
  const lastPointClick = useRef(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [altitude, setAltitude] = useState(INITIAL_ALTITUDE);
  const [selected, setSelected] = useState<Marker | null>(null);
  const [dayTexture, setDayTexture] = useState(false);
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

  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  // Pause the idle rotation, then resume it after a while.
  const pauseRotation = () => {
    const controls = globeRef.current?.controls();
    if (!controls) return;
    controls.autoRotate = false;
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      controls.autoRotate = true;
    }, RESUME_ROTATION_MS);
  };

  // Configure zoom limits and fly to Accra once, without resetting the
  // user's view on every resize.
  useEffect(() => {
    if (size.width === 0 || !globeRef.current) return;
    const globe = globeRef.current;
    const controls = globe.controls();

    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.6;
    controls.zoomSpeed = 0.9;
    controls.minDistance = 100 * (1 + MIN_ALTITUDE);
    controls.maxDistance = 100 * (1 + MAX_ALTITUDE);
    controls.autoRotateSpeed = 0.35;

    // Pause the idle rotation while the user is interacting, resume after a while.
    const pause = () => {
      controls.autoRotate = false;
      window.clearTimeout(idleTimer.current);
    };
    const schedule = () => {
      window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => {
        controls.autoRotate = true;
      }, RESUME_ROTATION_MS);
    };

    controls.addEventListener("start", pause);
    controls.addEventListener("end", schedule);

    if (!hasInitialView.current) {
      hasInitialView.current = true;
      controls.autoRotate = false;
      globe.pointOfView({ lat: HQ.lat, lng: HQ.lng, altitude: INITIAL_ALTITUDE }, 1500);
      idleTimer.current = window.setTimeout(() => {
        controls.autoRotate = true;
      }, 2200);
    } else {
      controls.autoRotate = true;
    }

    return () => {
      controls.removeEventListener("start", pause);
      controls.removeEventListener("end", schedule);
    };
  }, [size.width, size.height]);

  const flyTo = (marker: Marker) => {
    setSelected(marker.cluster ? null : marker);
    const globe = globeRef.current;
    if (!globe) return;

    const targetAltitude = marker.cluster ? CLUSTER_ALTITUDE : CITY_ALTITUDE;
    setAltitude(targetAltitude);
    pauseRotation();
    globe.pointOfView(
      { lat: marker.lat, lng: marker.lng, altitude: targetAltitude },
      1200,
    );
  };

  const resetView = () => {
    setSelected(null);
    setAltitude(INITIAL_ALTITUDE);
    const globe = globeRef.current;
    if (!globe) return;
    pauseRotation();
    globe.pointOfView({ lat: HQ.lat, lng: HQ.lng, altitude: INITIAL_ALTITUDE }, 1200);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const globe = globeRef.current;
    if (!globe) return;

    const pov = globe.pointOfView();
    const step = 8;
    const zoomBy = (factor: number) => {
      const next = Math.min(
        MAX_ALTITUDE,
        Math.max(MIN_ALTITUDE, pov.altitude * factor),
      );
      setAltitude(Math.round(next * 10) / 10);
      globe.pointOfView({ ...pov, altitude: next }, 300);
    };
    const keys: Record<string, () => void> = {
      ArrowLeft: () => globe.pointOfView({ ...pov, lng: pov.lng - step }, 300),
      ArrowRight: () => globe.pointOfView({ ...pov, lng: pov.lng + step }, 300),
      ArrowUp: () =>
        globe.pointOfView({ ...pov, lat: Math.min(pov.lat + step, 85) }, 300),
      ArrowDown: () =>
        globe.pointOfView({ ...pov, lat: Math.max(pov.lat - step, -85) }, 300),
      "+": () => zoomBy(0.8),
      "=": () => zoomBy(0.8),
      "-": () => zoomBy(1.25),
      r: resetView,
      R: resetView,
      d: () => setDayTexture((value) => !value),
      D: () => setDayTexture((value) => !value),
    };

    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    pauseRotation();
    action();
  };

  // Above the threshold, cities are grouped per continent to avoid clutter.
  const clustered = altitude > CLUSTER_THRESHOLD;
  const displayMarkers = useMemo(
    () => (clustered ? buildClusters() : markers),
    [clustered],
  );
  const pointsData = useMemo(
    () =>
      selected && !displayMarkers.includes(selected)
        ? [...displayMarkers, selected]
        : displayMarkers,
    [displayMarkers, selected],
  );
  const arcsData = useMemo(() => toArcs(displayMarkers), [displayMarkers]);

  const zoomedIn = altitude < 1.2;
  const labelColor = dayTexture ? "#1b1b1b" : "#e0e0e0";

  return (
    <div
      ref={container}
      className="relative h-full w-full cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${accent}14 0%, transparent 62%)`,
      }}
      role="application"
      aria-label="Interactive 3D globe showing customer locations worldwide. Use arrow keys to rotate, plus and minus to zoom, R to reset, D to switch day and night."
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => event.currentTarget.focus()}
      onDoubleClick={() => {
        if (Date.now() - lastPointClick.current < 500) return;
        resetView();
      }}
    >
      <button
        type="button"
        onClick={() => setDayTexture((value) => !value)}
        className="absolute top-3 right-3 z-10 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[10px] tracking-widest text-white/60 uppercase backdrop-blur-sm transition-colors hover:text-white"
        aria-pressed={dayTexture}
      >
        {dayTexture ? "Night" : "Day"}
      </button>
      <p className="sr-only">
        {`Customers in ${markers
          .filter((marker) => !marker.hq)
          .map((marker) => marker.label)
          .join(", ")}, connected to headquarters in Accra, Ghana.`}
      </p>
      {size.width > 0 && size.height > 0 && (
        <Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0, 0, 0, 0)"
          globeImageUrl={dayTexture ? "/3d/earth-day.webp" : "/3d/earth-night.webp"}
          bumpImageUrl="/3d/earth-topology.webp"
          showAtmosphere
          showGraticules
          atmosphereColor={accent}
          onZoom={(pov) => {
            const next = Math.round(pov.altitude * 10) / 10;
            setAltitude((prev) => (prev === next ? prev : next));

            // Spin slower when the user is zoomed in to a city.
            const controls = globeRef.current?.controls();
            if (controls) {
              controls.autoRotateSpeed = 0.12 + Math.min(pov.altitude, 2) * 0.12;
            }
          }}
          onPointClick={(point) => {
            lastPointClick.current = Date.now();
            flyTo(point as Marker);
          }}
          onPointHover={(point) => {
            if (container.current) {
              container.current.style.cursor = point ? "pointer" : "grab";
            }
          }}
          pointsData={pointsData}
          pointLat="lat"
          pointLng="lng"
          pointColor={(marker: object) =>
            marker === selected ? "#ffffff" : accent
          }
          pointAltitude={(marker: object) =>
            marker === selected ? 0.04 : (marker as Marker).hq ? 0.03 : 0.015
          }
          pointRadius={(marker: object) =>
            marker === selected ? 0.85 : (marker as Marker).hq ? 0.7 : 0.4
          }
          pointLabel="label"
          ringsData={pointsData}
          ringLat="lat"
          ringLng="lng"
          ringColor={(marker: object) => (marker === selected ? "#ffffff" : accent)}
          ringMaxRadius={(marker: object) =>
            marker === selected ? 8 : (marker as Marker).hq ? 5 : 2.2
          }
          ringPropagationSpeed={(marker: object) =>
            (marker as Marker).hq ? 1.6 : 1.1
          }
          ringRepeatPeriod={(marker: object) =>
            (marker as Marker).hq
              ? 1400
              : 2200 + (Math.abs((marker as Marker).lng) % 7) * 250
          }
          labelsData={pointsData}
          labelLat="lat"
          labelLng="lng"
          labelText="label"
          labelColor={(marker: object) =>
            marker === selected
              ? "#ffffff"
              : (marker as Marker).hq
                ? accent
                : labelColor
          }
          labelSize={(marker: object) =>
            (marker as Marker).cluster ? 1.1 : zoomedIn ? 1.4 : 0.9
          }
          labelDotRadius={zoomedIn ? 0.4 : 0.3}
          labelResolution={2}
          arcsData={arcsData}
          arcStartLat="startLat"
          arcStartLng="startLng"
          arcEndLat="endLat"
          arcEndLng="endLng"
          arcColor={(arc: object) =>
            selected && (arc as Arc).endLat === selected.lat
              ? ["#ffffff", accent]
              : [accent, dayTexture ? "#0a2540" : "#cfe9ff"]
          }
          arcAltitudeAutoScale={0.55}
          arcStroke={0.45}
          arcDashLength={0.4}
          arcDashGap={0.2}
          arcDashAnimateTime={3200}
        />
      )}
    </div>
  );
}
