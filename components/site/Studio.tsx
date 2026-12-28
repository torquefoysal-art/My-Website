import Image from "next/image";
import { ArrowUpRightIcon, PlusIcon } from "@phosphor-icons/react/ssr";
import { profile } from "@/lib/content";

const questions = [
  ["Can you improve an existing website?", "Yes. Send me the link and the main problem you want to solve. I’ll look at the current pages, mobile experience and search visibility, then recommend which parts to keep, repair or rebuild."],
  ["How much will my project cost?", "The quote depends on the number of pages or screens, the features and any outside systems we need to connect. Share your priorities and budget range so I can separate the essentials from optional features."],
  ["How long does a build take?", "A single landing page has a shorter path to launch than an app with accounts and payments. Once we confirm the features, content and review dates, I’ll send a schedule with milestones for design, testing and launch."],
  ["Can you handle search optimization?", "Yes. I can review the terms your customers use, improve page titles and internal links, fix indexing issues and set up reporting so you can track visits and inquiries from search."],
  ["Can my website and app share data?", "Yes. A store, for example, can use one catalog for both platforms. When an item sells in the app, the website can show the new stock level without a second update."],
  ["What happens after launch?", "I’ll walk you through routine updates and show you where to find your data. If you want ongoing help, we can agree on a plan for maintenance, performance checks and new features."],
];

export function Studio() {
  return <>
    <section id="about" className="wrap section about" aria-labelledby="about-title">
      <div className="studio-image"><Image fill sizes="(max-width: 768px) 92vw, 45vw" src="/images/workbench.webp" alt="Studio artwork with a carbon motorcycle helmet beside a developer’s screen"/></div>
      <div>
        <p className="eyebrow">Behind the studio</p>
        <h2 className="section-title" id="about-title">Foysal <em>Islam.</em></h2>
        <p className="body-copy">I run Foysal Studio. I design the screens, write the code and connect the tools your business already uses. You work with me from our first conversation through launch.</p>
        <p className="body-copy">I love motorcycles, so I built one you could take apart with a scroll. For a shop, the useful part of that same technology is letting a customer turn a product around and see what they’re buying.</p>
        <a className="inline-link" href={profile.github}>Find me on GitHub <ArrowUpRightIcon size={18}/></a>
      </div>
    </section>
    <section id="faq" className="wrap section split faq" aria-labelledby="faq-title">
      <div>
        <p className="eyebrow">FAQ</p>
        <h2 className="section-title" id="faq-title">Before we<br/><em>start.</em></h2>
      </div>
      <div>
        {questions.map(([q,a])=>
          <details key={q} name="faq">
            <summary>{q}<PlusIcon size={22}/></summary><p>{a}</p>
          </details>)}
      </div>
    </section>
  </>;
}
