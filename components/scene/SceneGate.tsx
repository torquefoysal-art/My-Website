"use client";

import { useEffect, useRef } from "react";

export function SceneGate() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let unload: (() => void) | undefined;
    let disposed = false;

    async function refresh() {
      unload?.();
      unload = undefined;
      if (motion.matches) return;
      const { startAtmosphere } = await import("./atmosphere");
      if (!disposed && !motion.matches && !unload) unload = startAtmosphere(canvas);
    }

    void refresh();
    motion.addEventListener("change", refresh);
    return () => {
      disposed = true;
      motion.removeEventListener("change", refresh);
      unload?.();
    };
  }, []);
  return <canvas ref={ref} className="atmosphere" aria-hidden="true" />;
}
