"use client";

import { useEffect, useState } from "react";

interface NetworkInformation {
  saveData?: boolean;
}

export function useSceneEnabled(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wideScreen = window.matchMedia("(min-width: 768px)");
    const connection = (navigator as Navigator & { connection?: NetworkInformation })
      .connection;

    const update = () => {
      setEnabled(
        wideScreen.matches && !reducedMotion.matches && !connection?.saveData
      );
    };

    update();
    reducedMotion.addEventListener("change", update);
    wideScreen.addEventListener("change", update);

    return () => {
      reducedMotion.removeEventListener("change", update);
      wideScreen.removeEventListener("change", update);
    };
  }, []);

  return enabled;
}
