"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import { Mark } from "./Mark";

const links = [
  ["Demos", "work"], ["Portfolio", "designs"], ["Services", "services"],
  ["Process", "process"], ["About", "about"], ["FAQ", "faq"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("Home");
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = [["Home","home"],...links,["Contact","contact"]].map(([label,id]) => ({
      label, section: document.getElementById(id),
    }));
    let frame = 0;
    function update(){
      frame = 0;
      const active = sections.filter(item=>item.section && item.section.getBoundingClientRect().top<=window.innerHeight*.3);
      setCurrent(active.at(-1)?.label ?? "Home");
      header.current?.classList.toggle("docked",window.scrollY>36);
    }
    function queue(){ if (!frame) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue);
    return () => {
      window.removeEventListener("scroll",queue);
      window.removeEventListener("resize",queue);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus({ preventScroll: true });
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    const desktop = matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className={`site-nav ${open ? "menu-open" : ""}`} ref={header}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      <div className="wrap nav-inner" onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}>
        <Mark />
        <nav aria-label="Main" id="navigation">
          {links.map(([label,id],i) => <a href={"#"+id} key={id}
            aria-current={current === label ? "location" : undefined}>
            <span aria-hidden="true">0{i+1}</span>{label}<ArrowUpRightIcon aria-hidden="true"/>
          </a>)}
        </nav>
        <div className="flex items-center justify-end gap-4">
          <a className="talk-link" href="#contact">Start a project <ArrowUpRightIcon weight="bold" size={17}/></a>
          <button className="md:hidden" type="button" aria-controls="navigation" aria-expanded={open}
            ref={toggle} onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"}>
            {open ? <XIcon size={26}/> : <ListIcon size={26}/>}
          </button>
        </div>
      </div>
      {open && <div className="menu-shade" onClick={() => setOpen(false)} />}
    </header>
  );
}
