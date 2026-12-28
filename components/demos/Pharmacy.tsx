"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ArrowCounterClockwiseIcon, ArrowDownLeftIcon, ArrowRightIcon, ArrowUpRightIcon,
  BandaidsIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, CheckCircleIcon,
  ClockCounterClockwiseIcon, DropIcon, FirstAidKitIcon, HandPalmIcon, HandSoapIcon,
  MagnifyingGlassIcon, MinusIcon, PackageIcon, PlusIcon, ReceiptIcon, SprayBottleIcon, StackIcon,
  SunIcon, ThermometerIcon, ToothIcon, WarningIcon, XIcon,
} from "@phosphor-icons/react";
import s from "./Pharmacy.module.css";

const products = [
  { sku: "FA-102", name: "Gauze pads", pack: "10 pack", cents: 350, stock: 8, min: 15, icon: StackIcon },
  { sku: "PC-204", name: "Hand wash", pack: "250 ml", cents: 495, stock: 42, min: 12, icon: HandSoapIcon },
  { sku: "EQ-301", name: "Nitrile gloves", pack: "100 pack", cents: 1275, stock: 0, min: 8, icon: HandPalmIcon },
  { sku: "FA-105", name: "Adhesive strips", pack: "30 pack", cents: 320, stock: 68, min: 24, icon: BandaidsIcon },
  { sku: "PC-207", name: "Toothbrush", pack: "Soft", cents: 245, stock: 31, min: 10, icon: ToothIcon },
  { sku: "EQ-306", name: "Thermometer", pack: "Digital", cents: 1590, stock: 12, min: 4, icon: ThermometerIcon },
  { sku: "PC-208", name: "Sunscreen", pack: "75 ml", cents: 1250, stock: 19, min: 10, icon: SunIcon },
  { sku: "FA-112", name: "First aid kit", pack: "Travel", cents: 2195, stock: 4, min: 6, icon: FirstAidKitIcon },
  { sku: "PC-216", name: "Hand lotion", pack: "200 ml", cents: 575, stock: 36, min: 8, icon: DropIcon },
  { sku: "EQ-317", name: "Surface cleaner", pack: "500 ml", cents: 465, stock: 27, min: 9, icon: SprayBottleIcon },
];
type Product = typeof products[number];
type Movement = { sku: string; delta: number; after: number; time: string; sale?: number };
type Receipt = Movement & { sale: number };
const displayPrice = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const price = (cents: number) => displayPrice.format(cents / 100);
const timestamp = () => new Date().toLocaleTimeString("en-GB", {hour:"2-digit", minute:"2-digit"});
const previous: Movement[] = [
  { sku: "PC-204", delta: 20, after: 42, time: "09:40" },
  { sku: "EQ-301", delta: -3, after: 0, time: "09:31" },
  { sku: "FA-102", delta: -6, after: 8, time: "09:22" },
  { sku: "FA-105", delta: 24, after: 68, time: "09:18" },
  { sku: "PC-216", delta: 12, after: 36, time: "09:03" },
];
const pageSize = 5;
const levels = ["Out of stock", "Low stock", "In stock"];
const level = (item: Product) => item.stock === 0 ? 0 : item.stock <= item.min ? 1 : 2;

function History({ movements }: { movements: Movement[] }) {
  return <ol className={s.history}>
    {movements.map(({ sku, delta, after, time, sale }, i) => (
      <li key={movements.length - i} className={delta > 0 ? s.incoming : undefined}>
        <span>{sale ? <ReceiptIcon /> : delta > 0 ? <ArrowDownLeftIcon /> : <ArrowUpRightIcon />}</span>
        <div>
          {products.find(product => product.sku === sku)?.name}
          <small>{sale && <>Sale #{sale} · </>}{time} · {after} on hand</small>
        </div>
        <strong>{delta > 0 && "+"}{delta}</strong>
      </li>
    ))}
  </ol>;
}

function Quantity({ quantity, setQuantity, valid, limit }: {
  quantity: string;
  setQuantity: (value: string) => void;
  valid: boolean;
  limit: number;
}) {
  const count = Number(quantity);
  return <>
    <label>Quantity
      <input type="text" inputMode="numeric" value={quantity} maxLength={8}
        onChange={event => setQuantity(event.target.value)} onFocus={e => e.target.select()} aria-invalid={!valid} />
    </label>
    <div className={s.stepper}>
      <button type="button" aria-label="Decrease quantity" disabled={!valid || count <= 1} onClick={() => setQuantity(String(count - 1))}><MinusIcon /></button>
      <button type="button" aria-label="Increase quantity" disabled={!valid || count >= limit} onClick={() => setQuantity(String(count + 1))}><PlusIcon /></button>
    </div>
  </>;
}

function Checkout({ stock, sale, complete }: {
  stock: Product[];
  sale: number;
  complete: (receipt: Receipt) => void;
}) {
  const [sku, setSku] = useState(() => stock.find(product => product.stock > 0)?.sku);
  const [quantity, setQuantity] = useState("1");
  const item = stock.find(product => product.sku === sku);
  if (!item) return <div className={s.empty}>Restock a product to start a sale.</div>;
  const units = Number(quantity);
  const valid = /^\d+$/.test(quantity) && units > 0 && units <= item.stock;

  return <form className={s.adjustment} onSubmit={event => {
    event.preventDefault();
    if (valid) complete({ sku: item.sku, delta: -units, after: item.stock - units, time: timestamp(), sale });
  }} noValidate>
    <label>Product
      <select aria-label="Product" value={sku} onChange={event => {
        setSku(event.target.value);
        setQuantity("1");
      }}>
        {stock.map(product => <option key={product.sku} value={product.sku} disabled={!product.stock}>
          {product.name}{!product.stock && " · Out of stock"}
        </option>)}
      </select>
    </label>
    <div className={s.saleMeta}>
      <span>{item.pack} · {item.stock} on hand</span><strong>{price(item.cents)} each</strong>
    </div>
    <Quantity quantity={quantity} setQuantity={setQuantity} valid={valid} limit={item.stock}/>
    <div aria-live="polite">
      {!valid && <div className={s.stockError}>Enter a whole number from 1 to {item.stock}.</div>}
      <div className={s.saleTotal}>Total <strong>{valid ? price(item.cents * units) : "—"}</strong></div>
    </div>
    <button type="submit" disabled={!valid} className={s.save}>Complete sale <ArrowRightIcon /></button>
    <small className={s.saleNote}>Demo only. No payment will be taken.</small>
  </form>;
}

function SaleReceipt({ receipt, close }: { receipt: Receipt; close: () => void }) {
  const item = products.find(product => product.sku === receipt.sku)!;
  const units = -receipt.delta;
  return <div className={s.adjustment}>
    <div className={s.success} role="status">
      <CheckCircleIcon size={32} weight="fill"/>
      <div>Sale complete<small>Sale #{receipt.sale} · {receipt.time}</small></div>
    </div>
    <div className={s.lineItem}>
      <div>{item.name}<small>{item.pack}</small></div>
      <span>{units} × {price(item.cents)}</span>
    </div>
    <div className={s.saleTotal}>Total <strong>{price(item.cents * units)}</strong></div>
    <button type="button" className={s.save} onClick={close}>Done</button>
    <small className={s.saleNote}>{receipt.after} on hand · No payment taken</small>
  </div>;
}

function Adjustment({ item, save, close }: {
  item: Product;
  save: (move: Movement) => void;
  close: () => void;
}) {
  const [inbound, setInbound] = useState(true);
  const [quantity, setQuantity] = useState("1");
  const count = Number(quantity);
  const limit = inbound ? 9999 : item.stock;
  const valid = /^\d+$/.test(quantity) && count > 0 && count <= limit;
  const delta = inbound ? count : -count;
  const after = item.stock + delta;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    save({ sku: item.sku, delta, after, time: timestamp() });
    close();
  }

  return <form className={s.adjustment} onSubmit={submit} noValidate>
    <div className={s.product}>
      <span><item.icon size={24} weight="duotone" /></span>
      <div>{item.name}<small>{item.sku} · {item.pack}</small></div>
    </div>
    <div className={s.choice} role="group" aria-label="Movement type">
      <button type="button" aria-pressed={inbound} onClick={() => setInbound(true)}><ArrowDownLeftIcon />Stock in</button>
      <button type="button" aria-pressed={!inbound} disabled={!item.stock} onClick={() => setInbound(false)}><ArrowUpRightIcon />Stock out</button>
    </div>
    <Quantity quantity={quantity} setQuantity={setQuantity} valid={valid} limit={limit}/>
    <div aria-live="polite" className={s.result}>
      {valid ? <>On hand <span>{item.stock}<ArrowRightIcon />{after}</span></> :
        <strong>Enter a whole number from 1 to {limit}.</strong>}
    </div>
    <button type="submit" disabled={!valid} className={s.save}>Save movement</button>
  </form>;
}

export function Pharmacy() {
  const [moves, setMoves] = useState<Movement[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All levels");
  const [page, setPage] = useState(0);
  const [active, setActive] = useState<Product | "history" | "sale" | Receipt | null>(null);
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();

  const history = moves.concat(previous);
  const stock = products.map(item => ({
    ...item, stock: moves.find(move => move.sku === item.sku)?.after ?? item.stock,
  }));
  const filtered = stock.filter(item => {
    const matches = [item.name, item.sku, item.pack].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    return matches && (filter === "All levels" || (filter === "Needs refill" ? level(item) < 2 : levels[level(item)] === filter));
  });
  const start = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1)) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const refill = stock.filter(item => level(item) < 2).length;
  const count = stock.reduce((total, item) => total + item.stock, 0);

  useEffect(() => {
    if (active && !dialog.current?.open) dialog.current?.showModal();
    if (active && typeof active === "object" && "sale" in active) {
      dialog.current?.querySelector<HTMLButtonElement>(`.${s.save}`)?.focus();
    }
  }, [active]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  function showAll() {
    setFilter("All levels");
    setQuery("");
    setPage(0);
  }

  return <div className={s.app} role="region" aria-label="Pharmacy inventory">
    <div className={s.top}>
      <div className={s.brand}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M11 0h10v11h11v4A17 17 0 0 1 15 32h-4V21H0v-4A17 17 0 0 1 17 0" fill="#03947c"/>
          <path d="M11 0h6a17 17 0 0 0-16 11h10M21 32h-6a17 17 0 0 0 16-11H21" fill="#0f6ced" />
          <path d="M16 10v12M10 16h12" stroke="white" strokeWidth="3" />
        </svg>
        Medstock
      </div>
      <span>Pharmacy inventory</span>
      <button type="button" aria-label="Reset demo" title="Reset demo" onClick={() => {
        setMoves([]);
        showAll();
        setNotice("Sample inventory restored.");
      }}><ArrowCounterClockwiseIcon /><span>Reset demo</span></button>
      <button type="button" className={s.newSale} aria-haspopup="dialog" onClick={() => setActive("sale")}>
        <PlusIcon weight="bold"/>New sale
      </button>
    </div>
    <div className={s.metrics}>
      <div><span><PackageIcon weight="duotone"/></span><div>Products<b>{stock.length}</b></div></div>
      <div><span><StackIcon weight="duotone"/></span><div>Units on hand<b>{count.toLocaleString("en-US")}</b></div></div>
      <button type="button" aria-pressed={filter === "Needs refill"} onClick={() => {
        showAll();
        if (filter !== "Needs refill") setFilter("Needs refill");
      }}>
        <span><WarningIcon weight="duotone"/></span><div>Needs refill<b>{refill}</b></div>
        <ArrowUpRightIcon />
      </button>
    </div>

    <div className={s.workspace}>
      <div className={s.catalog}>
        <div className={s.tools}>
          <strong>Inventory</strong>
          <label><MagnifyingGlassIcon />
            <input type="search" aria-label="Search inventory" placeholder="Search name or SKU"
              value={query} onChange={e => { setQuery(e.target.value); setPage(0); }}/>
          </label>
          <label>
            <select aria-label="Stock level" value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }}>
              {["All levels", "Needs refill", ...levels].map(name => <option key={name}>{name}</option>)}
            </select>
            <CaretDownIcon />
          </label>
        </div>
        <table aria-label="Product inventory">
          <thead><tr><th>Product</th><th>On hand</th><th>Refill at</th><th>Status</th><th><span className={s.visuallyHidden}>Adjust stock</span></th></tr></thead>
          <tbody>
            {visible.map(item => (
              <tr key={item.sku}>
                <td><div className={s.product}>
                  <span><item.icon weight="duotone" /></span>
                  <div>{item.name}<small>{item.sku} · {item.pack}</small></div>
                </div></td>
                <td><span>On hand </span>{item.stock}</td>
                <td><span>Refill at </span>{item.min}</td>
                <td><span className={s.badge} data-level={level(item)}>{levels[level(item)]}</span></td>
                <td><button className={s.adjust} type="button" aria-label={`Adjust ${item.name}`}
                  onClick={() => setActive(item)}>Adjust</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && <div className={s.empty}>
          <MagnifyingGlassIcon size={26}/>No matching products
          <button type="button" onClick={showAll}>Clear filters</button>
        </div>}
        <div className={s.pages}>
          <span aria-live="polite">{visible.length ? `${start + 1}–${start + visible.length} of ${filtered.length} products` : "0 products"}</span>
          <button type="button" aria-label="Previous products" disabled={!start} onClick={() => setPage(start / pageSize - 1)}><CaretLeftIcon /></button>
          <button type="button" aria-label="Next products" disabled={start + pageSize >= filtered.length} onClick={() => setPage(start / pageSize + 1)}><CaretRightIcon /></button>
        </div>
      </div>
      <div className={s.activity}>
        <strong><ClockCounterClockwiseIcon />Recent movements</strong>
        <History movements={history.slice(0, 5)}/>
        <button type="button" onClick={() => setActive("history")}>View history <ArrowRightIcon /></button>
      </div>
    </div>
    <div role="status" className={s.notice}>{notice && <span><CheckCircleIcon weight="fill" />{notice}</span>}</div>
    <dialog className={s.modal} ref={dialog} aria-labelledby={title} onClose={() => setActive(null)}>
      {active && <>
        <div className={s.modalHeader}>
          <strong id={title}>{active === "history" ? "Movement history" :
            active === "sale" ? "New sale" : "sale" in active ? "Demo receipt" : "Adjust stock"}</strong>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}><XIcon /></button>
        </div>
        {active === "history" ? <History movements={history}/> :
          active === "sale" ? <Checkout stock={stock} sale={1001 + moves.filter(move => move.sale).length}
            complete={receipt => {
              setMoves(old => [receipt, ...old]);
              setActive(receipt);
            }}/> :
          "sale" in active ? <SaleReceipt receipt={active} close={() => dialog.current?.close()}/> :
          <Adjustment item={active} save={movement => {
            setMoves(old => [movement, ...old]);
            setNotice(`${active.name} · ${movement.after} on hand`);
          }} close={() => dialog.current?.close()} />}
      </>}
    </dialog>
  </div>;
}
