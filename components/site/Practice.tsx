"use client";

import { useState } from "react";
import { ArrowUpRightIcon, PlusIcon, CodeIcon, DeviceMobileIcon, MagnifyingGlassIcon, StackIcon, WrenchIcon } from "@phosphor-icons/react";
import { services } from "@/lib/content";
import { ServiceGraphic } from "@/components/scene/ServiceGraphic";

const icons = [CodeIcon, DeviceMobileIcon, MagnifyingGlassIcon, StackIcon, WrenchIcon];

export function Practice() {
  const [active, setActive] = useState<number | null>(0);
  return (
    <section className="wrap section split" id="services" aria-labelledby="services-title">
      <div>
        <p className="eyebrow"><span className="sun" aria-hidden="true"/>What I do</p>
        <h2 id="services-title" className="section-title">Services<em>.</em></h2>
        <a href="#contact" className="inline-link">Start a project <ArrowUpRightIcon size={18} weight="bold" /></a>
        <ServiceGraphic index={active ?? 0} />
      </div>
      <div className="service-list">
        {services.map((item, index) => {
          const Icon = icons[index];
          const expanded = active === index;
          return <div className="service" key={item.title}>
            <h3>
              <button aria-expanded={expanded} aria-controls={`service-${index}`}
                onClick={() => setActive(expanded ? null : index)}>
                <Icon size={27} className="service-icon" />
                {item.title}
                <PlusIcon size={24} className="expand" />
              </button>
            </h3>
            <div id={`service-${index}`} aria-hidden={!expanded} className="service-panel">
              <div>
                <p>{item.body}</p>
                <ul className="flex flex-wrap gap-x-5 gap-y-1">
                  {item.deliverables.map(text => <li key={text}>{text}</li>)}
                </ul>
              </div>
            </div>
          </div>;
        })}
      </div>
    </section>
  );
}
