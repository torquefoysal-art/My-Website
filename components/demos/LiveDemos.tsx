"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowDownIcon, ForkKnifeIcon, MotorcycleIcon, FirstAidKitIcon } from "@phosphor-icons/react";
import { Dealership } from "./Dealership";
import { Pharmacy } from "./Pharmacy";
import { Restaurant } from "./Restaurant";
import styles from "./LiveDemos.module.css";

const demos = [
  { id:"bike-store", label:"Bike store", icon:MotorcycleIcon, panel:Dealership },
  { id:"restaurant-crm", label:"Restaurant CRM", icon:ForkKnifeIcon, panel:Restaurant },
  { id:"pharmacy", label:"Pharmacy inventory", icon:FirstAidKitIcon, panel:Pharmacy },
];

export function LiveDemos() {
  const [selected,setSelected] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);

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
    if (top>innerHeight*.25 || top<64) bar.scrollIntoView({ block:"start" });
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
        <p>Compare bikes, manage table bookings or track inventory. Each demo uses sample data and resets on reload.</p>
        <a className="inline-link" href="#designs">View all 12 design concepts <ArrowDownIcon size={17}/></a>
      </div>
    </div>
    <div className={styles.tabs} role="tablist" ref={tabs} aria-label="Business demos" onKeyDown={navigate}>
      {demos.map(({id,label,icon:Icon},i)=>
        <button key={id} type="button" id={id} role="tab" tabIndex={i===selected?0:-1}
          aria-selected={i===selected} aria-controls={id+"-panel"} onClick={()=>choose(i)}>
          <Icon size={22} aria-hidden="true"/>{label}
        </button>
      )}
    </div>
    {demos.map(({id,panel:Panel},i)=>
      <div className={styles.screen} id={id+"-panel"} key={id} role="tabpanel" aria-labelledby={id} hidden={i!==selected}>
        <Panel/>
      </div>
    )}
  </section>;
}
