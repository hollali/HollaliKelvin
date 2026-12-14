"use client";

import dynamic from "next/dynamic";
import SceneErrorBoundary from "./SceneErrorBoundary";
import { useSceneEnabled } from "./useSceneEnabled";
import { useTheme } from "../../context/ThemeContext";
import type { MiniObjectVariant } from "./MiniObjectScene";

const MiniObjectScene = dynamic(() => import("./MiniObjectScene"), {
  ssr: false,
  loading: () => null,
});

const accentMap = {
  green: "#00ff41",
  amber: "#ffb000",
  blue: "#00bfff",
  purple: "#bf7fff",
  red: "#ff4444",
} as const;

interface MiniScenePanelProps {
  variant: MiniObjectVariant;
  command?: string;
  title?: string;
  caption?: string;
  className?: string;
  height?: string;
}

function Fallback({ label }: { label: string }) {
  return (
    <div className="flex h-full items-center justify-center font-mono text-xs text-terminal-subtle">
      $ ./render {label}
    </div>
  );
}

export default function MiniScenePanel({
  variant,
  command = "~/3d --render",
  title,
  caption,
  className = "",
  height = "h-60",
}: MiniScenePanelProps) {
  const enabled = useSceneEnabled();
  const { mode } = useTheme();
  const accent = accentMap[mode] ?? accentMap.green;

  return (
    <div className={`terminal-card overflow-hidden p-0 ${className}`}>
      <div className="terminal-titlebar">
        <div className="flex gap-1.5">
          <div className="terminal-dot terminal-dot-red" />
          <div className="terminal-dot terminal-dot-yellow" />
          <div className="terminal-dot terminal-dot-green" />
        </div>
        <span className="ml-2 truncate text-xs text-terminal-muted">{command}</span>
        <span className="ml-auto text-xs text-terminal-faint">webgl</span>
      </div>
      <div className={`relative w-full ${height}`} aria-hidden="true">
        {enabled ? (
          <SceneErrorBoundary
            fallback={<Fallback label="--error (WebGL unavailable)" />}
          >
            <MiniObjectScene variant={variant} accent={accent} />
          </SceneErrorBoundary>
        ) : (
          <Fallback label="--offline" />
        )}
      </div>
      {(title || caption) && (
        <div className="border-t border-[#2a2a2a] px-4 py-3">
          {title && (
            <p className="font-mono text-xs text-terminal-text md:text-sm">{title}</p>
          )}
          {caption && (
            <p className="mt-1 text-[11px] leading-relaxed text-terminal-subtle">
              {caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
