"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CubeIcon } from "@phosphor-icons/react";
import { SceneGate } from "@/components/scene/SceneGate";

const scenes = [
  { image: "eclipse", alt: "A black superbike parked on wet asphalt beneath a fiery eclipse" },
  { image: "city", alt: "The tail of a black superbike in a city at night" },
  { image: "hangar", alt: "Side view of the superbike in a neon-lit hangar" },
];

export function Hero() {
  const [current, setCurrent] = useState(0);
  const swipe = useRef<{x: number; y: number} | null>(null);
  const step = (by: number) => setCurrent((n) => (n + by + scenes.length) % scenes.length);

  return (
    <section id="home" className="hero relative isolate" aria-labelledby="name"
      onTouchStart={event => {
        const touch = event.touches[0];
        swipe.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={event => {
        if (!swipe.current) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - swipe.current.x;
        const dy = touch.clientY - swipe.current.y;
        if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 2)) step(dx < 0 ? 1 : -1);
        swipe.current = null;
      }}>
      <div className="landscape" aria-hidden="true">
        {scenes.map(({image, alt}, index) =>
          <Image key={image} src={`/images/${image}.webp`} alt={alt} unoptimized
            fill preload={index === 0} className={index === current ? "active" : ""} />)}
      </div>
      <div aria-hidden="true" className="shade" />
      <SceneGate />
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <p className="eyebrow">Full-stack developer</p>
          <h1 id="name">
            <span>Foysal</span>{" "}
            <span>Islam</span>
          </h1>
          <p className="lede">I build websites, mobile apps, and SEO strategies that help businesses grow.</p>
          <div className="hero-actions flex items-center gap-4">
            <a href="#planner" className="action primary">Plan my project <ArrowUpRightIcon size={20} weight="bold" /></a>
            <a href="#garage" className="action ghost"><CubeIcon size={21}/>3D Garage</a>
          </div>
        </div>
        <div className="hero-base flex items-center justify-between">
          <a href="#services" className="scroll-link inline-flex items-center gap-3.5">
            <span className="mouse" aria-hidden="true" /> Scroll to explore
          </a>
          <div className="scene-picker flex items-center" role="group" aria-label="Motorcycle scenes">
            <span className="sr-only" aria-live="polite">{scenes[current].alt}</span>
            <div className="counter flex items-center" aria-hidden="true">
              <strong>0{current + 1}</strong>
              <span><i style={{ transform: `translateX(${current * 100}%)` }} /></span>
              03
            </div>
            <button type="button" className="circle" onClick={() => step(-1)} aria-label="Previous scene"><ArrowLeftIcon size={19} /></button>
            <button type="button" className="circle" onClick={() => step(1)} aria-label="Next scene"><ArrowRightIcon size={19} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
