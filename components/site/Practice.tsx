"use client";

import { useState } from "react";
import { ArrowUpRightIcon, PlusIcon } from "@phosphor-icons/react";
import { services } from "@/lib/content";
import { ServiceGraphic } from "@/components/scene/ServiceGraphic";
import s from "./Practice.module.css";

const examples = [
  ["Try the bike store", "#bike-store"],
  ["Try the mobile shop", "#lighting"],
  ["Discuss a search audit", "#contact"],
  ["Explore the restaurant CRM", "#restaurant-crm"],
  ["Ask about support", "#contact"],
  ["Explore design concepts", "#designs"],
];

export function Practice() {
  const [selection,setSelection] = useState(0);
  const [open,setOpen] = useState(true);
  return (
    <section className={s.practice} id="services" aria-labelledby="services-title">
      <div className={`wrap ${s.layout}`}>
        <div className={s.feature}>
          <h2 className={s.title} id="services-title">Studio <em>services.</em></h2>
          <ServiceGraphic index={selection} />
        </div>
        <div className={s.index}>
          {services.map((service, i) => {
            const expanded = open && selection === i;
            const [link,href] = examples[i];
            return <div className={s.row} key={service.title}>
              <h3>
                <button type="button" aria-expanded={expanded} aria-controls={`service-${i}`}
                  onClick={() => { setSelection(i); setOpen(!expanded); }}>
                  <span aria-hidden="true">0{i+1}</span>
                  {service.title}
                  <PlusIcon weight="light" aria-hidden="true" />
                </button>
              </h3>
              <div id={`service-${i}`} className={s.panel} aria-hidden={!expanded} inert={!expanded}>
                <div>
                  <p>{service.body}</p>
                  <ul>{service.deliverables.map(text => <li key={text}>{text}</li>)}</ul>
                  <a href={href}>{link} <ArrowUpRightIcon size={17} /></a>
                </div>
              </div>
            </div>;
          })}
        </div>
        <a href="#contact" className={s.contact}>Talk to Foysal <ArrowUpRightIcon size={18}/></a>
      </div>
    </section>
  );
}
