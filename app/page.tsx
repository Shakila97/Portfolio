import { Navigation } from "@/components/Navigation";
import {
  Hero,
  AboutMe,
  Projects,
  Achievements,
  Testimonials,
  Contact,
  Footer,
} from "@/components/sections";

/**
 * Home page. Everything inside `dot-site` uses the dot matrix theme.
 */
export default function Home() {
  return (
    <div className="dot-site">
      <Navigation />
      <main>
        <Hero />
        <Projects />
        <AboutMe />
        <Achievements />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
