import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Nav } from "@/components/site/Nav";
import { Practice } from "@/components/site/Practice";
import { Work } from "@/components/site/Work";
import { BriefProvider } from "@/components/site/Planner";
import { profile, services } from "@/lib/content";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  email: profile.email,
  jobTitle: profile.role,
  sameAs: [profile.github],
  knowsAbout: services.map(({title}) => title),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}/>
      <a href="#content" className="skip">Skip to content</a>
      <div id="top" className="absolute top-0 h-4" />
      <Nav />
      <BriefProvider>
        <main id="content">
          <Hero />
          <Work />
          <Practice />
          <section className="about" id="about" aria-labelledby="about-title">
            <div className="wrap section split">
              <div>
                <p className="eyebrow"><span className="sun" aria-hidden="true"/>Behind the studio</p>
                <h2 className="section-title" id="about-title">Foysal <em>Islam.</em></h2>
              </div>
              <div className="about-copy">
                <p>I work directly with business owners to design, build, and improve the digital side of their business.</p>
                <p className="body-copy">I start with a question. What should a customer be able to do faster? It might be finding a service, booking an appointment, or buying a product on their phone. That’s the first thing I design and test.</p>
                <p className="body-copy">I stay involved after launch, using search data and customer feedback to decide what to improve next.</p>
              </div>
            </div>
          </section>
          <Contact />
        </main>
      </BriefProvider>
      <Footer />
    </>
  );
}
