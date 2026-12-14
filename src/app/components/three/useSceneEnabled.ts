"use client";

import { useEffect, useState } from "react";

interface NetworkInformation {
  saveData?: boolean;
}

/**
 * Returns true when 3D scenes should run: motion is allowed, the user isn't
 * on a save-data connection, and (optionally) the viewport is wide enough.
 */
export function useSceneEnabled(minWidth = 0): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wideEnough = window.matchMedia(`(min-width: ${minWidth}px)`);
    const connection = (navigator as Navigator & { connection?: NetworkInformation })
      .connection;

    const update = () => {
      setEnabled(
        !reducedMotion.matches && !connection?.saveData && wideEnough.matches
      );
    };

    update();
    reducedMotion.addEventListener("change", update);
    wideEnough.addEventListener("change", update);

    return () => {
      reducedMotion.removeEventListener("change", update);
      wideEnough.removeEventListener("change", update);
    };
  }, [minWidth]);

  return enabled;
}
