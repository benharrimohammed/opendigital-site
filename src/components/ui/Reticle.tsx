import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "motion/react";
import { useCapabilities } from "@/hooks/useCapabilities";

const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, [data-cursor]";

/**
 * Sci-fi targeting reticle that follows the mouse on desktop.
 * `pointer-events: none` throughout, so it never blocks clicks.
 * Add `data-cursor="OPEN"` to any element to show a label on hover.
 */
export function Reticle() {
  const { richPointer } = useCapabilities();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 420, damping: 34, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 420, damping: 34, mass: 0.5 });
  const [hover, setHover] = useState<{ active: boolean; label: string | null; text: boolean }>({
    active: false,
    label: null,
    text: false,
  });
  const [visible, setVisible] = useState(false);
  const [down, setDown] = useState(false);
  // Mirrors of state so pointermove only triggers a React render when something changes.
  const visibleRef = useRef(false);
  const lastTarget = useRef<Element | null>(null);

  useEffect(() => {
    if (!richPointer) return;
    const root = document.documentElement;
    root.classList.add("has-reticle");

    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      if (e.target === lastTarget.current) return;
      lastTarget.current = e.target as Element | null;
      const target = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
      const label = target?.getAttribute("data-cursor") ?? null;
      const text = !!target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      setHover((prev) =>
        prev.active === !!target && prev.label === label && prev.text === text
          ? prev
          : { active: !!target, label, text },
      );
    };
    const onLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      root.classList.remove("has-reticle");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [richPointer, x, y]);

  if (!richPointer) return null;

  const size = hover.text ? 10 : hover.active ? 56 : 30;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]" style={{ opacity: visible ? 1 : 0 }}>
      {/* Centre dot: exact position */}
      <motion.div
        className="absolute -ml-0.5 -mt-0.5 left-0 top-0 h-1 w-1 rounded-full bg-cyan-signal shadow-[0_0_8px_#00F0FF]"
        style={{ x, y }}
      />
      {/* Ring: lags slightly behind */}
      <motion.div className="absolute left-0 top-0" style={{ x: ringX, y: ringY }}>
        <motion.div
          className="relative"
          initial={false}
          animate={{
            width: size,
            height: size,
            x: "-50%",
            y: "-50%",
            rotate: hover.active ? 45 : 0,
            scale: down ? 0.8 : 1,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
        >
          <span className="absolute inset-0 rounded-full border border-cyan-signal/40" />
          {/* Four tick marks */}
          {[0, 90, 180, 270].map((deg) => (
            <span
              key={deg}
              className="absolute left-1/2 top-1/2 h-[6px] w-px bg-cyan-signal"
              style={{ transform: `rotate(${deg}deg) translateY(calc(-50% - ${size / 2}px))`, transformOrigin: "center" }}
            />
          ))}
        </motion.div>
        <AnimatePresence>
          {hover.label && (
            <motion.span
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className="absolute left-9 top-2 whitespace-nowrap bg-cyan-signal px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-hud text-void"
            >
              {hover.label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
