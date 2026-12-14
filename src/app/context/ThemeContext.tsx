"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";

const modes = ["green", "amber", "blue", "purple", "red"] as const;
export type TerminalMode = (typeof modes)[number];

const accentMap: Record<TerminalMode, string> = {
  green: "#00ff41",
  amber: "#ffb000",
  blue: "#00bfff",
  purple: "#bf7fff",
  red: "#ff4444",
};

function applyMode(mode: TerminalMode) {
  document.documentElement.style.setProperty(
    "--terminal-accent",
    accentMap[mode]
  );
  modes.forEach((m) =>
    document.documentElement.classList.toggle(m, m === mode)
  );
}

interface ThemeContextType {
  mode: TerminalMode;
  toggleMode: () => void;
  setMode: (mode: TerminalMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<TerminalMode>("green");

  const setMode = (newMode: TerminalMode) => {
    setModeState(newMode);
    try {
      localStorage.setItem("terminal-mode", newMode);
    } catch {
      // localStorage can be unavailable (private mode, blocked storage)
    }
    applyMode(newMode);
  };

  const toggleMode = () => {
    const idx = modes.indexOf(mode);
    setMode(modes[(idx + 1) % modes.length]);
  };

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("terminal-mode");
    } catch {
      // ignore
    }
    const initial: TerminalMode =
      saved && (modes as readonly string[]).includes(saved)
        ? (saved as TerminalMode)
        : "green";
    setModeState(initial);
    applyMode(initial);
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, toggleMode, setMode }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
