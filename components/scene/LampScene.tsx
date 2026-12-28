"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { createLampScene } from "./lamps";

const fill: CSSProperties = {
  position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none",
};

// A matching illustration keeps the table and light in the same position before
// the scene loads, or when a browser has no GPU context available.
function Still({ index }: { index: number }) {
  const id = useId();
  const paint = (name:string) => `url(#${id}-${name})`;
  return (
    <svg viewBox="0 0 500 500" style={fill} aria-hidden="true">
      <defs>
        <radialGradient id={id+"-pool"}>
          <stop stopColor="#ffcc81" stopOpacity=".87" />
          <stop offset=".56" stopColor="#ff9d41" stopOpacity=".32" />
          <stop offset="1" stopColor="#ff9d41" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id+"-shadow"}>
          <stop stopColor="#090300" stopOpacity=".95"/>
          <stop offset=".5" stopColor="#090300" stopOpacity=".72"/>
          <stop offset="1" stopColor="#090300" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id={id+"-steel"} cx=".21" cy=".36" r=".65">
          <stop stopColor="#787675"/><stop offset=".5" stopColor="#282522"/>
          <stop offset=".87" stopColor="#100e0e"/><stop offset="1" stopColor="#24201d"/>
        </radialGradient>
        <linearGradient id={id+"-metal"}>
          <stop stopColor="#422512"/><stop offset=".28" stopColor="#d5954a"/>
          <stop offset=".38" stopColor="#ffde94"/><stop offset=".68" stopColor="#a86525"/>
          <stop offset=".84" stopColor="#5a340f"/><stop offset="1" stopColor="#dcab66"/>
        </linearGradient>
        <radialGradient id={id+"-paper"} cx=".45" cy=".46" r=".62">
          <stop stopColor="#fffff2"/><stop offset=".57" stopColor="#ffe9b9"/>
          <stop offset="1" stopColor="#d78542"/>
        </radialGradient>
      </defs>
      <ellipse cx="250" cy="410" rx="250" ry="71" fill={paint("pool")}/>
      {index === 2 ? <circle cx="176" cy="153" r="106" fill={paint("pool")}/> :
        <ellipse cx="246" cy={index === 0 ? 253 : 226} rx="193" ry={index === 0 ? 82 : 186} fill={paint("pool")}/>}
      {index !== 1 && <ellipse cx="250" cy="406" rx="92" ry="16" fill={paint("shadow")}/>}
      {index === 0 ? <>
        <path fill={paint("steel")} d="M122 225a128 128 0 0 1 256 0Z" stroke="#b5a292" strokeWidth=".7"/>
        <ellipse cx="250" cy="225" rx="128" ry="7" fill="#fff2bf" stroke="#efae52" strokeWidth="2"/>
        <path fill={paint("steel")} d="M226 225h48l41 177q-65 15-130 0Z" stroke="#c49565" strokeWidth="1.6"/>
      </> : index === 1 ? <>
        <g fill={paint("shadow")}>
          <ellipse cx="175" cy="410" rx="14" ry="4"/>
          <ellipse cx="325" cy="410" rx="14" ry="4"/>
          <ellipse cx="250" cy="392" rx="14" ry="4"/>
        </g>
        <path fill="none" stroke="#110f0c" strokeWidth="4"
          d="M220 132c0-37 60-37 60 0M250 337v55M209 344l-34 66M291 344l34 66"/>
        <rect x="117" y="124" width="266" height="231" rx="114" fill={paint("paper")}/>
        {Array.from({length:17},(_,i)=>{
          const x = Math.sqrt(1-((i-8)/9)**2)*114+19;
          return <path key={i} fill="none" stroke="#95552455" strokeWidth="1.8"
            d={`M${250-x} ${135+13*i}q${x} 7 ${2*x} 0`}/>;
        })}
      </> :
        <g fill={paint("metal")}>
          <path d="M199 393v10c0 11 112 11 112 0v-10Z"/>
          <ellipse cx="255" cy="393" rx="56" ry="6" fill="#deae75"/>
          <rect x="251" y="93" width="9" height="307"/>
          <rect x="218" y="93" width="42" height="9" rx="4"/>
          <g transform="translate(200 113) rotate(29)">
            <rect x="-25" y="-48" width="50" height="94" rx="3"/>
            <ellipse cy="46" rx="24" ry="8" fill="#fff3bd"/>
          </g>
        </g>}
    </svg>
  );
}

export function LampScene({ index }: { index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createLampScene>>(null);
  const current = useRef(index);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    current.current = index;
    scene.current?.select(index);
  }, [index]);

  useEffect(() => {
    const el = canvas.current!;
    let disposed = false;
    function fallback() {
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./lamps").then(({ createLampScene }) => {
        if (disposed) return;
        scene.current = createLampScene(el, current.current, () => setReady(true));
      }).catch(() => { if (!disposed) fallback(); });
    }, { rootMargin: "440px" });
    observer.observe(el);
    el.addEventListener("webglcontextlost", fallback);
    return () => {
      disposed = true;
      observer.disconnect();
      el.removeEventListener("webglcontextlost", fallback);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return <>
    {!ready && <Still index={index}/>}
    <canvas ref={canvas} style={fill} data-ready={ready || undefined} aria-hidden="true"/>
  </>;
}
