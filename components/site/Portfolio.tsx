"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowLeftIcon, ArrowDownIcon, ArrowRightIcon, ArrowUpRightIcon, XIcon } from "@phosphor-icons/react";

const categories = ["All work", "Websites", "Mobile apps", "Brand design"];
const projects = [
  { title:"Atelier Venn", id:"venn", group:1, focus:"Architecture website",
    description:"An architecture practice needs the buildings to speak first. The home page opens on one residence, with a project index and a direct route to the studio behind it." },
  { title:"Volt", id:"volt", group:2, focus:"Mobile banking",
    description:"A pair of account screens puts the balance, recent payments and spending breakdown within reach of one thumb. Lime highlights separate the actions from the account history." },
  { title:"Orlo Audio", id:"orlo", group:1, focus:"E-commerce website",
    description:"A single-product storefront pairs a close look at the headphones with finish options, price and a clear purchase button. The buying decision fits on one screen." },
  { title:"Traxa", id:"traxa", group:3, focus:"Logistics identity",
    description:"A freight company needs a mark that reads at a distance. The slanted symbol, orange panels and heavy lettering carry across small labels and large fleet graphics." },
  { title:"Waypeak", id:"waypeak", group:2, focus:"Travel booking app",
    description:"From an Alpine photograph to a booked hike, the key decision is a date. The trip screen keeps the itinerary, open dates and price together so hikers can compare options." },
  { title:"Ostra Botanics", id:"ostra", group:1, focus:"Skincare storefront",
    description:"A product page for a botanical serum. A quiet palette and close-up product photography leave room for the formula, its ingredients and the next step to purchase." },
  { title:"Form Week", id:"form", group:3, focus:"Festival identity",
    description:"A graphic design festival needs a family of posters that works as a set. Each edition changes the geometry while keeping dates and venue in a consistent reading order." },
  { title:"Forna", id:"forna", group:1, focus:"Restaurant website",
    description:"Visitors deciding where to eat usually want to see the food, check the menu or find the restaurant. The first screen gives them all three, with the pizza front and center." },
  { title:"Metriclane", id:"metriclane", group:1, focus:"Analytics dashboard",
    description:"A reporting workspace for a small sales team. It places channel performance next to the revenue curve, so a change in sales has context before anyone opens a spreadsheet." },
  { title:"Tempo Run", id:"tempo", group:2, focus:"Fitness tracking app",
    description:"Two views for two moments in a runner’s day. A quick check shows today’s activity. After the run, a separate screen breaks down pace, route and training history." },
  { title:"Mallow Coffee", id:"mallow", group:3, focus:"Brand & packaging",
    description:"A coffee range with a shared blue identity. A large wordmark holds the family together while the individual packs give shoppers a way to distinguish the blends." },
  { title:"Event Horizon", id:"horizon", group:1, focus:"Editorial website",
    description:"An astronomy journal built around the first few seconds of discovery. An image fills the spread, while a short title and a single reading link lead into the story." },
];

export function Portfolio({samples}:{samples:ReactNode[]}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [group,setGroup] = useState(0);
  const [index,setIndex] = useState(0);
  const visible = projects.map((p,i)=>({...p,art:samples[i]})).filter(p=>!group || p.group===group);
  const current = visible[index];
  function advance(by:number) {
    setIndex((index + by + visible.length)%visible.length);
    dialog.current?.scrollTo({ top:0,behavior:"instant" });
  }
  return (
    <div className="wrap gallery" id="designs">
      <div className="gallery-head">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h2 className="section-title" id="portfolio-heading">Design concepts<em>.</em></h2>
        </div>
        <p className="body-copy">Explore twelve original concepts in detail or <a className="demo-link" href="#garage">try the 3D configurator <ArrowDownIcon size={17}/></a></p>
      </div>
      <div className="filters" role="group" aria-label="Filter projects">
        {categories.map((category,i)=><button type="button" aria-pressed={group===i} key={category}
          onClick={()=>{setGroup(i);setIndex(0);}}>{category}<sup>{i?projects.filter(p=>p.group===i).length:projects.length}</sup></button>)}
        <span className="sr-only" aria-live="polite">{visible.length} concepts shown</span>
      </div>
      <div className="pieces" key={group}>
        {visible.map((project,i)=><article className="piece" key={project.id}>
          <div className="picture" data-project={project.id}>{project.art}</div>
          <h3>
            <button type="button" aria-haspopup="dialog" onClick={()=>{setIndex(i);dialog.current?.showModal();}}>
              {project.title}<ArrowUpRightIcon size={23}/>
            </button>
          </h3>
          <p>{project.focus}</p>
        </article>)}
      </div>
      <dialog className="viewer" ref={dialog} aria-labelledby="project-title" onKeyDown={e=>{
        if(e.key==="ArrowRight") advance(1);
        if(e.key==="ArrowLeft") advance(-1);
      }} onClick={e=>{if(e.target===dialog.current) dialog.current.close();}}>
        <div className="viewer-inner">
          <div className="viewer-toolbar">
            <span>Concept {String(index+1).padStart(2,"0")} / {String(visible.length).padStart(2,"0")}</span>
            <button type="button" className="circle" aria-label="Previous project" onClick={()=>advance(-1)}><ArrowLeftIcon size={19}/></button>
            <button type="button" className="circle" aria-label="Next project" onClick={()=>advance(1)}><ArrowRightIcon size={19}/></button>
            <button type="button" className="circle" aria-label="Close preview" onClick={()=>dialog.current?.close()}><XIcon size={19}/></button>
          </div>
          <div className="viewer-layout" key={current.id} aria-live="polite">
            <div className="picture">{current.art}</div>
            <div className="viewer-info">
              <p className="eyebrow">{current.focus}</p>
              <h3 id="project-title">{current.title}</h3>
              <p className="body-copy">{current.description}</p>
              <a className="inline-link" href="#contact" onClick={()=>dialog.current?.close()}>Discuss a project <ArrowUpRightIcon size={17}/></a>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
