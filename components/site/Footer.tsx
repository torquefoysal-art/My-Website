import { ArrowUpIcon, ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { profile } from "@/lib/content";
import s from "./Contact.module.css";

// A fixed starfield keeps the server render and hydrated sky identical.
const stars = Array.from({ length: 120 }, (_, i) =>
  `M${(i * 971 + i * i * 5) % 1600} ${(i * 171 + i * i * 13) % 329}h.01`
);

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.sky} aria-hidden="true">
        <svg viewBox="0 0 1600 350" preserveAspectRatio="none" stroke="currentColor" strokeLinecap="round">
          <path d={stars.slice(0, 83).join("")} strokeWidth="1.6" opacity=".48"/>
          <path d={stars.slice(83).join("")} strokeWidth="2.7" opacity=".74"/>
          <path d="M342 51l1 6 6 1-6 1-1 6-1-6-6-1 6-1zM1199 95l1 6 6 1-6 1-1 6-1-6-6-1 6-1z" fill="currentColor"/>
        </svg>
        <div className={s.rim}/>
      </div>
      <div className={`wrap ${s.signoff}`}>
        <div className={s.signature}>Foysal <em>Studio</em></div>
        <div className={s.credits}>
          <span>Designed &amp; built by Foysal Islam</span>
          <a href={profile.github}>GitHub <ArrowUpRightIcon size={17} /></a>
          <a href="#home">Back to top <ArrowUpIcon size={17} /></a>
        </div>
      </div>
    </footer>
  );
}
