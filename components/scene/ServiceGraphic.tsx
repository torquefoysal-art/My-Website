"use client";

import { useEffect, useRef } from "react";
import type { createSculpture } from "./Blueprint";
import s from "@/components/site/Practice.module.css";

export function ServiceGraphic({ index }: { index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sculpture = useRef<ReturnType<typeof createSculpture>>(null);
  const current = useRef(index);

  useEffect(() => {
    current.current = index;
    sculpture.current?.select(index);
  }, [index]);

  useEffect(() => {
    const surface = canvas.current!;
    let disposed = false;
    function release() {
      sculpture.current?.dispose();
      sculpture.current = null;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./Blueprint").then(({createSculpture}) => {
        if (!disposed) sculpture.current = createSculpture(surface, current.current);
      }).catch(release);
    }, {rootMargin:"380px"});
    observer.observe(surface);
    surface.addEventListener("webglcontextlost", release);
    return () => {
      disposed = true;
      observer.disconnect();
      surface.removeEventListener("webglcontextlost", release);
      release();
    };
  }, []);

  return <div className={s.scene} aria-hidden="true">
    <canvas ref={canvas} />
    <svg viewBox="0 0 400 400" fill="none">
      <defs>
        <linearGradient id="capability-glass" x2=".85" y2=".9">
          <stop stopColor="#92d2ff"/><stop offset=".32" stopColor="#0650ef"/>
          <stop offset=".62" stopColor="#4d89ff"/><stop offset="1" stopColor="#b0e3ff"/>
        </linearGradient>
      </defs>
      <g transform={`translate(200 200) rotate(${index * 35 - 25})`} stroke="url(#capability-glass)" strokeWidth="1.2">
        {Array.from({length:74}, (_, i) => <ellipse key={i} rx={118 + 6*(index%3)} ry={64 + index*6}
          transform={`rotate(${i*360/74}) translate(${58-index*2} 0) rotate(${i*180/74})`} />)}
      </g>
    </svg>
  </div>;
}
