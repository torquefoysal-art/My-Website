"use client";

import { useRef, useEffect } from "react";
import { SampleB } from "@/components/samples/CollectionB";

const steps = [
  ["Discovery", "What does a visitor need before they can make a decision? For this headphone shop, the answer is a clear product photo, a price and a choice of finishes.", "Project brief and page layout"],
  ["Design", "I turn the layout into a prototype you can try on a phone. In the shop, you can check the finish and see where the purchase button takes you.", "Visual direction and prototype"],
  ["Development", "I build the screens and connect the services behind them. Each finish maps to a product variant, so the right item lands in the basket.", "Working site and integrations"],
  ["Launch & support", "We test a purchase from start to finish, check search indexing and make sure order notifications arrive. After launch, we look for where shoppers drop out.", "Launch checks and handover"],
];

export function Process() {
  const section = useRef<HTMLElement>(null);
  useEffect(()=>{
    const area = section.current!;
    const steps = Array.from(area.querySelectorAll("li"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update(){
      frame = 0;
      if (area.getBoundingClientRect().top>innerHeight || area.getBoundingClientRect().bottom<0) return;
      const first = steps[0].getBoundingClientRect();
      const last = steps[3].getBoundingClientRect();
      const focus = (innerWidth<768?.68:.53)*innerHeight;
      const p = Math.min(1,Math.max(0,(focus-first.top-first.height/2)/(last.top-first.top)));
      const active = Math.round(3*p);
      area.style.setProperty("--stage",String(motion.matches ? 1 : p));
      for (let i=0; i<steps.length; i++) steps[i].classList.toggle("in-view",active===i);
    }
    function queue(){ if (!frame) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue);
    motion.addEventListener("change",queue);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",queue);
      window.removeEventListener("resize",queue);
      motion.removeEventListener("change",queue);
    };
  },[]);
  return (
    <section id="process" className="process" ref={section} aria-labelledby="steps-title">
      <div className="wrap process-inner">
        <div className="process-label">
          <p className="eyebrow">Process</p>
          <h2 className="section-title" id="steps-title">From sketch<br/><em>to storefront.</em></h2>
        </div>
        <div className="layers" aria-hidden="true">
          <div className="assembly">
            <div className="plate sheet"/>
            <div className="plate frame">
              <svg viewBox="0 0 780 500" stroke="currentColor" strokeWidth="1.5" fill="none">
                <path d="M38 72H742 M40 28H116V51H40Z M355 39h77m32 0h77m31 0h77m49 0h42"/>
                <path d="M44 174h214v37H44Zm0 53h180v37H44Zm0 60h264m-264 13h213M39 445h190"/>
                <rect x="44" y="335" width="153" height="45" rx="22"/>
                <rect x="371" y="97" width="369" height="312" rx="6"/>
                <path d="m371 97 369 312m0-312L371 409" opacity=".44"/>
                <circle cx="726" cy="445" r="9"/><circle cx="699" cy="445" r="9"/><circle cx="672" cy="445" r="9"/>
              </svg>
            </div>
            <div className="plate product"><SampleB index={0}/></div>
          </div>
        </div>
        <ol className="steps">
          {steps.map(([name,description,output],i)=><li key={name}>
            <span>0{i+1}</span><h3>{name}</h3>
            <p>{description}</p>
            <strong>{output}</strong>
          </li>)}
        </ol>
      </div>
    </section>
  );
}
