"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import { Mark } from "./Mark";

const links = ["Home", "Services", "Planner", "About"];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("Home");
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = [...links, "Contact"].map(label => ({
      label,
      section: document.getElementById(label.toLowerCase()),
    }));
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const item = sections.find(item => item.section === entry.target);
          if (item) setCurrent(item.label);
        }
      }
    }, { rootMargin: "-25% 0px -74% 0px" });
    for (const { section } of sections) if (section) observer.observe(section);
    const top = new IntersectionObserver(([entry]) => {
      header.current?.classList.toggle("docked", !entry.isIntersecting);
    });
    top.observe(document.getElementById("top")!);
    return () => { observer.disconnect(); top.disconnect(); };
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
          {links.map(label => <a href={`#${label.toLowerCase()}`} key={label}
            aria-current={current === label ? "location" : undefined}>{label}</a>)}
        </nav>
        <div className="flex items-center justify-end gap-4">
          <a className="talk-link" href="#contact">Let’s talk <ArrowUpRightIcon weight="bold" size={17}/></a>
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
