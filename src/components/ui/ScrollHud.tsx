import { useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";

/** Top progress hairline + bottom-left scroll telemetry readout (desktop). */
export function ScrollHud() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  // Write the readout straight to the DOM: no React re-render on every scroll frame.
  const pctRef = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (pctRef.current) pctRef.current.textContent = String(Math.round(v * 100)).padStart(3, "0");
  });

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-px origin-left bg-gradient-to-r from-brand-green via-cyan-signal to-violet-pulse"
        style={{ scaleX }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-5 right-5 z-40 hidden items-center gap-3 border border-white/[0.07] bg-void/90 px-3 py-2 font-mono text-[10px] uppercase tracking-hud text-ink-faint lg:flex"
      >
        <span className="relative h-6 w-px bg-white/10">
          <motion.span
            className="absolute inset-x-0 top-0 h-full origin-top bg-cyan-signal"
            style={{ scaleY: scaleX }}
          />
        </span>
        <span>
          DEPTH <span ref={pctRef} className="text-cyan-signal">000</span>%
        </span>
      </div>
    </>
  );
}
