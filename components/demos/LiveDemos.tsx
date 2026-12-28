"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowDownIcon, ArrowUpRightIcon, ArrowsOutSimpleIcon, ArrowsInSimpleIcon, ForkKnifeIcon, MotorcycleIcon, FirstAidKitIcon } from "@phosphor-icons/react";
import { useBrief } from "@/components/site/Planner";
import { Dealership } from "./Dealership";
import { Pharmacy } from "./Pharmacy";
import { Restaurant } from "./Restaurant";
import styles from "./LiveDemos.module.css";

const demos = [
  {
    id:"restaurant-crm", label:"Restaurant CRM", icon:ForkKnifeIcon, panel:Restaurant,
    prompt:"I’m interested in a reservation system like Bayleaf, with table availability, guest profiles and a schedule for the team.",
    action:"Plan a booking system",
  },
  {
    id:"bike-store", label:"Bike store", icon:MotorcycleIcon, panel:Dealership,
    prompt:"I’d like an online store like Torque, with product comparisons, appointment booking and checkout.",
    action:"Plan an online store",
  },
  {
    id:"pharmacy", label:"Pharmacy inventory", icon:FirstAidKitIcon, panel:Pharmacy,
    prompt:"I’d like a system like Medstock to record sales, track inventory and show the team when to reorder.",
    action:"Plan an inventory system",
  },
];

export function LiveDemos() {
  const [selected,setSelected] = useState(0);
  const {plan,setPlan} = useBrief();
  const customPlan = plan && !demos.some(d=>d.prompt===plan);
  const tabs = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [canExpand,setCanExpand] = useState(false);
  const [expanded,setExpanded] = useState(false);

  useEffect(()=>{
    function sync() {
      setCanExpand(!!document.fullscreenEnabled);
      setExpanded(document.fullscreenElement===stage.current);
    }
    sync();
    document.addEventListener("fullscreenchange",sync);
    return ()=>document.removeEventListener("fullscreenchange",sync);
  },[]);

  async function toggleSize() {
    try {
      if (expanded) await document.exitFullscreen();
      else await stage.current?.requestFullscreen();
    } catch {
      // An embedded browser may disallow fullscreen even if its API exists.
      setCanExpand(false);
      tabs.current?.scrollIntoView({block:"start"});
    }
  }


  useEffect(()=>{
    function readHash() {
      const index = demos.findIndex(item=>location.hash === "#"+item.id);
      if (index >= 0) setSelected(index);
    }
    readHash();
    window.addEventListener("hashchange",readHash);
    return ()=>window.removeEventListener("hashchange",readHash);
  },[]);

  function choose(index:number) {
    setSelected(index);
    const bar = tabs.current!;
    const item = bar.querySelectorAll("button")[index];
    item.focus({preventScroll:true});
    window.history.replaceState(window.history.state,"","#"+demos[index].id);
    const top = bar.getBoundingClientRect().top;
    if (!expanded && (top>innerHeight*.25 || top<64)) bar.scrollIntoView({ block:"start" });
  }

  function navigate(event:KeyboardEvent) {
    const len = demos.length;
    switch(event.key) {
      case "ArrowRight": choose((selected + 1)%len); break;
      case "ArrowLeft": choose((selected + len - 1)%len); break;
      case "Home": choose(0); break;
      case "End": choose(len - 1); break;
      default: return;
    }
    event.preventDefault();
  }

  return <section className={"wrap "+styles.live} aria-labelledby="demo-heading">
    <div className={styles.head}>
      <div>
        <p className="eyebrow">Interactive portfolio</p>
        <h2 className="section-title" id="demo-heading">Live <em>demos.</em></h2>
      </div>
      <div className={styles.intro}>
        <p>Seat a dinner guest, order a bike or ring up a sale. Try each workflow with sample data that resets on reload.</p>
        <a className="inline-link" href="#designs">View all 12 design concepts <ArrowDownIcon size={17}/></a>
      </div>
    </div>
    <div ref={stage} className={styles.stage}>
      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist" ref={tabs} aria-label="Business demos" onKeyDown={navigate}>
          {demos.map(({id,label,icon:Icon},i)=>
            <button key={id} type="button" id={id} role="tab" tabIndex={i===selected?0:-1}
              aria-selected={i===selected} aria-controls={id+"-panel"} onClick={()=>choose(i)}>
              <Icon size={22} aria-hidden="true"/>{label}
            </button>
          )}
        </div>
        {canExpand && <button type="button" className={styles.expand} aria-label={expanded ? "Exit full screen" : "View demo in full screen"}
          title={expanded ? "Exit full screen" : "View demo in full screen"} onClick={toggleSize}>
          {expanded ? <ArrowsInSimpleIcon size={20}/> : <ArrowsOutSimpleIcon size={20}/>}
        </button>}
      </div>
      {demos.map(({id,panel:Panel},i)=>
        <div className={styles.screen} id={id+"-panel"} key={id} role="tabpanel" aria-labelledby={id} hidden={i!==selected}>
          <Panel/>
        </div>
      )}
    </div>
    <div className={styles.next}>
      <span>Sample data only. No real orders or bookings.</span>
      <a className="inline-link" href="#contact" onClick={()=>{
        if (!customPlan) setPlan(demos[selected].prompt);
      }}>
        {customPlan ? "Continue with your project plan" : demos[selected].action}
        <ArrowUpRightIcon size={17}/>
      </a>
    </div>
  </section>;
}
