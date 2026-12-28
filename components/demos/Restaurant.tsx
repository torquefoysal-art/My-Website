"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  ArrowCounterClockwiseIcon, CalendarBlankIcon, CaretLeftIcon, CaretRightIcon,
  CheckIcon, MagnifyingGlassIcon, PlusIcon, UsersIcon, XIcon,
} from "@phosphor-icons/react";
import s from "./Restaurant.module.css";

const statuses = ["Confirmed", "Seated", "Completed", "Cancelled"] as const;
type Status = typeof statuses[number];
type Guest = { name: string; notes: string; visits: number };
type Booking = {
  id: number;
  guest: number;
  day: string;
  time: string;
  party: number;
  table: number;
  status: Status;
};

const guests: Guest[] = [
  { name: "Samir Khan", visits: 7, notes: "Usually asks for the table by the window." },
  { name: "Olivia Chen", visits: 4, notes: "Prefers a booth in the main dining room." },
  { name: "Amir Rahman", visits: 12, notes: "Likes a quiet corner. Offer the seasonal menu and sparkling water." },
  { name: "Maya Patel", visits: 2, notes: "Joining us for a birthday dinner. Bring dessert after the main course." },
  { name: "Leo Martin", visits: 0, notes: "" },
  { name: "Nadia Yusuf", visits: 5, notes: "Keep a high chair at the table." },
  { name: "Daniel Lee", visits: 3, notes: "Prefers outdoor seating when possible." },
  { name: "Amina Costa", visits: 1, notes: "Ask if the party needs separate checks." },
];
const capacity = [2, 2, 2, 4, 4, 4, 6, 6, 8, 8];
const slots = ["17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30"];
const pad = (n: number) => String(n).padStart(2, "0");
const localDay = (d: Date) => [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join("-");
const asDate = (day: string) => new Date(day + "T12:00");
const move = (day: string, by: number) => {
  const date = asDate(day);
  date.setDate(date.getDate() + by);
  return localDay(date);
};
const dateLabel = (day: string) => asDate(day).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" });
const clock = (time: string) => Number(time.slice(0,2)) - 12 + time.slice(2) + " PM";
const matches = (guest: Guest, query: string) => guest.name.toLowerCase().includes(query.trim().toLowerCase());

function initialBookings(today: string) {
  const rows: [number, number, string, number, number, Status][] = [
    [0, 0, "17:00", 2, 1, "Completed"],
    [0, 1, "17:30", 3, 5, "Seated"],
    [0, 2, "18:00", 2, 3, "Seated"],
    [0, 3, "18:30", 6, 8, "Confirmed"],
    [0, 4, "19:00", 4, 4, "Confirmed"],
    [0, 5, "19:30", 3, 6, "Confirmed"],
    [0, 6, "20:00", 2, 1, "Confirmed"],
    [1, 7, "18:00", 4, 5, "Confirmed"],
    [1, 0, "20:00", 2, 1, "Confirmed"],
    [-1, 5, "19:00", 3, 4, "Completed"],
    [-1, 3, "20:00", 2, 1, "Completed"],
    [-4, 2, "18:00", 4, 6, "Completed"],
  ];
  return rows.map(([offset, guest, time, party, table, status], id) =>
    ({ id, guest, day: move(today, offset), time, party, table, status }));
}

// Dinner tables are reserved for 90 minutes. A cancellation releases the slot.
function conflicts(bookings: Booking[], candidate: Booking) {
  if (candidate.status === "Cancelled") return [];
  return bookings.filter(b => b.id !== candidate.id && b.day === candidate.day &&
    b.status !== "Cancelled" && Math.abs(slots.indexOf(b.time) - slots.indexOf(candidate.time)) < 3);
}

function NewBooking({ people, bookings, day, guest, close, add }: {
  people: Guest[]; bookings: Booking[]; day: string; guest: number; close: () => void;
  add: (booking: Booking, name: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [person, setPerson] = useState(guest);
  const [error, setError] = useState("");
  const [today] = useState(() => localDay(new Date()));
  const last = move(today, 365);
  useEffect(() => { dialog.current?.showModal(); }, []);

  function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim().replace(/\s+/g, " ");
    if (person === -1 && !/\p{L}/u.test(name)) return setError("Enter the guest’s name.");
    if (person === -1 && people.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      return setError("This guest is already in the guest book. Choose their name above.");
    }
    const booking: Booking = {
      id: bookings.length, guest: person === -1 ? people.length : person,
      day: String(data.get("day")), time: String(data.get("time")),
      party: Number(data.get("party")), table: 0, status: "Confirmed",
    };
    if (!slots.includes(booking.time) || !booking.day || booking.day > last ||
      !(new Date(booking.day + "T" + booking.time) > new Date())) {
      return setError("Choose a future dinner time within the next year.");
    }
    if (!Number.isInteger(booking.party) || booking.party < 1 || booking.party > 8) {
      return setError("Choose a party size from 1 to 8.");
    }
    const busy = conflicts(bookings, booking);
    if (busy.some(b => b.guest === booking.guest)) return setError("This guest already has a reservation at that time.");
    booking.table = capacity.findIndex((size, i) => size >= booking.party && !busy.some(b => b.table === i+1)) + 1;
    if (!booking.table) return setError("No available table fits this party. Choose another time.");
    dialog.current?.close();
    add(booking, name);
  }

  return <dialog className={s.dialog} ref={dialog} onClose={close} aria-label="New reservation">
    <div className={s.dialogTitle}>New reservation
      <button type="button" aria-label="Close reservation form" onClick={() => dialog.current?.close()}><XIcon size={20}/></button>
    </div>
    <form onSubmit={book} onChange={() => setError("")}>
      <label>Guest
        <select value={person} onChange={e => setPerson(Number(e.target.value))}>
          <option value={-1}>New guest</option>
          {people.map((p,i) => <option value={i} key={i}>{p.name}</option>)}
        </select>
      </label>
      {person === -1 && <label>Guest name
        <input name="name" autoComplete="off" required maxLength={44} placeholder="First and last name"/>
      </label>}
      <label>Date
        <input name="day" type="date" min={today} max={last} required defaultValue={day > today && day <= last ? day : move(today, 1)}/>
      </label>
      <div className={s.fields}>
        <label>Time
          <select name="time" defaultValue="19:00">
            {slots.map(t => <option key={t} value={t}>{clock(t)}</option>)}
          </select>
        </label>
        <label>Party size
          <select name="party" defaultValue="2">
            {Array.from({length:8}, (_, i) => <option key={i} value={i+1}>{i+1}</option>)}
          </select>
        </label>
      </div>
      <p className={s.hint}>A table will be assigned for 90 minutes.</p>
      {error && <p role="alert" className={s.error}>{error}</p>}
      <button type="submit" className={s.save}>Create reservation</button>
    </form>
  </dialog>;
}

function Badge({ status }: { status: Status }) {
  return <span className={s.badge} data-status={status}>{status}</span>;
}

function Desk({ reset }: { reset: () => void }) {
  const [today] = useState(() => localDay(new Date()));
  const [people, setPeople] = useState(guests);
  const [bookings, setBookings] = useState(() => initialBookings(today));
  const [drafts, setDrafts] = useState<Record<number,string>>({});
  const [query, setQuery] = useState("");
  const [day, setDay] = useState(today);
  const [guestBook, setGuestBook] = useState(false);
  const [bookingId, setBookingId] = useState(2);
  const [personId, setPersonId] = useState(2);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLDivElement>(null);

  const onDay = bookings.filter(b => b.day === day).sort((a,b) => a.time.localeCompare(b.time));
  const visits = (id:number) => people[id].visits + bookings.filter(b => b.guest === id && b.status === "Completed").length;
  const rows = onDay.filter(b => matches(people[b.guest], query));
  const directory = people.map((p, id) => ({ ...p, id })).filter(p => matches(p, query));
  const active = guestBook ? undefined : rows.find(b => b.id === bookingId) ?? rows[0];
  const person = guestBook ? (directory.find(p => p.id === personId) ?? directory[0])?.id : active?.guest;
  const guest = person === undefined ? null : people[person];
  const history = bookings.filter(b => b.guest === person && b.id !== active?.id)
    .sort((a,b) => (b.day+b.time).localeCompare(a.day+a.time));
  const occupied = active ? conflicts(bookings, { ...active, status:"Confirmed" }) : [];
  const activeDay = onDay.filter(b => b.status !== "Cancelled");
  const seats = activeDay.reduce((count, b) => count + b.party, 0);
  const seated = activeDay.filter(b => b.status === "Seated").reduce((count, b) => count + b.party, 0);

  useEffect(() => {
    const container = list.current;
    const button = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !button) return;
    const y = button.offsetTop;
    if (y < container.scrollTop || y + button.offsetHeight > container.scrollTop + container.clientHeight) {
      container.scrollTop = y - (container.clientHeight - button.offsetHeight) / 2;
    }
  }, [active?.id, guestBook, person]);

  function openList(directory: boolean, date = day) {
    setMessage("");
    setQuery("");
    setDay(date);
    setGuestBook(directory);
    if (person !== undefined) setPersonId(person);
    list.current?.scrollTo(0, 0);
  }

  function select(id: number) {
    if (guestBook) setPersonId(id);
    else setBookingId(id);
    setMessage("");
    revealDetails();
  }

  function showBooking(record: Booking) {
    openList(false, record.day);
    setBookingId(record.id);
    revealDetails();
  }

  function revealDetails() {
    requestAnimationFrame(() => {
      const panel = details.current;
      if (panel && panel.offsetWidth === panel.parentElement?.clientWidth) {
        panel.scrollIntoView({ block:"nearest" });
      }
    });
  }

  function changeBooking(booking: Booking) {
    const busy = conflicts(bookings, booking);
    if (busy.some(b => b.guest === booking.guest || b.table === booking.table)) {
      setMessage("That guest or table is booked at this time. Choose a free table or check the guest book.");
      return;
    }
    setBookings(bookings.map(b => b.id === booking.id ? booking : b));
    setMessage("Reservation updated.");
  }

  return <div className={s.desk}>
    <div className={s.bar}>
      <div className={s.brand}>
        <svg width="35" height="36" viewBox="0 0 35 36" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M17.5 34V6m0 25C8 30 3 24 2 14c10 1 15.5 6.5 15.5 17Zm0 0C27 30 32 24 33 14c-10 1-15.5 6.5-15.5 17Zm0-10C11 16 10 9 17.5 2 25 9 24 16 17.5 21ZM8 20l9.5 10L27 20"/>
        </svg>Bayleaf
      </div>
      <div className={s.tabs}>
        <button type="button" aria-pressed={!guestBook} onClick={() => openList(false)}><CalendarBlankIcon size={18}/>Reservations</button>
        <button type="button" aria-pressed={guestBook} onClick={() => openList(true)}><UsersIcon size={18}/>Guest book</button>
      </div>
      <button type="button" className={s.reset} aria-label="Reset demo" title="Reset demo" onClick={reset}>
        <ArrowCounterClockwiseIcon size={18}/><span>Reset</span>
      </button>
      <button className={s.create} type="button" aria-haspopup="dialog" onClick={() => setCreating(true)}>
        <PlusIcon size={17} weight="bold"/>New reservation
      </button>
    </div>
    <div className={s.area}>
      <div className={s.main}>
        <div className={s.title}>
          <div>
            <div className={s.heading}>{guestBook ? "Guest book" : "Dinner service"}</div>
            <p className={s.hint}>{guestBook ? people.length + " guest profiles" :
              `${activeDay.length} reservation${activeDay.length === 1 ? "" : "s"} · ${seats} guest${seats === 1 ? "" : "s"} · ${seated} seated`}</p>
          </div>
          {!guestBook && <div className={s.dates}>
            <button type="button" aria-label="Previous day" onClick={() => openList(false, move(day, -1))}><CaretLeftIcon/></button>
            <button type="button" aria-label="Go to today" title="Go to today" onClick={() => openList(false, today)}><CalendarBlankIcon size={17}/>{day === today ? "Today" : dateLabel(day)}</button>
            <button type="button" aria-label="Next day" onClick={() => openList(false, move(day, 1))}><CaretRightIcon/></button>
          </div>}
        </div>
        <label className={s.search}>
          <MagnifyingGlassIcon size={19}/>
          <input type="search" value={query} aria-label="Search guests" placeholder={guestBook ? "Search all guests" : "Search guests by name"}
            onChange={e => {setQuery(e.target.value);setMessage("");list.current?.scrollTo(0,0);}}/>
        </label>
        <div className={guestBook ? s.directory : s.reservations}>
          <div className={s.columns}>
            {guestBook ? <><span>Guest</span><span>Visits</span><span>Notes</span></> :
              <><span>Time</span><span>Guest</span><span>Party</span><span>Table</span><span>Status</span></>}
          </div>
          <div ref={list} className={s.list}>
            {guestBook ? directory.map(p =>
              <button type="button" key={p.id} className={s.row} aria-pressed={p.id === person}
                onClick={() => select(p.id)}>
                <strong>{p.name}</strong><span>{visits(p.id)}</span><span>{p.notes || "No notes"}</span>
              </button>) :
              rows.map(b =>
                <button type="button" className={s.row} key={b.id} aria-pressed={b.id === active?.id} onClick={() => select(b.id)}>
                  <span>{clock(b.time)}</span><strong>{people[b.guest].name}</strong><span>{b.party}</span><span>{pad(b.table)}</span><Badge status={b.status}/>
                </button>)}
            {!guest && <div className={s.empty}>
              {query ? "No matching guests." : "No reservations for this date."}
              <button type="button" onClick={() => query ? setQuery("") : setCreating(true)}>{query ? "Clear search" : "Book a table"}</button>
            </div>}
          </div>
        </div>
      </div>
      <div ref={details} className={s.details}>
        {guest && person !== undefined ? <>
          <div className={s.profile}>
            <span>{guest.name.split(" ").slice(0,2).map(word => word[0]).join("").toUpperCase()}</span>
            <div><strong>{guest.name}</strong><p className={s.hint}>{visits(person) === 0 ? "First visit" : `${visits(person)} past visit${visits(person) === 1 ? "" : "s"}`}</p></div>
          </div>
          {active && <div className={s.booking}>
            <strong>{dateLabel(active.day)} · {clock(active.time)} · Party of {active.party}</strong>
            <div className={s.fields}>
              <label>Table
                <select value={active.table} onChange={e => changeBooking({...active,table:Number(e.target.value)})}>
                  {capacity.map((size,i) => <option value={i+1} key={i}
                    disabled={size < active.party || occupied.some(b => b.table === i+1)}>Table {pad(i+1)}</option>)}
                </select>
              </label>
              <label>Status
                <select value={active.status} onChange={e => changeBooking({...active,status:e.target.value as Status})}>
                  {statuses.map(state => <option key={state}>{state}</option>)}
                </select>
              </label>
            </div>
          </div>}
          <label>Guest notes
            <textarea maxLength={400} rows={3} value={drafts[person] ?? guest.notes} placeholder="Add a preference or special request"
              onChange={e => {setDrafts({...drafts,[person]:e.target.value});setMessage("");}}/>
          </label>
          <div className={s.actions}>
            <button type="button" className={s.save} disabled={(drafts[person] ?? guest.notes) === guest.notes} onClick={() => {
              setPeople(people.map((p,i) => i === person ? {...p, notes:drafts[person]} : p));
              setMessage("Notes saved.");
            }}><CheckIcon weight="bold"/>Save notes</button>
            <span role="status">{message}</span>
          </div>
          <div className={s.history}>
            <strong>{active ? "Other reservations" : "Reservations"}</strong>
            <div>
              {history.map(b => <button type="button" key={b.id} onClick={() => showBooking(b)}>
                {dateLabel(b.day)} · {clock(b.time)} <Badge status={b.status}/><CaretRightIcon/>
              </button>)}
              {!history.length && <p className={s.hint}>No other reservations.</p>}
            </div>
          </div>
        </> : <p className={s.hint}>Select a guest to see their notes and reservations.</p>}
      </div>
    </div>
    {creating && <NewBooking people={people} bookings={bookings} day={day} guest={guestBook ? person ?? -1 : -1}
      close={() => setCreating(false)} add={(booking,name) => {
        if (booking.guest === people.length) setPeople([...people,{name,visits:0,notes:""}]);
        setBookings([...bookings,booking]);
        showBooking(booking);
        setMessage("Reservation created.");
      }}/>}
  </div>;
}

const subscribe = () => () => {};

export function Restaurant() {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const [version, setVersion] = useState(0);
  return ready ? <Desk key={version} reset={() => setVersion(version+1)}/> :
    <div className={s.loading} aria-busy="true">Loading reservations…</div>;
}
