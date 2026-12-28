"use client";

import Image from "next/image";
import { LampScene } from "@/components/scene/LampScene";
import { useRef, useState } from "react";
import {
  ArrowLeftIcon, ArrowRightIcon, BatteryFullIcon, CellSignalFullIcon, CheckIcon,
  MinusIcon, PlusIcon, ShoppingBagIcon, TrashSimpleIcon, WifiHighIcon,
} from "@phosphor-icons/react";
import styles from "./CommerceDemo.module.css";

const lamps = [
  { name: "Dome", finish: "Matte black", material: "Steel", price: 185, color: "black" },
  { name: "Lantern", finish: "Ivory", material: "Rice paper", price: 126, color: "white" },
  { name: "Pivot", finish: "Brushed gold", material: "Brass", price: 249, color: "gold" },
];

function StatusBar() {
  return (
    <div className={styles.status} aria-hidden="true">
      <span>9:41</span>
      <span className={styles.camera} />
      <span>
        <CellSignalFullIcon weight="fill" />
        <WifiHighIcon weight="bold" />
        <BatteryFullIcon weight="fill" />
      </span>
    </div>
  );
}

export function CommerceDemo() {
  const [index, setIndex] = useState(0);
  return (
    <article className="commerce" aria-labelledby="shop-heading" id="lighting">
      <div className="lodge" aria-hidden="true">
        <div className="table-lamp"><LampScene index={index} /></div>
      </div>
      <div className="project-caption">
        <div className="index-label"><b>02</b> Mobile commerce</div>
        <h3 id="shop-heading">Lighting<br/><em>store.</em></h3>
        <p>See each lamp in the room as you browse. Add one to the bag to try the checkout.</p>
        <div className="lamp-picks" role="group" aria-label="Preview in the room">
          {lamps.map(({name},i)=>
            <button type="button" key={name} onClick={()=>setIndex(i)} aria-pressed={index===i}>{name}</button>)}
        </div>
      </div>
      <div className="phone-studio">
        <div className="handset"><Shop index={index} setIndex={setIndex}/></div>
      </div>
    </article>
  );
}

function Shop({index,setIndex}:{index:number;setIndex:(i:number)=>void}) {
  const [bag, setBag] = useState(() => lamps.map(() => 0));
  const [view, setView] = useState<"shop" | "bag" | "done">("shop");
  const back = useRef<HTMLButtonElement>(null);
  const open = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const lamp = lamps[index];
  const count = bag.reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = bag.reduce((sum, quantity, i) => sum + quantity * lamps[i].price, 0);

  function changeQuantity(i: number, delta: number) {
    setBag(prev => prev.map((qty, item) => item === i ? Math.max(0, qty + delta) : qty));
    if (bag[i] + delta === 0) back.current?.focus({ preventScroll: true });
  }

  function goTo(next: typeof view) {
    setView(next);
    if (next === "done") setBag(lamps.map(() => 0));
    requestAnimationFrame(() => {
      const target = next === "shop" ? open : back;
      target.current?.focus({ preventScroll: true });
    });
  }

  function step(by: number) {
    setIndex((index + by + lamps.length) % lamps.length);
  }

  return (
    <div className={styles.device} role="group" aria-label="Interactive demo of a lighting store">
      <div className={styles.screen}>
        <StatusBar />
        {view === "shop" ? (
          <div className={styles.shop} onKeyDown={e => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}>
            <div className={styles.top}>
              <span>Table lamps</span>
              <button type="button" ref={open} className={styles.open}
                aria-label={`Open shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
                onClick={() => goTo("bag")}>
                <ShoppingBagIcon />
                {count > 0 && <span>{count}</span>}
              </button>
            </div>
            <div className={styles.products}
              onPointerDown={e => {
                if (!e.isPrimary || e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                swipe.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerCancel={() => { swipe.current = null; }}
              onPointerUp={e => {
                if (!swipe.current || !e.isPrimary) return;
                const dx = e.clientX - swipe.current.x;
                const dy = e.clientY - swipe.current.y;
                if (Math.abs(dx) > Math.max(30, Math.abs(dy) * 1.4)) step(dx < 0 ? 1 : -1);
                swipe.current = null;
              }}>
              {lamps.map(({ name, color, finish }, i) => (
                <Image key={name} src={`/images/lighting-${color}.webp`} fill unoptimized
                  draggable={false} alt={`${finish} ${name} lamp`} aria-hidden={i !== index} />
              ))}
            </div>
            <div className={styles.controls}>
              <button type="button" aria-label="Previous lamp" onClick={() => step(-1)}><ArrowLeftIcon /></button>
              {lamps.map(({ name }, i) =>
                <button type="button" className={styles.dot} key={name} onClick={() => setIndex(i)}
                  aria-label={`Show ${name} lamp`} aria-pressed={i === index} />
              )}
              <button type="button" aria-label="Next lamp" onClick={() => step(1)}><ArrowRightIcon /></button>
            </div>
            <div className={styles.info} aria-live="polite" aria-atomic="true">
              <div><span>{lamp.name}</span><span>${lamp.price}</span></div>
              <div>
                <i className={styles[lamp.color]} />{lamp.finish} · {lamp.material}
              </div>
            </div>
            <button type="button" className={styles.action} onClick={() => {
              changeQuantity(index, 1);
              goTo("bag");
            }}>
              Add to bag <PlusIcon />
            </button>
          </div>
        ) : view === "bag" ? (
          <div className={styles.bag}>
            <div className={styles.top}>
              <button type="button" ref={back} onClick={() => goTo("shop")} aria-label="Continue shopping">
                <ArrowLeftIcon />
              </button>
              Your bag
            </div>
            {count ? (
              <>
                <ul className={styles.items} aria-label="Bag items">
                  {lamps.map(({ name, color, price }, i) => bag[i] > 0 && (
                    <li key={name}>
                      <Image src={`/images/lighting-${color}.webp`} width={96} height={96} unoptimized alt="" />
                      <div>
                        <div>{name}<span>${price * bag[i]}</span></div>
                        <div className={styles.quantity}>
                          <button type="button" onClick={() => changeQuantity(i, -1)}
                            aria-label={bag[i] === 1 ? `Remove ${name}` : `Decrease ${name} quantity`}>
                            {bag[i] === 1 ? <TrashSimpleIcon /> : <MinusIcon />}
                          </button>
                          {bag[i]}
                          <button type="button" onClick={() => changeQuantity(i, 1)} aria-label={`Increase ${name} quantity`}>
                            <PlusIcon />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className={styles.total} aria-live="polite" aria-atomic="true">
                  Subtotal <span>${subtotal}</span>
                </div>
                <button type="button" className={styles.action} onClick={() => goTo("done")}>
                  Finish demo <ArrowRightIcon />
                </button>
              </>
            ) : (
              <>
                <div className={styles.message} role="status">
                  <ShoppingBagIcon weight="light" />Your bag is empty.
                </div>
                <button type="button" className={styles.action} onClick={() => goTo("shop")}>Browse lamps <ArrowRightIcon /></button>
              </>
            )}
          </div>
        ) : (
          <div className={styles.bag}>
            <div className={styles.message} role="status">
              <CheckIcon />Demo complete
              <span>No order was placed.</span>
            </div>
            <button type="button" className={styles.action} ref={back} onClick={() => goTo("shop")}>
              Return to shop <ArrowRightIcon />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
