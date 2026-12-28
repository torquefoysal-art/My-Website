import {
  ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, BatteryFullIcon, BellIcon,
  CellSignalFullIcon, ChartBarIcon, DotsThreeIcon, FireIcon, HouseSimpleIcon,
  LightningIcon, MagnifyingGlassIcon, MedalIcon, PlayIcon, ShareIcon, SneakerMoveIcon,
  WifiHighIcon,
} from "@phosphor-icons/react/ssr";
import styles from "./CollectionC.module.css";

function Forna() {
  return (
    <div className={styles.forna}>
      <div className={styles.fornaBar}>
        <span className={styles.fornaLogo}>
          <svg viewBox="0 0 42 27" width="1em" fill="currentColor">
            <path d="M0 24v-3a21 21 0 0 1 42 0v3H30v-3a9 9 0 0 0-18 0v3z" />
            <path d="M21 24c-7-.3-6-7-2-9-1.3 3.2 2.5 4.3 2-2 7 5 6.5 11 0 11Z" />
          </svg>
          Forna
        </span>
        <span>Menu</span><span>Our story</span><span>Visit</span>
      </div>
      <div className={styles.fornaBody}>
        <div className={styles.smallCaps}>Pizzeria Napoletana</div>
        <div className={styles.pizzaTitle}>Pizza di<br /><i>Napoli.</i></div>
        <div className={styles.fornaButton}>View menu <ArrowUpRightIcon weight="bold" /></div>
      </div>
      <div className={styles.oven}><FireIcon weight="fill"/> Wood-fired at 450°C</div>
    </div>
  );
}

function Status() {
  return (
    <div className={styles.status}>
      <span>9:41</span><CellSignalFullIcon weight="fill" />
      <WifiHighIcon weight="bold" /><BatteryFullIcon weight="fill" />
    </div>
  );
}

function TempoRun() {
  return (
    <div className={styles.track}>
      <div className={styles.runPhone}>
        <Status />
        <div className={styles.appBar}>
          <span className={styles.tempo}><LightningIcon weight="fill"/>tempo</span>
          <BellIcon />
        </div>
        <div className={styles.gauge}>
          <svg viewBox="0 0 220 220" fill="none" strokeWidth={13} strokeLinecap="round">
            {[100, 82, 64].map((radius, i) => (
              <g key={radius} transform="rotate(-90 110 110)">
                <circle cx={110} cy={110} r={radius} stroke="#27272e" />
                <circle cx={110} cy={110} r={radius} stroke={["#b5faab","#c5adff","#f9a46e"][i]}
                  pathLength="100" strokeDasharray={["81 19","66 34","45 55"][i]} />
              </g>
            ))}
          </svg>
          <SneakerMoveIcon weight="fill" />
          <span>8.12</span>
          <small>km today</small>
        </div>
        <div className={styles.daily}>
          <div>Duration<b>42:16</b></div><div>Energy<b>412 kcal</b></div><div>Pace<b>5′12″</b></div>
        </div>
        <div className={styles.start}><PlayIcon weight="fill" />Start run</div>
        <div className={styles.tabs}>
          <HouseSimpleIcon weight="fill" /><ChartBarIcon /><MedalIcon /><DotsThreeIcon weight="bold" />
        </div>
      </div>
      <div className={styles.runPhone}>
        <Status />
        <div className={styles.appBar}><ArrowLeftIcon /><span>Run details</span><ShareIcon /></div>
        <div className={styles.map}>
          <svg viewBox="0 0 300 225" fill="none" strokeLinejoin="round">
            <path d="M97 -10L122 50 157 71 168 110 205 140 226 212 228 230" stroke="#364251" strokeWidth={16} />
            <path d="M0 41 129 15 267 23 303 16M-10 85 52 145 131 123 193 93 300 70M46 225 61 192 220 164 305 128M-8 161 102 198 305 194M75 0 125 165 177 225M200 0 207 66 255 191 261 230" stroke="#53515c" strokeWidth={3} />
            <path d="M144 121 73 139 57 90 91 80 82 47 151 39 157 53 205 44 210 69 240 62 260 140 190 155 192 168 137 177 127 152 142 147Z" stroke="#b8faab" strokeWidth={5} />
            <circle cx={144} cy={121} r={7} stroke="white" strokeWidth={3} fill="#683cc2" />
          </svg>
        </div>
        <div className={styles.summary}>
          Morning run
          <div><b>8.12</b> km</div>
        </div>
        <div className={styles.pace}>
          <span>Pace</span><span>5′12″ / km</span>
          <div className={styles.bars}>
            {[30,42,56,49,50,65,56,52,64,79,81,62,55,69,72,80,74,82,100,86,77,56,65,80,75,68,89,85,94,76].map((height, i) =>
              <i key={i} style={{ height: height + "%" }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

// NASA's Webb NIRCam image of NGC 3324, https://images.nasa.gov/details/carina_nebula
function EventHorizon() {
  return (
    <div className={styles.horizon}>
      <div className={styles.spaceBar}>
        <span className={styles.eventLogo}>
          <svg width="1.5em" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={1.7}>
            <circle cx="20" cy="20" r="13" />
            <ellipse cx="20" cy="20" rx="21" ry="5" transform="rotate(-37 20 20)" />
            <circle cx="20" cy="20" r="6" fill="currentColor" />
          </svg>
          Event Horizon
        </span>
        <span>Stories</span><span>Atlas</span><span>About</span>
        <MagnifyingGlassIcon size="1.42em" />
      </div>
      <div className={styles.horizonMain}>
        <div className={styles.smallCaps}>Field notes &nbsp; / &nbsp; NGC 3324</div>
        <div className={styles.spaceTitle}>The Cosmic<br/>Cliffs</div>
        <div className={styles.explore}><span><ArrowRightIcon/></span>Read the story</div>
      </div>
      <div className={styles.spaceFooter}>
        01 <i/> 06
        <span>NASA, ESA, CSA, STScI, Webb ERO Production Team</span>
      </div>
    </div>
  );
}

const previews = [Forna, TempoRun, () => <div className={styles.mallow}/>, EventHorizon];

export function SampleC({ index }: { index: number }) {
  const Preview = previews[index];
  return <div className={styles.sample} aria-hidden="true"><Preview /></div>;
}
