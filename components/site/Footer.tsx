import { ArrowUpIcon, ArrowUpRightIcon, GithubLogoIcon } from "@phosphor-icons/react/ssr";
import { profile } from "@/lib/content";
import { FooterArt } from "./FooterArt";
import s from "./Footer.module.css";

const sections = [
  { title: "Studio", links: [
    ["What I do", "services"], ["How I work", "process"],
    ["About Foysal", "about"], ["Questions", "faq"],
  ] },
  { title: "Work", links: [
    ["Design portfolio", "designs"], ["Restaurant CRM", "restaurant-crm"],
    ["Bike store", "bike-store"], ["Pharmacy system", "pharmacy"],
  ] },
];

export function Footer() {
  return (
    <footer id="footer" className={s.footer}>
      <div className={s.cover}>
        <div className={`wrap ${s.masthead}`}>
          <div className={s.signature}>
            <span>Foysal</span> <em>Studio</em>
          </div>
          <div className={s.emblem}><FooterArt /></div>
        </div>
      </div>
      <div className="wrap">
        <div className={s.directory}>
          <div className={s.connect}>
            <p>Get in touch</p>
            <a className={s.address} href={`mailto:${profile.email}`}>
              {profile.email}<ArrowUpRightIcon aria-hidden="true" />
            </a>
            <a className={s.github} href={profile.github}>
              <GithubLogoIcon weight="fill" size={20} aria-hidden="true"/> GitHub <ArrowUpRightIcon size={15} aria-hidden="true" />
            </a>
          </div>
          {sections.map(section => (
            <nav aria-label={section.title} key={section.title}>
              <p>{section.title}</p>
              {section.links.map(([label, id]) => (
                <a href={`#${id}`} key={id}>{label}<ArrowUpRightIcon size={15} aria-hidden="true" /></a>
              ))}
            </nav>
          ))}
          <a className={s.up} href="#home" aria-label="Back to top">
            <span><ArrowUpIcon size={27} aria-hidden="true" /></span>Back to top
          </a>
        </div>
        <div className={s.credits}>
          <span>© Foysal Studio</span>
          <span>Designed &amp; built by <strong>{profile.name}</strong></span>
        </div>
      </div>
    </footer>
  );
}
