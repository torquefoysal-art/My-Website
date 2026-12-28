"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowClockwiseIcon, ArrowCounterClockwiseIcon, MagnifyingGlassPlusIcon, MagnifyingGlassMinusIcon } from "@phosphor-icons/react";
import type { createStudio } from "./studio";

type Controller = ReturnType<typeof createStudio>;
const colors = [
  ["Carbon", "#121417"], ["Cobalt", "#1641fc"], ["Porcelain", "#f7f4ea"], ["Champagne", "#c69955"],
] as const;

export function Garage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<Controller>(null);
  const [state, setState] = useState<"loading" | "live" | "fallback">("loading");
  const [selected, setSelected] = useState(0);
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
    }, { rootMargin: "620px" });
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
    <article className="showroom" id="garage" aria-labelledby="bike-heading">
      <div className="wrap project-grid">
        <div className="project-caption">
          <div className="index-label"><b>01</b> Interactive web</div>
          <h3 id="bike-heading">3D product<br/>configurator<em>.</em></h3>
          <p>See how a customer can compare paint finishes, rotate the bike and zoom in on the details before ordering.</p>
          {state === "live" ? <div className="swatches" role="group" aria-label="Paint finish">
            {colors.map(([name, value], i) =>
              <button key={name} aria-pressed={selected === i} aria-label={name} title={name}
                onClick={() => { controls.current?.paint(value); setSelected(i); }}>
                <span style={{backgroundColor:value}} />
              </button>
            )}
            <span aria-live="polite">{colors[selected][0]}</span>
          </div> : <p className="preview-note">{state === "loading" ? "Loading interactive preview…" : "Static preview · WebGL unavailable"}</p>}
        </div>
        <div className="product-view">
          <div className={`stage ${state}`}>
            <canvas ref={canvas} aria-label="Interactive 3D motorcycle. Drag horizontally to spin or use the rotation buttons."/>
          </div>
          {state === "live" && <div className="bike-controls">
            <button className="circle" aria-label="Rotate left" title="Rotate left" onClick={() => controls.current?.turn(-1)}><ArrowCounterClockwiseIcon size={19}/></button>
            <button className="circle" aria-label="Rotate right" title="Rotate right" onClick={() => controls.current?.turn(1)}><ArrowClockwiseIcon size={19}/></button>
            <button className="circle" aria-label={large ? "Zoom out" : "Zoom in"} aria-pressed={large}
              onClick={() => { controls.current?.zoom(!large); setLarge(!large); }}>
              {large ? <MagnifyingGlassMinusIcon size={20}/> : <MagnifyingGlassPlusIcon size={20}/>}
            </button>
            <span>Drag to rotate</span>
          </div>}
        </div>
      </div>
    </article>
  );
}
