"use client";

import { useEffect, useRef } from "react";

export function SceneGate() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let disposed = false;
    let unload: (() => void) | undefined;
    function fallback() { delete el.dataset.ready; }
    el.addEventListener("webglcontextlost",fallback);
    import("./orbit").then(({mountOrbit}) => {
      if (!disposed) unload = mountOrbit(el);
    }).catch(fallback);
    return () => {
      disposed = true;
      el.removeEventListener("webglcontextlost",fallback);
      unload?.();
    };
  }, []);
  return <div className="hero-art" aria-hidden="true"><canvas ref={ref}/></div>;
}
