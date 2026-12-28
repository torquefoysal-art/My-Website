"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownRightIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, ListIcon, SquaresFourIcon, XIcon,
} from "@phosphor-icons/react";
import s from "./Portfolio.module.css";

const categories = ["All work", "Websites", "Mobile apps", "Brand design"];
const projects = [
  {
    title:"Atelier Venn", id:"venn", group:1, focus:"Architecture website",
    brief:"How can a practice introduce its work before a visitor reads a word?",
    approach:"A coastal home fills the first screen. The studio name sits low, leaving the architecture in view. A small project counter invites visitors to browse six residences. A contact link stays in the top corner.",
  },
  {
    title:"Volt", id:"volt", group:2, focus:"Mobile banking",
    brief:"Two everyday questions shape Volt. How much can I spend, and where did it go?",
    approach:"The balance and transfer controls share the first screen. The second pairs a monthly chart with spending categories. Lime marks the selected period so it stays easy to find on a dark screen.",
  },
  {
    title:"Orlo Audio", id:"orlo", group:1, focus:"E-commerce website",
    brief:"A shopper should be able to judge the materials before opening the product page.",
    approach:"The large photograph brings the stitching and brushed metal close enough to inspect. The finish selector sits just below it, with the price alongside the shop button.",
  },
  {
    title:"Traxa", id:"traxa", group:3, focus:"Logistics identity",
    brief:"A freight label has to identify both the carrier and the destination in a glance.",
    approach:"Two orange chevrons give Traxa a recognizable mark. On the shipping label, the airport codes take priority, with a smaller wordmark and a clear space for the barcode.",
  },
  {
    title:"Waypeak", id:"waypeak", group:2, focus:"Travel booking app",
    brief:"A mountain view starts the search. Difficulty, time and cost decide the trip.",
    approach:"The same ridge appears on both screens to keep the destination familiar. On the booking screen, a row of dates sits between the route details and the price per person.",
  },
  {
    title:"Ostra Botanics", id:"ostra", group:1, focus:"Skincare storefront",
    brief:"Introduce a daily serum to someone who has never heard of the brand.",
    approach:"The product photograph sets the palette for the storefront. One sentence names the key ingredients beside a direct link to the serum, while the wider range stays accessible from the menu.",
  },
  {
    title:"Form Week", id:"form", group:3, focus:"Festival identity",
    brief:"Three different posters need to announce the same festival across a city.",
    approach:"The dates and oversized title occupy the same corners on every poster. A family of geometric prints changes shape and color, giving each street placement its own rhythm.",
  },
  {
    title:"Forna", id:"forna", group:1, focus:"Restaurant website",
    brief:"What does the pizza look like, what else is on the menu, and how do I get there?",
    approach:"A close crop shows the char on the crust. The menu follows the headline, and a short navigation bar keeps directions in reach for diners already on their way.",
  },
  {
    title:"Metriclane", id:"metriclane", group:1, focus:"Analytics dashboard",
    brief:"Give a sales team a useful starting point for its weekly review.",
    approach:"Revenue, orders and conversion sit in one row for a quick comparison. Below, a six-month trend and a channel breakdown let the team see when sales moved and where customers came from.",
  },
  {
    title:"Tempo Run", id:"tempo", group:2, focus:"Fitness tracking app",
    brief:"A runner needs different information before lacing up and after getting home.",
    approach:"The home screen gives distance and the start button the most space. The completed run pairs a route map with pace bars so the runner can revisit the shape of the session.",
  },
  {
    title:"Mallow Coffee", id:"mallow", group:3, focus:"Brand & packaging",
    brief:"Help shoppers recognize a range of coffees from the other side of the aisle.",
    approach:"An oversized wordmark and a shared blue palette give the packs a family resemblance. The smaller details reward a closer look when a shopper picks up a bag.",
  },
  {
    title:"Event Horizon", id:"horizon", group:1, focus:"Editorial website",
    brief:"Invite a reader into an astronomy story through the photograph that inspired it.",
    approach:"The Cosmic Cliffs stretch across the cover. A short headline opens a path into the story, while the object number, image credit and atlas link offer context for readers who want to dig deeper.",
  },
];

const number = (n:number) => String(n).padStart(2,"0");

export function Portfolio({ samples }: { samples: ReactNode[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{x:number;y:number} | null>(null);
  const [group,setGroup] = useState(0);
  const [compact,setCompact] = useState(false);
  const [hovered,setHovered] = useState(0);
  const [index,setIndex] = useState<number | null>(null);
  const visible = projects.map((project,i)=>({...project,art:samples[i]})).filter(p=>!group || p.group===group);
  const current = index === null ? null : visible[index];

  useEffect(() => {
    function openConcept(event: Event) {
      if (!(event instanceof CustomEvent)) return;
      const position = projects.findIndex(project=>project.id===event.detail);
      if (position === -1) return;
      setGroup(0);
      setHovered(position);
      setIndex(position);
    }
    window.addEventListener("open-concept",openConcept);
    return ()=>window.removeEventListener("open-concept",openConcept);
  }, []);

  useEffect(() => {
    const viewer = dialog.current;
    if (!viewer || index === null) return;
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
  }, [index]);

  function advance(by:number) {
    setIndex(i => i === null ? null : (i + by + visible.length) % visible.length);
  }

  return (
    <section className={`wrap gallery ${s.gallery}`} id="designs" aria-labelledby="portfolio-heading">
      <div className={`gallery-head ${s.head}`}>
        <div>
          <p className="eyebrow">Portfolio</p>
          <h2 className="section-title" id="portfolio-heading">Design <em>concepts.</em></h2>
        </div>
        <a className={`demo-link ${s.link}`} href="#garage">Explore the 3D showroom <ArrowDownRightIcon size={18}/></a>
      </div>
      <div className={s.bar}>
        <div className={`filters ${s.filters}`} role="group" aria-label="Filter projects">
          {categories.map((category,i) => <button type="button" aria-pressed={group===i} key={category}
            onClick={()=>{setGroup(i);setHovered(0);}}>
            {category}<sup aria-hidden="true">{i?projects.filter(p=>p.group===i).length:projects.length}</sup>
          </button>)}
          <span className="sr-only" aria-live="polite">{visible.length} concepts shown</span>
        </div>
        <div className={s.views} role="group" aria-label="View projects">
          <button type="button" aria-pressed={!compact} onClick={()=>setCompact(false)}><SquaresFourIcon size={19}/>Gallery</button>
          <button type="button" aria-pressed={compact} onClick={()=>setCompact(true)}><ListIcon size={19}/>Index</button>
        </div>
      </div>
      <div className={compact?s.index:s.grid} key={group}>
        <div className={`pieces ${s.pieces}`}>
          {visible.map((project,i)=><article className={`piece ${s.piece}`} key={project.id}
            data-preview={compact && hovered===i} onPointerEnter={compact?()=>setHovered(i):undefined}>
            <div className={`picture ${s.picture}`} data-project={project.id}>{project.art}</div>
            <div className={s.caption}>
              <span className={s.number} aria-hidden="true">{number(i+1)}</span>
              <h3>
                <button type="button" aria-haspopup="dialog" onFocus={compact?()=>setHovered(i):undefined} onClick={()=>setIndex(i)}>
                  {project.title}
                </button>
              </h3>
              <p>{project.focus}</p>
              <ArrowUpRightIcon className={s.arrow} aria-hidden="true"/>
            </div>
          </article>)}
        </div>
        {compact && <div className={s.preview}>
          <div className={`picture ${s.picture}`} key={hovered}>{visible[hovered].art}</div>
          <button type="button" aria-label={`Preview ${visible[hovered].title}`} aria-haspopup="dialog" onClick={()=>setIndex(hovered)}/>
        </div>}
      </div>
      <dialog className={`viewer ${s.viewer}`} ref={dialog} aria-labelledby="project-title"
        onClose={()=>{setIndex(null);touch.current=null;}}
        onKeyDown={e=>{
          if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowRight","ArrowLeft"].includes(e.key)) return;
          e.preventDefault();
          advance(e.key==="ArrowRight"?1:-1);
        }}>
        <div className={`viewer-toolbar ${s.toolbar}`}>
          <span>Concept <b>{number((index??0)+1)}</b> / {number(visible.length)}</span>
          <button type="button" aria-label="Previous project" onClick={()=>advance(-1)}><ArrowLeftIcon size={21}/></button>
          <button type="button" aria-label="Next project" onClick={()=>advance(1)}><ArrowRightIcon size={21}/></button>
          <button type="button" aria-label="Close preview" onClick={()=>dialog.current?.close()}><XIcon size={20}/></button>
        </div>
        <div className={`viewer-inner ${s.inner}`} aria-live="polite" aria-atomic="true"
          onTouchStart={e=>{
            const point = e.touches[0];
            touch.current = e.touches.length === 1 ? {x:point.clientX,y:point.clientY} : null;
          }}
          onTouchCancel={()=>{touch.current=null;}}
          onTouchEnd={e=>{
            if (!touch.current) return;
            const point = e.changedTouches[0];
            const dx = point.clientX - touch.current.x;
            const dy = point.clientY - touch.current.y;
            touch.current = null;
            if (Math.abs(dx)>Math.max(52,Math.abs(dy)*1.6)) advance(dx<0?1:-1);
          }}>
          {current && <div className={`viewer-layout ${s.detail}`} key={current.id}>
            <div className={`picture ${s.picture}`}>{current.art}</div>
            <div className={`viewer-info ${s.info}`}>
              <p className={s.category}>{current.focus}</p>
              <h3 id="project-title">{current.title}</h3>
              <p className={s.brief}>{current.brief}</p>
              <p className={s.approach}>{current.approach}</p>
              <a className={s.link} href="#contact" onClick={()=>dialog.current?.close()}>Discuss a project <ArrowUpRightIcon size={17}/></a>
            </div>
          </div>}
        </div>
      </dialog>
    </section>
  );
}
