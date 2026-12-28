import { ArrowDownIcon, ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { SceneGate } from "@/components/scene/SceneGate";

const capabilities = ["Web design", "Development", "Mobile apps", "E-commerce", "SEO strategy", "Automation"];

export function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="name">
      <div className="wrap hero-layout">
        <div className="hero-copy">
          <p className="eyebrow"><span className="sun" aria-hidden="true"/>Independent digital studio</p>
          <h1 id="name">Websites that<br/>drive <em>growth.</em></h1>
          <p className="lede">I’m Foysal Islam. I design and build websites and mobile apps that turn visitors into customers.</p>
          <div className="hero-actions flex items-center">
            <a href="#contact" className="action primary">Start a project <ArrowUpRightIcon weight="bold" size={18}/></a>
            <a href="#work" className="inline-link">Explore work <ArrowDownIcon size={18}/></a>
          </div>
        </div>
        <SceneGate />
      </div>
      <div className="expertise" aria-label="Capabilities">
        {[0,1].map(index=><ul key={index} aria-hidden={index === 1}>
          {capabilities.map(item => <li key={item}>{item}<i className="spark" aria-hidden="true"/></li>)}
        </ul>)}
      </div>
    </section>
  );
}
