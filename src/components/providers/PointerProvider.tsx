import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { useCapabilities } from "@/hooks/useCapabilities";

interface PointerState {
  /** Pointer x/y normalised to -1..1 from the viewport centre (spring-smoothed). */
  x: MotionValue<number>;
  y: MotionValue<number>;
}

const PointerContext = createContext<PointerState | null>(null);

/**
 * Tracks the mouse once for the whole page and shares it as motion values, so
 * parallax layers don't each attach their own listeners. Values only drive
 * transforms (compositor work), never CSS variables on <html>, which would
 * restyle the whole document on every mouse move.
 */
export function PointerProvider({ children }: { children: ReactNode }) {
  const { richPointer } = useCapabilities();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 80, damping: 20, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 80, damping: 20, mass: 0.6 });

  useEffect(() => {
    if (!richPointer) {
      rawX.set(0);
      rawY.set(0);
      return;
    }
    let frame = 0;
    let last = { x: 0.5, y: 0.5 };

    const onMove = (e: PointerEvent) => {
      last = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        rawX.set(last.x * 2 - 1);
        rawY.set(last.y * 2 - 1);
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [richPointer, rawX, rawY]);

  return <PointerContext.Provider value={{ x, y }}>{children}</PointerContext.Provider>;
}

export function usePointer() {
  const ctx = useContext(PointerContext);
  if (!ctx) throw new Error("usePointer must be used inside <PointerProvider>");
  return ctx;
}
