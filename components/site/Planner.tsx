"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { ArrowDownRightIcon, ArrowUpRightIcon, CheckIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import s from "./Contact.module.css";

const goals = [
  {
    id: "leads", label: "Get more inquiries", service: "Lead generation",
    create: "Build a focused service page with a short inquiry form and track successful submissions.",
    improve: "Find where visitors leave, simplify the inquiry form, and compare completed requests before and after.",
  },
  {
    id: "store", label: "Sell online", service: "Online store",
    create: "Set up a product catalog, mobile checkout, payments, and order notifications.",
    improve: "Connect your catalog and payment provider, then test the entire checkout on a phone.",
  },
  {
    id: "app", label: "Build an app", service: "Mobile product",
    create: "Prototype the core task, test it with users, and plan releases for iOS and Android.",
    improve: "Check which accounts, data, and APIs the mobile app can reuse before building the first screen.",
  },
  {
    id: "seo", label: "Rank in search", service: "SEO strategy",
    create: "Research search terms and map each one to a useful page before building the site.",
    improve: "Audit indexing, search queries, and page speed. Start with the pages closest to a sale or inquiry.",
  },
  {
    id: "tools", label: "Save staff time", service: "Workflow automation",
    create: "Map a repetitive task, build a shared dashboard, and automate the first handoff.",
    improve: "Connect the tools your team already uses and automate the steps that require copying data by hand.",
  },
  {
    id: "brand", label: "Design a brand", service: "Visual identity",
    create: "Define the audience and visual direction, then try a logo, colors and typography on a real product or screen.",
    improve: "Review the existing identity, keep the details people recognize and update the elements that need a clearer system.",
  },
] as const;

type Goal = (typeof goals)[number]["id"];

function recommend(choices: Goal[], fromScratch: boolean) {
  const has = (goal: Goal) => choices.includes(goal);
  return goals.filter(goal => has(goal.id)).map(goal => {
    let detail: string = fromScratch ? goal.create : goal.improve;
    if (goal.id === "app" && has("store")) {
      detail = "Share stock levels, customer accounts, and order history between the website and mobile app.";
    }
    if (goal.id === "seo" && has("store")) {
      detail = "Target product and category searches, add structured product data, and measure purchases from search.";
    }
    if (goal.id === "tools" && has("store")) {
      detail = "Route paid orders to fulfillment and automate stock updates and shipping notifications.";
    } else if (goal.id === "tools" && has("leads")) {
      detail = "Send each inquiry to your CRM, assign an owner, and schedule a follow-up reminder.";
    }
    return { service: goal.service, detail };
  });
}

type BriefContext = { plan: string; setPlan: (value: string) => void };
const Brief = createContext<BriefContext | null>(null);
export const useBrief = () => useContext(Brief)!;

export function BriefProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState("");
  return <Brief.Provider value={{ plan, setPlan }}>{children}</Brief.Provider>;
}

export function Planner() {
  const { plan, setPlan } = useBrief();
  const dialog = useRef<HTMLDialogElement>(null);
  const [fromScratch, setFromScratch] = useState(true);
  const [choices, setChoices] = useState<Goal[]>(["leads"]);
  const selected = recommend(choices, fromScratch);
  const start = fromScratch ? "Start from scratch" : "Improve an existing product";
  const firstStep = fromScratch
    ? "Start by mapping the first action you want a customer to take, then prototype that flow."
    : "First, review your current setup and analytics to see which parts to keep and where people get stuck.";

  const summary = [start, firstStep, ...selected.map(g => g.service + " — " + g.detail)].join("\n");
  function toggle(i: Goal) {
    setChoices(choices.includes(i) ? choices.filter(n => n !== i) : [...choices, i]);
  }

  return (
    <>
      <button type="button" className={s.launch} aria-haspopup="dialog" onClick={() => {
        dialog.current?.showModal();
        dialog.current?.scrollTo(0, 0);
      }}>
        {plan ? "Edit my project plan" : "Help me plan my project"} <ArrowUpRightIcon size={18}/>
      </button>
      <dialog className={s.dialog} aria-labelledby="planner-title" ref={dialog}>
        <button aria-label="Close planner" type="button" className={s.close} onClick={() => dialog.current?.close()}><XIcon size={20}/></button>
        <p className={s.kicker}>Project planner</p>
        <h2 className={s.question} id="planner-title">What’s your <em>goal?</em></h2>
        <div className={s.planGrid}>
          <div className="flex flex-col gap-6 md:gap-9">
            <fieldset>
              <legend>Where are you starting?</legend>
              <div className={s.options}>
                {["From scratch", "I have a site or app"].map((text, index) =>
                  <button key={text} type="button" aria-pressed={fromScratch === (index === 0)}
                    onClick={() => setFromScratch(index === 0)}>{text}</button>)}
              </div>
            </fieldset>
            <fieldset>
              <legend>Choose one or more goals</legend>
              <div className={s.options}>
                {goals.map(({id, label}) =>
                  <button key={id} type="button" aria-pressed={choices.includes(id)} onClick={() => toggle(id)}>
                    {choices.includes(id) ? <CheckIcon weight="bold"/> : <PlusIcon/>} {label}
                  </button>)}
              </div>
            </fieldset>
          </div>
          <div className={s.result}>
            <div aria-live="polite">
              <h3>Your suggested plan</h3>
              <p>{selected.length ? firstStep : "Choose a goal to get a recommendation."}</p>
              <ol>
                {selected.map(({service,detail},i) => <li key={service}>
                  <span>0{i + 1}</span>
                  <div><strong>{service}</strong><p>{detail}</p></div>
                </li>)}
              </ol>
            </div>
            {selected.length > 0 && <a className={s.primary} href="#project-brief" onClick={() => { setPlan(summary); dialog.current?.close(); }}>
              Use this plan <ArrowDownRightIcon size={19} weight="bold" />
            </a>}
          </div>
        </div>
      </dialog>
    </>
  );
}
