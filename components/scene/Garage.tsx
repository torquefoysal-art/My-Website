"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ArrowsOutSimpleIcon, ArrowsInSimpleIcon, CubeIcon, CubeTransparentIcon } from "@phosphor-icons/react";
import type { createStudio } from "./studio";

type Controller = ReturnType<typeof createStudio>;

export function Garage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<Controller>(null);
  const [state, setState] = useState<"loading" | "live" | "fallback">("loading");
  const [mesh, setMesh] = useState(false);
  const [large, setLarge] = useState(false);

  useEffect(() => {
    const el = canvas.current!;
    let disposed = false;
    function fallback() {
      controls.current?.dispose();
      controls.current = null;
      setState("fallback");
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./studio").then(({ createStudio }) => {
        if (disposed) return;
        controls.current = createStudio(el);
        if (!controls.current) fallback();
        else setState("live");
      }).catch(() => { if (!disposed) fallback(); });
    }, { rootMargin: "400px" });
    observer.observe(el);
    el.addEventListener("webglcontextlost", fallback);
    return () => {
      disposed = true;
      el.removeEventListener("webglcontextlost", fallback);
      observer.disconnect();
      controls.current?.dispose();
    };
  }, []);

  return (
    <div id="garage" className="garage" role="group" aria-label="3D garage">
      <div className="garage-label flex items-center justify-between">
        <strong>3D Garage</strong>
        <span>{state === "live" ? "Drag to rotate" : state === "loading" ? "Loading model…" : "Static preview"}</span>
      </div>
      <div className={`stage ${state}`}>
        <canvas ref={canvas} aria-label="3D model of Foysal’s concept motorcycle" />
      </div>
      {state === "live" && <div className="flex flex-wrap justify-center gap-3">
        <button className="circle" aria-label="Rotate left" title="Rotate left" onClick={() => controls.current?.turn(-1)}><ArrowCounterClockwiseIcon size={20}/></button>
        <button className="circle" aria-label="Rotate right" title="Rotate right" onClick={() => controls.current?.turn(1)}><ArrowClockwiseIcon size={20}/></button>
        <button className="circle" aria-label="Wireframe" title="Wireframe" aria-pressed={mesh}
          onClick={() => { controls.current?.wireframe(!mesh); setMesh(!mesh); }}>
          {mesh ? <CubeIcon size={20}/> : <CubeTransparentIcon size={20}/>}
        </button>
        <button className="circle" aria-label="Zoom in" title={large ? "Zoom out" : "Zoom in"} aria-pressed={large}
          onClick={() => { controls.current?.zoom(!large); setLarge(!large); }}>
          {large ? <ArrowsInSimpleIcon size={19}/> : <ArrowsOutSimpleIcon size={19}/>}
        </button>
      </div>}
      {state === "fallback" && <p className="muted text-sm text-center">Enable WebGL to rotate the bike in 3D.</p>}
    </div>
  );
}
