import Image from "next/image";
import {
  ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, BagIcon, BatteryFullIcon,
  BellIcon, CalendarDotsIcon, CaretDownIcon, CellSignalFullIcon, ChartLineUpIcon,
  ChartPieSliceIcon, ClockIcon, DownloadSimpleIcon, GearSixIcon, HeartIcon,
  LeafIcon, MagnifyingGlassIcon, MapPinIcon, MountainsIcon, SquaresFourIcon,
  StarIcon, UsersThreeIcon, WifiHighIcon,
} from "@phosphor-icons/react/ssr";
import s from "./CollectionA.module.css";

// Each miniature is rendered inside the gallery's 1.56:1 size container.
function Photograph({ name }: { name: "venn" | "seceda" | "ostra" }) {
  return <Image className={s.photo} src={`/samples/a-${name}.webp`} alt="" fill unoptimized />;
}

function Atelier() {
  return (
    <div className={s.atelier}>
      <Photograph name="venn" />
      <div className={s.vennHeader}>
        <svg width="5.6cqw" height="4.8cqw" viewBox="0 0 66 55" fill="currentColor">
          <path d="M0 0h13l20 38L53 0h13L37 55h-8Z M23 0h20L33 19Z" />
        </svg>
        <span>Architecture<br/>and interiors</span>
        <span>Projects</span><span>Practice</span><span>Journal</span>
        <span>Get in touch <ArrowUpRightIcon /></span>
      </div>
      <div className={s.vennTitle}>Atelier Venn</div>
      <div className={s.vennCaption}>
        <span>01 &nbsp; / &nbsp; 06</span>
        <span>Casa Sol &nbsp;—&nbsp; Mallorca</span>
        <ArrowLeftIcon /><ArrowRightIcon />
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className={s.status}>
      9:41 <CellSignalFullIcon weight="fill" /><WifiHighIcon weight="bold" /><BatteryFullIcon weight="fill" />
    </div>
  );
}

function Waypeak() {
  return (
    <div className={s.alps}>
      <svg className={s.contours} viewBox="0 0 100 64" fill="none">
        {Array.from({length: 21}, (_, i) => (
          <path key={i} transform={`translate(${(i - 11) * 3.4} ${(i - 11) * 1.65})`}
            d="M-60 120Q-30 40 -1 43T30 29C33 18 21 14 50 13S86 9 89 -7 120 -22 145 -39" />
        ))}
      </svg>
      <div className={s.onboard}>
        <Photograph name="seceda" />
        <StatusBar />
        <div className={s.peakBrand}><MountainsIcon weight="fill" />Waypeak</div>
        <div className={s.splash}>The Alps<br/>are calling.</div>
        <div className={s.begin}>Find a trip <ArrowRightIcon weight="bold" /></div>
      </div>
      <div className={s.trip}>
        <div className={s.tripImage}>
          <Photograph name="seceda" />
          <StatusBar />
          <div className={s.tripIcons}><ArrowLeftIcon /><HeartIcon /></div>
        </div>
        <div className={s.itinerary}>
          <div className={s.region}>
            <MapPinIcon weight="fill"/> Dolomites, Italy <StarIcon weight="fill"/> 4.9
          </div>
          <div className={s.tripName}>Seceda Ridge</div>
          <div className={s.duration}>
            <ClockIcon/> 5 hours <MountainsIcon/> Moderate
          </div>
          <div className={s.dateLabel}>Pick a date <span>June <CaretDownIcon/></span></div>
          <div className={s.dates}>
            {["Mo","Tu","We","Th","Fr"].map((day, i) =>
              <span key={day}>{day}<b>{15 + i}</b></span>)}
          </div>
          <div className={s.reserve}>
            <div><b>€84</b><br/>per person</div><span>Book trip <ArrowRightIcon weight="bold"/></span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Ostra() {
  return (
    <div className={s.ostra}>
      <div className={s.ostraNav}>
        <span>Shop <CaretDownIcon/></span><span>Our story</span>
        <div className={s.ostraMark}>Ostra</div>
        <MagnifyingGlassIcon /><span><BagIcon/> Bag (0)</span>
      </div>
      <div className={s.ostraBody}>
        <div className={s.productCopy}>
          <div className={s.organic}><LeafIcon/> Botanical skincare</div>
          <div className={s.productTitle}>A ritual<br/>for <i>radiance.</i></div>
          <div className={s.productText}>A daily facial serum with rosehip and squalane for soft, dewy skin.</div>
          <div className={s.shop}>Shop the serum <ArrowRightIcon /></div>
        </div>
        <div className={s.productPhoto}>
          <Photograph name="ostra" />
        </div>
      </div>
    </div>
  );
}

const earnings = "M0 107C12 107,13 89,27 94S43 100,56 90 67 87,80 86 96 65,110 61 133 80,147 76 165 66,185 67 204 49,223 52 244 36,264 33 288 39,304 45 332 48,345 40 362 27,377 31 389 36,403 25 428 5,441 12 459 26,473 21 490 7,500 5";
const metrics = [
  ["Revenue", "$84,320", "24.6%"],
  ["Orders", "1,487", "12.8%"],
  ["Conversion", "4.85%", "9.4%"],
];
const channels = [
  ["Organic", "45%", "#365af0"],
  ["Direct", "30%", "#1cbfae"],
  ["Social", "18%", "#ffb55b"],
  ["Other", "7%", "#e2e7f6"],
];

function Metriclane() {
  return (
    <div className={s.analytics}>
      <div className={s.panel}>
        <div className={s.sidebar}>
          <div className={s.metricMark}>
            <svg viewBox="0 0 32 32" width="1em" height="1em" fill="currentColor">
              <path d="M0 20 8 12V29H0ZM12 11 20 3V29H12ZM24 16 32 8V29H24Z"/>
            </svg>
            Metriclane
          </div>
          <div>Workspace</div>
          <span><SquaresFourIcon weight="fill" /> Overview</span>
          <span><ChartLineUpIcon /> Analytics</span>
          <span><ChartPieSliceIcon /> Reports</span>
          <span><UsersThreeIcon /> Customers</span>
          <span><GearSixIcon/> Settings</span>
        </div>
        <div className={s.workspace}>
          <div className={s.topBar}>Overview <BellIcon/><span><DownloadSimpleIcon/> Export</span></div>
          <div className={s.metrics}>
            {metrics.map(([label, value, trend]) => (
              <div key={label}>{label}<span>{value}<small><ArrowUpRightIcon weight="bold"/>{trend}</small></span></div>
            ))}
          </div>
          <div className={s.reports}>
            <div className={s.areaChart}>
              <div className={s.reportTitle}>Revenue <span><CalendarDotsIcon/> Last 6 months</span></div>
              <div className={s.plot}>
                <div><span>$90k</span><span>$60k</span><span>$30k</span><span>$0</span></div>
                <svg viewBox="0 0 500 120" preserveAspectRatio="none" fill="none">
                  {[1,40,80,119].map(y => <path key={y} d={`M0 ${y}H500`} stroke="#d4dbe7" strokeDasharray="5 4"/>)}
                  <path d="M0 104Q30 89 62 107T142 86 219 81 294 68 355 74 418 50 500 42" stroke="#94a8fc" strokeWidth="2.5" strokeDasharray="7 5" />
                  <path d={earnings + "V120H0Z"} fill="#386eff" opacity=".09" />
                  <path d={earnings} stroke="#365af0" strokeWidth="3.4" />
                </svg>
                <div>{["Jan","Feb","Mar","Apr","May","Jun"].map(month => <span key={month}>{month}</span>)}</div>
              </div>
            </div>
            <div className={s.channels}>
              <div className={s.reportTitle}>Top channels</div>
              <div className={s.donut}/>
              {channels.map(([label, value, color]) =>
                <span key={label}><i style={{ background:color }} />{label}<strong>{value}</strong></span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const designs = [Atelier, Waypeak, Ostra, Metriclane];

export function SampleA({ index }: { index: number }) {
  const Design = designs[index];
  return <div aria-hidden="true" className={s.sample}><Design /></div>;
}
