import { Studio } from "@/components/site/Studio";
import { Process } from "@/components/site/Process";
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
      <Nav />
      <BriefProvider>
        <main id="content">
          <Hero />
          <Work />
          <Practice />
          <Process />
          <Studio />
          <Contact />
        </main>
      </BriefProvider>
      <Footer />
    </>
  );
}
