import { Loader } from "@/components/Loader";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Band } from "@/components/Band";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CursorBadge } from "@/components/motion/CursorBadge";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Loader />
      <Nav />
      {/* main is the curtain: opaque, above the footer that waits underneath */}
      <main className="relative z-10 border-b border-line bg-fog">
        <Hero />
        <Band />
        <Projects />
        <About />
        <Contact />
      </main>
      <Footer />
      <CursorBadge />
    </>
  );
}
