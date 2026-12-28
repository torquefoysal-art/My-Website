"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownIcon, ArrowDownRightIcon, PauseIcon, PlayIcon, ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import type { createRide } from "@/components/scene/circuit";

function ease(value: number, low = 0, high = 1) {
  const t = Math.max(0, Math.min(1, (value-low)/(high-low)));
  return t*t*(3-2*t);
}

// A single scroll position controls both the 3D camera and the DOM choreography.
// Playing the sequence moves the page itself. Any normal scroll input takes it back.
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const play = useRef<() => void>(() => {});
  const [playing,setPlaying] = useState(false);
  const [scene,setScene] = useState(0);

  useEffect(() => {
    const node = root.current!;
    const screen = node.firstElementChild as HTMLElement;
    const stage = canvas.current!;
    const lead = node.querySelector<HTMLElement>(".hero-copy")!;
    const finish = node.querySelector<HTMLElement>(".work-portal")!;
    const planes = node.querySelectorAll<HTMLElement>(".flyer");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let rider: ReturnType<typeof createRide>;
    let visible = false, dead = false, frame = 0, last = 0, start = 0, t = 0;
    let tx = 0, ty = 0, x = 0, y = 0, from = 0, playback = 0, phase = 0;
    let duration = 0, previous = -1;
    function request() {
      if (!frame && visible && !document.hidden && !dead) frame = requestAnimationFrame(draw);
    }
    function stop() {
      if (!playback) return;
      playback = 0;
      setPlaying(false);
    }
    function fallback() {
      delete stage.dataset.ready;
      rider?.dispose();
      rider = undefined;
    }
    function update(p:number) {
      if (previous === p) return;
      previous = p;
      const leaving = ease(p,0,.195);
      const open = ease(p,.34,.74);
      // The last pair has cleared the center by .725, before the lettering appears.
      const end = ease(p,.725,.785);
      const more = ease(p,.744,.787);
      screen.style.setProperty("--ride",String(p));
      screen.style.setProperty("--open",String(open));
      screen.style.setProperty("--enter",String(1-leaving));
      screen.style.setProperty("--clear",String(ease(p,.56,.73)));
      screen.style.setProperty("--finish",String(end));
      screen.style.setProperty("--more",String(more));
      lead.inert = leaving > .86;
      finish.inert = more < .7;
      const next = p<.23 ? 0 : p<.66 ? 1 : 2;
      if (phase !== next) { phase = next; setScene(next); }
      planes.forEach((panel,i) => {
        const passCamera = i >= 4;
        const pair = Math.floor(i/2);
        const fly = passCamera ? ease(p,.485,.718) : ease(p,.49 + .022*pair,.72 + .022*pair);
        panel.style.setProperty("--lift",String(ease(fly,0,.54)));
        if (passCamera) panel.style.setProperty("--depart",String(ease(fly,.75,1)));
        panel.style.setProperty("--flight",String(fly));
      });
    }
    function draw(now:number) {
      frame = 0;
      const reduced = motion.matches;
      const rect = node.getBoundingClientRect();
      const length = Math.max(1, rect.height - screen.offsetHeight);
      let p = Math.max(0,Math.min(1,-rect.top/length));
      if (playback && !reduced) {
        const elapsed = (now-playback)/duration;
        p = from + (1-from)*ease(elapsed);
        window.scrollTo({ top:window.scrollY+rect.top+length*p, behavior:"instant" });
        if (elapsed >= 1) stop();
      }
      if (reduced) { p = 0; stop(); }
      update(p);
      const delta = Math.min(.07,(now-last)/1000);
      if (rider) {
        if (!start) start = now;
        last = now;
        t += delta;
        x += (tx-x)*delta*4;
        y += (ty-y)*delta*4;
        const intro = reduced ? 1 : 1-Math.pow(1-Math.min(1,(now-start)/1550+p*12),4);
        rider.render(reduced ? 0 : t, p, intro, reduced ? 0 : x, reduced ? 0 : y);
      }
      const settling = Math.abs(tx-x)+Math.abs(ty-y)>.009;
      if (!reduced && (playback || (rider && p<.98 && (now-start<2150 || settling)))) request();
    }
    play.current = () => {
      if (playback) return stop();
      const box = node.getBoundingClientRect();
      from = Math.max(0,-box.top/Math.max(1,box.height-screen.offsetHeight));
      if (from>=.66) from = 0;
      duration = Math.max(1200, (1-from)*6200);
      playback = performance.now();
      setPlaying(true);
      request();
    };
    function pointer(e:PointerEvent) {
      if (e.pointerType !== "mouse" || motion.matches || previous>.55) return;
      request();
      tx = e.clientX/window.innerWidth-.5;
      ty = e.clientY/window.innerHeight-.5;
    }
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      if (visible) request();
      else stop();
    });
    observer.observe(node);
    import("@/components/scene/circuit").then(({createRide})=>{
      if (!dead) { rider = createRide(stage); request(); }
    }).catch(error => {console.warn("3D preview unavailable", error); fallback();});
    const inputs = ["wheel","touchstart","keydown","pointerdown"];
    function interrupt(event:Event) {
      if (event.type !== "wheel" && event.target instanceof Element && event.target.closest(".ride-toggle")
        && (!(event instanceof KeyboardEvent) || ["Enter"," "].includes(event.key))) return;
      stop();
    }
    inputs.forEach(event=>window.addEventListener(event,interrupt,{passive:true}));
    stage.addEventListener("webglcontextlost",fallback);
    window.addEventListener("scroll",request,{passive:true});
    window.addEventListener("pointermove",pointer,{passive:true});
    window.addEventListener("resize",request);
    document.addEventListener("visibilitychange",request);
    motion.addEventListener("change",request);
    return () => {
      dead = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      inputs.forEach(event=>window.removeEventListener(event,interrupt));
      window.removeEventListener("scroll",request);
      window.removeEventListener("pointermove",pointer);
      window.removeEventListener("resize",request);
      document.removeEventListener("visibilitychange",request);
      motion.removeEventListener("change",request);
      stage.removeEventListener("webglcontextlost",fallback);
      fallback();
    };
  }, []);

  return (
    <section id="home" className="ride" aria-labelledby="name" ref={root}>
      <div className="film">
        <div className="horizon" aria-hidden="true"/>
        <div className="bike-poster" aria-hidden="true"/>
        <canvas ref={canvas} aria-hidden="true"/>
        <div className="shading" aria-hidden="true"/>
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">Independent digital studio</p>
            <h1 id="name">Websites<span>.</span><br/>Apps<span>.</span> <em>Brands.</em></h1>
            <p className="lede">I’m Foysal Islam. I build websites and mobile apps, design brands and help businesses get found in search.</p>
            <a href="#work" className="action primary">Explore work <ArrowDownRightIcon weight="bold" size={19}/></a>
          </div>
        </div>
        <div className="flythrough" aria-hidden="true">
          {["venn","volt","waypeak","form","forna","orlo"].map(key=>
            <div key={key} className="flyer" style={{backgroundImage:'url(/samples/flight-'+key+'.webp)'}}/>
          )}
        </div>
        <div className="work-portal" inert>
          <p className="portal-kicker">Portfolio</p>
          <h2 className="portal-title"><span>Selected</span> <em>Work</em></h2>
          <a href="#work">Explore projects <ArrowDownIcon size={17}/></a>
        </div>
        <div className="wrap film-bar">
          <button type="button" className="ride-toggle" onClick={()=>play.current()}>
            <span>{playing ? <PauseIcon size={15} weight="fill"/> : scene === 2 ? <ArrowCounterClockwiseIcon size={17}/> : <PlayIcon weight="fill" size={14}/>}</span>
            {playing ? "Pause intro" : scene === 2 ? "Replay intro" : "Play intro"}
          </button>
          <div className="scroll-hint"><span/>Scroll to explore</div>
          <div className="chapter" aria-hidden="true">0{scene+1} <i/> 03</div>
        </div>
      </div>
    </section>
  );
}
