import { MotionConfig } from "motion/react";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { PointerProvider } from "@/components/providers/PointerProvider";
import { Reticle } from "@/components/ui/Reticle";
import { ScrollHud } from "@/components/ui/ScrollHud";
import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Mission } from "@/components/sections/Mission";
import { Work } from "@/components/sections/Work";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";

export default function App() {
  return (
    // reducedMotion="user": Motion drops transform animations when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <PointerProvider>
          <a
            href="#mission"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-cyan-signal focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-void"
          >
            Skip to content
          </a>
          <ScrollHud />
          <Navbar />
          <main>
            <Hero />
            <Mission />
            <Work />
            <Contact />
          </main>
          <Footer />
          <Reticle />
        </PointerProvider>
      </SmoothScroll>
    </MotionConfig>
  );
}
