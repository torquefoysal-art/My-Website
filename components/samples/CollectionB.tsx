import {
  AirplaneTiltIcon, ArrowDownLeftIcon, ArrowLeftIcon, ArrowRightIcon,
  ArrowUpRightIcon, BatteryFullIcon, CellSignalFullIcon, CoffeeIcon,
  DotsThreeIcon, PackageIcon, PlusIcon, ShoppingBagIcon,
  ShoppingCartSimpleIcon, WifiHighIcon,
} from "@phosphor-icons/react/ssr";
import styles from "./CollectionB.module.css";

function Orlo() {
  return <div className={styles.orlo}>
    <div className={styles.mast}>
      <span className={styles.orloMark}>orlo</span>
      <span>Headphones</span><span>Speakers</span><span>Journal</span>
      <span className={styles.bag}><ShoppingBagIcon/> Bag (0)</span>
    </div>
    <div className={styles.orloText}>
      <span className={styles.series}>H–01 &nbsp; / &nbsp; Wireless headphones</span>
      <div>Quiet by<br/><i>design.</i></div>
      <span className={styles.shop}>Shop H–01 <ArrowUpRightIcon weight="bold"/></span>
      <span className={styles.price}>$349</span>
    </div>
    <div className={styles.phones}/>
    <div className={styles.pager}>
      <ArrowLeftIcon/> 01 <span/> 03 <ArrowRightIcon/>
      <span className={styles.finishes}>Sand <i/><i/><i/></span>
    </div>
  </div>;
}

function Status() {
  return <div className={styles.status}>
    9:41 <CellSignalFullIcon weight="fill"/><WifiHighIcon weight="bold"/><BatteryFullIcon weight="fill"/>
  </div>;
}

function Volt() {
  return <div className={styles.volt}>
    <svg className={styles.ribbon} viewBox="0 0 1000 640" fill="none">
      {Array.from({ length: 20 }, (_, i) => <path key={i} stroke="currentColor" strokeWidth="1.4"
        d={`M0 ${100+15*i} C260 ${52+25*i} 250 ${690-i*17} 500 370 S820 ${72+14*i} 1000 ${62+17*i}`}/>)}
    </svg>
    <div className={styles.device}>
      <Status/>
      <div className={styles.deviceHeading}>
        <svg viewBox="0 0 30 28"><path fill="#bcfb42" d="M3 1h8l4 14L23 1h7L15 27H9z"/></svg>Volt
        <DotsThreeIcon weight="bold"/>
      </div>
      <div className={styles.card}>
        Total balance
        <strong>$12,480.20</strong>
        <div><span>•••• &nbsp; 0420</span><i/></div>
      </div>
      <div className={styles.actions}>
        <span><PlusIcon weight="bold"/>Add</span>
        <span><ArrowUpRightIcon weight="bold"/>Send</span>
        <span><ArrowDownLeftIcon weight="bold"/>Receive</span>
      </div>
      <div className={styles.listTitle}>Transactions <span>See all</span></div>
      <div className={styles.row}><CoffeeIcon/>Daily Brew<span>−$6.50</span></div>
      <div className={styles.row}><PackageIcon/>Supply Co.<span>−$52.10</span></div>
    </div>
    <div className={styles.device}>
      <Status/>
      <div className={styles.deviceHeading}><ArrowLeftIcon/>Spending<DotsThreeIcon weight="bold"/></div>
      <div className={styles.months}><span>Week</span><b>Month</b><span>Year</span></div>
      <div className={styles.total}>This month<strong>$2,490.18</strong></div>
      <div className={styles.chart}>
        {[42, 70, 35, 62, 87, 55, 100, 65, 83, 39, 48, 70, 25].map((h,i) =>
          <span key={i} style={{height: h + "%"}}/>)}
      </div>
      <div className={styles.axis}>1 Jul<span>15 Jul</span>31 Jul</div>
      <div className={styles.listTitle}>Categories</div>
      <div className={styles.row}><AirplaneTiltIcon/>Travel<span>$780.40</span></div>
      <div className={styles.row}><ShoppingCartSimpleIcon/>Groceries<span>$415.00</span></div>
    </div>
  </div>;
}

function Traxa() {
  return <div className={styles.traxa}>
    <div className={styles.blackStock}>
      <div className={styles.shippingLabel}>Worldwide freight <span>Air / Land / Sea</span></div>
      <div className={styles.traxaMark}>
        <svg viewBox="0 0 75 58" fill="#ff501a">
          <path d="M0 0h20l19 28-19 30H0l19-30zM28 0h20l19 28-19 30H28l19-30z"/>
        </svg>traxa
      </div>
      <div className={styles.stockFoot}>Global<br/>Logistics<span/><ArrowUpRightIcon weight="bold"/></div>
    </div>
    <div className={styles.paperStock}>
      <div className={styles.labelHead}>traxa <span>Priority<br/>Air freight</span><AirplaneTiltIcon weight="fill"/></div>
      <div className={styles.route}>AMS <ArrowRightIcon/> SIN</div>
      <div className={styles.shippingLabel}>Zone 4 <span>1 of 1</span></div>
      <div className={styles.barcode}/>
      <div className={styles.shippingLabel}>TRX–4917–0080<span>12 KG</span></div>
    </div>
  </div>;
}

function Posters() {
  return <div className={styles.wall}>
    {[0, 1, 2].map(index =>
      <div className={styles.poster} key={index}>
        <div>Form<br/>Week</div>
        <span>12—16<br/>June</span>
        <svg viewBox="0 0 260 260" fill="none" stroke="currentColor" strokeWidth="6">
          {index === 0 && Array.from({length: 18}, (_, i) =>
            <ellipse key={i} cx="130" cy="130" rx="119" ry="49" transform={`rotate(${i*10} 130 130)`}/>)}
          {index === 1 && Array.from({length: 14}, (_, i) =>
            <circle key={i} cx={130 + 4 * i} cy={130 - 3 * i} r={119 - i * 8.5}/>)}
          {index === 2 && Array.from({length: 16}, (_, i) =>
            <ellipse key={i} cx="130" cy={37 + 12.5 * i} rx="118" ry="30" transform="rotate(-32 130 130)"/>)}
        </svg>
        <div className={styles.posterFooter}>Graphic design<br/>festival &nbsp; / &nbsp; Basel <ArrowUpRightIcon weight="bold"/></div>
      </div>
    )}
  </div>;
}

export function SampleB({index}: {index: number}) {
  const Sample = [Orlo, Volt, Traxa, Posters][index];
  return <div aria-hidden="true" className={styles.art}><Sample/></div>;
}
