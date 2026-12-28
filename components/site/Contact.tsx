"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRightIcon, CaretDownIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { Planner, useBrief } from "./Planner";
import { profile, services } from "@/lib/content";
import s from "./Contact.module.css";

const subscribe = () => () => {};

const prompts: Record<string, string> = {
  "Web development": "What should visitors be able to do on your website?",
  "Mobile apps": "Who will use the app and what’s the first thing they’ll do?",
  "Search & SEO": "Share your site and the searches you want to appear in.",
  "Business tools": "Which task would you like to automate or simplify?",
  "Ongoing support": "What’s running today and where do you need a hand?",
  "Brand design": "What does your business do and who do you want to reach?",
};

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
    <div className={s.preview}>
      <div>
        <strong>Your email draft</strong>
        <button type="button" onClick={copyDraft}>
          {status === "Draft copied." ? <CheckIcon /> : <CopyIcon />} Copy draft
        </button>
      </div>
      <p role="status">{status || `No mail app? Copy this draft into an email to ${profile.email}.`}</p>
      <pre>{body}</pre>
    </div>
  );
}

export function Contact() {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const { plan, setPlan } = useBrief();
  const [selectedService, setSelectedService] = useState("General inquiry");
  const [copy, setCopy] = useState("");
  const [draft, setDraft] = useState<{ body: string; plan: string } | null>(null);
  const details = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const field = details.current;
    if (field) field.setCustomValidity(!plan && field.value && !field.value.trim() ? "Describe your project." : "");
  }, [plan]);

  useEffect(() => {
    if (!copy) return;
    const timer = window.setTimeout(() => setCopy(""), 3500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopy("Email copied.");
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
    <section className={s.contact} id="contact" aria-labelledby="contact-title">
      <div className={`wrap ${s.layout}`}>
        <div className={s.invitation}>
          <p className={s.kicker}>Contact</p>
          <h2 id="contact-title">Let’s work<br/><em>together.</em></h2>
          <div className={s.email}>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <button type="button" onClick={copyAddress} aria-label="Copy email address" title="Copy email address">
              {copy === "Email copied." ? <CheckIcon size={19}/> : <CopyIcon size={19}/>}
            </button>
          </div>
          <p className={s.copyState} role="status">{copy}</p>
          <Planner />
        </div>
        <form className={s.brief} id="project-brief" method="post" onSubmit={compose} onChange={() => setDraft(null)}>
          <label>Your name
            <input name="name" autoComplete="name" required maxLength={80} pattern=".*\S.*" placeholder="Full name"/>
          </label>
          <label>Email address
            <input name="email" autoComplete="email" required maxLength={120} type="email" placeholder="you@company.com"/>
          </label>
          {plan ? <div className={s.attached}>
            <div>
              <strong><CheckIcon weight="bold"/>Your project plan</strong>
              <button type="button" onClick={() => { setPlan(""); setDraft(null); }}>Remove</button>
            </div>
            <p>{plan}</p>
          </div> : <label>What do you need?
            <select name="service" value={selectedService} onChange={event => setSelectedService(event.currentTarget.value)}>
              <option value="General inquiry">Let’s figure it out together</option>
              {services.map(({title}) => <option key={title}>{title}</option>)}
            </select>
            <CaretDownIcon aria-hidden="true" size={18}/>
          </label>}
          <label>Project details{plan && " (optional)"}
            <textarea name="message" required={!plan} rows={3} maxLength={900} ref={details}
              onChange={e => e.currentTarget.setCustomValidity(!plan && !e.target.value.trim() && e.target.value ? "Describe your project." : "")}
              placeholder={plan ? "Anything else I should know?" : prompts[selectedService] ?? "What would you like to build or improve?"} />
          </label>
          <div className={s.compose}>
            <button type="submit" disabled={!ready} className={s.primary}>Open email draft <ArrowUpRightIcon size={18} weight="bold" /></button>
            <span>Review and send in your mail app.</span>
          </div>
          {draft && draft.plan === plan && <DraftPreview body={draft.body} />}
        </form>
      </div>
    </section>
  );
}
