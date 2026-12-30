import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { Experience } from "@/components/sections/Experience";
import { Skills } from "@/components/sections/Skills";
import { AboutContact } from "@/components/sections/AboutContact";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navigation />
      <main id="main-content">
        <Hero />
        <Work />
        <Experience />
        <Skills />
        <AboutContact />
      </main>
      <Footer />
    </>
  );
}
