"use client";

import { useEffect, useState } from "react";

interface NetworkInformation {
  saveData?: boolean;
}

export function useSceneEnabled(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: NetworkInformation })
      .connection;

    const update = () => {
      setEnabled(
        !reducedMotion.matches && !connection?.saveData
      );
    };

    update();
    reducedMotion.addEventListener("change", update);

    return () => {
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  return enabled;
}
