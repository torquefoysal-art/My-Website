import { Garage } from "@/components/scene/Garage";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Nav } from "@/components/site/Nav";
import { Practice } from "@/components/site/Practice";
import { BriefProvider, Planner } from "@/components/site/Planner";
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
          <Practice />
          <Planner />
          <section className="wrap section about" id="about" aria-labelledby="about-title">
            <div>
              <p className="eyebrow">About me</p>
              <h2 className="section-title" id="about-title">Hi, I’m Foysal.</h2>
              <p className="body-copy">I’m a full-stack developer who loves motorcycles. I pay attention to the way a bike responds to the smallest input. I want the same feeling when someone taps a button or checks out on a phone.</p>
              <p className="body-copy">I work directly with business owners, from the first sketch of a website or app through launch, search visibility, and ongoing support.</p>
            </div>
            <Garage />
          </section>
          <Contact />
        </main>
      </BriefProvider>
      <Footer />
    </>
  );
}
