"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { Planner, useBrief } from "./Planner";
import { profile, services } from "@/lib/content";

const subscribe = () => () => {};

function DraftPreview({ body }: { body: string }) {
  const [status, setStatus] = useState("");

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(body);
      setStatus("Draft copied.");
    } catch {
      setStatus("Select the draft below and copy it manually.");
    }
  }

  return (
    <div className="sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-sm" role="status">No mail app? Email this draft to {profile.email}.</p>
        <button type="button" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline underline-offset-4" onClick={copyDraft}>
          <CopyIcon size={16} aria-hidden="true" /> Copy draft
        </button>
      </div>
      <p className="text-sm muted" role="status">{status}</p>
      <pre className="mt-4 select-all whitespace-pre-wrap wrap-anywhere text-sm muted">{body}</pre>
    </div>
  );
}

export function Contact() {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const { plan, setPlan } = useBrief();
  const [selectedService, setSelectedService] = useState("General inquiry");
  const [copy, setCopy] = useState("");
  const [draft, setDraft] = useState<{ body: string; plan: string } | null>(null);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopy("Copied");
    } catch {
      setCopy("Select the address to copy it.");
    }
  }

  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const service = plan ? "Business project" : selectedService;
    const name = String(data.get("name")).trim();
    const message = [plan, String(data.get("message")).trim()].filter(Boolean).join("\n\n");
    const body = `Hi Foysal,\n\n${message}\n\n${name}\n${data.get("email")}`;
    const query = `subject=${encodeURIComponent(`Project inquiry — ${service}`)}&body=${encodeURIComponent(body)}`;
    setDraft({ body, plan });
    window.location.href = `mailto:${profile.email}?${query}`;
  }

  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap section split">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 className="section-title" id="contact-title">Let’s <em>talk.</em></h2>
          <div className="mt-8 flex items-center gap-4">
            <a className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
            <button className="circle" type="button" onClick={copyAddress} aria-label="Copy email address">
              {copy === "Copied" ? <CheckIcon size={19}/> : <CopyIcon size={19}/>}
            </button>
          </div>
          <p className="muted text-sm mt-2" role="status">{copy}</p>
          <Planner />
        </div>
        <form className="brief grid gap-6 sm:grid-cols-2" method="post" onSubmit={compose} onChange={() => setDraft(null)}>
          <label>Your name
            <input name="name" autoComplete="name" required maxLength={80} pattern=".*\S.*" placeholder="Name"/>
          </label>
          <label>Email address
            <input name="email" autoComplete="email" required maxLength={120} type="email" placeholder="you@company.com"/>
          </label>
          {plan ? <div className="sm:col-span-2 attached">
            <div className="flex justify-between gap-4 font-bold">Your project plan
              <button type="button" onClick={() => { setPlan(""); setDraft(null); }}>Remove</button>
            </div>
            <p className="mt-3 whitespace-pre-line muted text-sm">{plan}</p>
          </div> : <label className="sm:col-span-2">What do you need?
            <select name="service" value={selectedService} onChange={event => setSelectedService(event.currentTarget.value)}>
              <option value="General inquiry">Let’s figure it out together</option>
              {services.map(({title}) => <option key={title}>{title}</option>)}
            </select>
          </label>}
          <label className="sm:col-span-2">Project details{plan && " (optional)"}
            <textarea name="message" required={!plan} rows={3} maxLength={900}
              onChange={e => e.currentTarget.setCustomValidity(!e.target.value || e.target.value.trim() ? "" : "Describe your project.")}
              placeholder="What would you like to build or improve?" />
          </label>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
            <button type="submit" disabled={!ready} className="action primary">Open email draft <ArrowUpRightIcon size={18} weight="bold" /></button>
            <span className="muted text-sm">Review and send in your mail app.</span>
          </div>
          {draft && draft.plan === plan && <DraftPreview body={draft.body} />}
        </form>
      </div>
    </section>
  );
}
