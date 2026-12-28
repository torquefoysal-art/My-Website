"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowsLeftRightIcon, CheckIcon } from "@phosphor-icons/react";
import s from "./Dealership.module.css";

const models = [
  {
    finish: "cobalt", name: "R1 Cobalt", edition: "Street", price: 14900,
    power: "92 kW", torque: "166 Nm", range: "240 km", mass: "196 kg",
    description: "An upright riding position and smooth power delivery for the daily commute.",
    alt: "Cobalt blue electric sport bike from the front left",
  },
  {
    finish: "carbon", name: "R1 Carbon", edition: "Race", price: 19600,
    power: "128 kW", torque: "218 Nm", range: "190 km", mass: "184 kg",
    description: "A lightweight chassis, track suspension and our most powerful motor.",
    alt: "Black racing motorcycle with gold trim in profile",
  },
  {
    finish: "ice", name: "R1 Ice", edition: "Touring", price: 17800,
    power: "104 kW", torque: "184 Nm", range: "320 km", mass: "215 kg",
    description: "A larger battery and adjustable suspension for longer weekends on the road.",
    alt: "Pearl white touring motorcycle from the rear",
  },
] as const;

const specs = [
  ["power", "Power"], ["torque", "Torque"], ["range", "Range"],
  ["mass", "Weight"], ["price", "Price"],
] as const;

const times = ["10:00 AM", "11:30 AM", "2:00 PM", "3:30 PM"];
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const shipping = [
  { name: "Showroom pickup", fee: 0 },
  { name: "Home delivery", fee: 150 },
];
type Bike = (typeof models)[number];
type Screen = "models" | "compare" | "ride" | "done" | "order" | "receipt";
type RequestDetails = { date: string; time: string; rider: string };

// Use the visitor's calendar day, including near midnight and across DST changes.
function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

function BikeImage({ bike, thumbnail = false }: { bike: Bike; thumbnail?: boolean }) {
  return <Image src={`/samples/moto-${bike.finish}.webp`} alt={thumbnail ? "" : bike.alt}
    width={1360} height={810} unoptimized draggable={false} />;
}

function Studio({ bike }: { bike: Bike }) {
  return (
    <div className={s.stage}>
      <div className={s.bike} data-finish={bike.finish} key={bike.name}>
        <BikeImage bike={bike}/>
      </div>
    </div>
  );
}

function Comparison({ choose }: { choose: (model: Bike) => void }) {
  return (
    <div className={s.comparison}>
      <h4 tabIndex={-1}>Compare the R1 series</h4>
      <table>
        <thead>
          <tr><td />
            {models.map(model =>
              <th key={model.name} scope="col">
                <BikeImage bike={model} thumbnail />
                {model.name}<small>{model.edition}</small>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {specs.map(([key, label]) =>
            <tr key={key}>
              <th scope="row">{label}</th>
              {models.map(model => <td key={model.name}>{key === "price" ? usd.format(model.price) : model[key]}</td>)}
            </tr>
          )}
        </tbody>
        <tfoot>
          <tr>
            <td />
            {models.map(model =>
              <td key={model.name}>
                <button type="button" onClick={() => choose(model)} aria-label={`View ${model.name}`}>
                  View <ArrowRightIcon />
                </button>
              </td>
            )}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function RideForm({ bike, choose, confirm }: {
  bike: Bike;
  choose: (model: Bike) => void;
  confirm: (details: RequestDetails) => void;
}) {
  const [firstDay] = useState(tomorrow);
  function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const date = String(data.get("date"));
    if (date < tomorrow()) {
      const input = event.currentTarget.elements.namedItem("date") as HTMLInputElement;
      input.min = tomorrow();
      input.reportValidity();
      return;
    }
    confirm({
      date: new Date(date + "T12:00:00").toLocaleDateString("en-US", { dateStyle:"long" }),
      time: String(data.get("time")),
      rider: String(data.get("rider")).trim(),
    });
  }

  return (
    <form className={s.form} onSubmit={finish} autoComplete="off">
      <h4 tabIndex={-1}>Request a test ride</h4>
      <label>Motorcycle
        <select value={bike.finish} onChange={event => choose(models.find(model => model.finish === event.target.value)!)}>
          {models.map(model => <option key={model.finish} value={model.finish}>{model.name}</option>)}
        </select>
      </label>
      <label>Your name
        <input type="text" name="rider" placeholder="First and last name" maxLength={65} required pattern=".*\S.*" />
      </label>
      <div className={s.when}>
        <label>Preferred date
          <input type="date" name="date" required min={firstDay}/>
        </label>
        <label>Preferred time
          <select name="time" required defaultValue="">
            <option value="" disabled>Pick a time</option>
            {times.map(time => <option key={time}>{time}</option>)}
          </select>
        </label>
      </div>
      <button className={s.primary} type="submit">Confirm test ride <ArrowRightIcon weight="bold" /></button>
      <p>Demo only. No details are sent or saved.</p>
    </form>
  );
}

export function Dealership() {
  const [bike, setBike] = useState<Bike>(models[0]);
  const [screen, setScreen] = useState<Screen>("models");
  const [delivery, setDelivery] = useState(shipping[0]);
  const [details, setDetails] = useState<RequestDetails | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const previous = useRef(screen);

  useEffect(() => {
    if (previous.current === screen) return;
    previous.current = screen;
    const section = stage.current!;
    section.querySelector("h4")?.focus({ preventScroll: true });
    const { top, bottom } = section.getBoundingClientRect();
    if (top < 70 || bottom > window.innerHeight) section.scrollIntoView({ block:"start" });
  }, [screen]);

  function back() {
    setDetails(null);
    setDelivery(shipping[0]);
    setScreen("models");
  }

  return (
    <div className={s.dealer} ref={stage}>
      <div className={s.toolbar}>
        <div className={s.logo}>
          <svg viewBox="0 0 50 30" width="40" height="24" fill="currentColor" aria-hidden="true">
            <path d="M10 2H50L42 10H7ZM6 13H35L27 21H18L10 29H0Z"/>
          </svg>
          TORQUE
        </div>
        {screen === "models" ?
          <button type="button" onClick={() => setScreen("compare")}><ArrowsLeftRightIcon /> Compare models</button> :
          <button type="button" onClick={back}><ArrowLeftIcon /> Back to models</button>}
      </div>

      {screen === "models" && <>
        <div className={s.modelView}>
          <div className={s.overview} aria-live="polite" aria-atomic="true">
            <div className={s.edition}>{bike.edition} edition</div>
            <h4 tabIndex={-1}>{bike.name}</h4>
            <span className={s.price}>From {usd.format(bike.price)}</span>
            <p>{bike.description}</p>
            <dl>
              {specs.slice(0, 3).map(([key, label]) =>
                <div key={key}><dt>{label}</dt><dd>{bike[key]}</dd></div>)}
            </dl>
          </div>
          <Studio bike={bike}/>
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={() => setScreen("order")}>
              Order now <ArrowRightIcon weight="bold"/>
            </button>
            <button type="button" className={s.secondary} onClick={() => setScreen("ride")}>
              Request a test ride
            </button>
          </div>
        </div>
        <div className={s.lineup} role="group" aria-label="Motorcycle models">
          {models.map(model =>
            <button type="button" key={model.name} aria-pressed={bike === model} onClick={() => setBike(model)}>
              <BikeImage bike={model} thumbnail />
              <span>{model.name}<small>{model.edition}</small></span>
            </button>)}
        </div>
      </>}

      {screen === "compare" && <Comparison choose={model => { setBike(model); back(); }}/>}

      {(screen === "order" || screen === "receipt") &&
        <div className={s.ride}>
          <div className={s.form}>
            {screen === "receipt" && <CheckIcon color="var(--accent)" size={40} weight="bold"/>}
            <h4 tabIndex={-1}>{screen === "order" ? "Review your order" : "Demo receipt"}</h4>
            {screen === "order" &&
              <label>Delivery method
                <select value={delivery.name} onChange={e => setDelivery(shipping[e.target.selectedIndex])}>
                  {shipping.map(({name, fee}) =>
                    <option key={name} value={name}>{name} · {fee ? usd.format(fee) : "Free"}</option>)}
                </select>
              </label>}
            <dl className={s.totals} aria-live="polite">
              <div><dt>{bike.name} · {bike.edition}</dt><dd>{usd.format(bike.price)}</dd></div>
              <div><dt>{delivery.name}</dt><dd>{usd.format(delivery.fee)}</dd></div>
              <div><dt>Total (USD)</dt><dd>{usd.format(bike.price + delivery.fee)}</dd></div>
            </dl>
            {screen === "order" ?
              <button type="button" className={s.primary} onClick={() => setScreen("receipt")}>
                Place demo order <ArrowRightIcon weight="bold" />
              </button> :
              <button type="button" className={s.primary} onClick={() => { setBike(models[0]); back(); }}>
                Start over <ArrowRightIcon weight="bold" />
              </button>}
            <p>Demo only. No payment or order is processed.</p>
          </div>
          <Studio bike={bike}/>
        </div>}

      {(screen === "ride" || screen === "done") &&
        <div className={s.ride}>
          {details ?
            <div className={s.confirmation} role="status">
              <CheckIcon size={40} weight="bold"/>
              <h4 tabIndex={-1}>Test ride preview</h4>
              <p>Thanks, {details.rider}. Here’s your sample request.</p>
              <strong>{bike.name}</strong>
              <span>{details.date} at {details.time}</span>
              <p>This demo didn’t book a ride or send any details.</p>
              <button type="button" className={s.primary} onClick={() => { setBike(models[0]); back(); }}>
                Start over <ArrowRightIcon weight="bold" />
              </button>
            </div> :
            <RideForm bike={bike} choose={setBike} confirm={request => { setDetails(request); setScreen("done"); }} />}
          <Studio bike={bike}/>
        </div>}
    </div>
  );
}
