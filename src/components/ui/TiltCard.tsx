import { useRef, type ReactNode, type PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useCapabilities } from "@/hooks/useCapabilities";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Max rotation in degrees. */
  max?: number;
  /** Spotlight colour (rgba). */
  glow?: string;
  as?: "div" | "article" | "li";
}

/**
 * Card that tilts toward the mouse and lights a spotlight under the pointer.
 * Everything animates through transforms/opacity only (compositor work, no
 * repaint), and the card's size is measured once on enter, not on every move.
 * On touch devices or with reduced motion it renders flat.
 */
export function TiltCard({
  children,
  className = "",
  max = 7,
  glow = "rgba(0,240,255,0.14)",
  as = "div",
}: TiltCardProps) {
  const { richPointer } = useCapabilities();
  const ref = useRef<HTMLDivElement>(null);
  const rect = useRef<DOMRect | null>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 18, mass: 0.4 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  // Spotlight blob position in px inside the card.
  const sx = useMotionValue(0);
  const sy = useMotionValue(0);
  const spotlightOpacity = useSpring(0, { stiffness: 200, damping: 30 });

  const onEnter = () => {
    if (!richPointer || !ref.current) return;
    rect.current = ref.current.getBoundingClientRect();
    spotlightOpacity.set(1);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!richPointer) return;
    const r = rect.current ?? ref.current?.getBoundingClientRect();
    if (!r) return;
    const lx = e.clientX - r.left;
    const ly = e.clientY - r.top;
    px.set(lx / r.width);
    py.set(ly / r.height);
    sx.set(lx);
    sy.set(ly);
  };
  const onLeave = () => {
    rect.current = null;
    px.set(0.5);
    py.set(0.5);
    spotlightOpacity.set(0);
  };

  const Comp = motion[as] as typeof motion.div;

  return (
    <Comp
      ref={ref}
      onPointerMove={onMove}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      style={richPointer ? { rotateX, rotateY, transformPerspective: 1000 } : undefined}
      className={`relative ${className}`}
    >
      {children}
      {richPointer && (
        <span aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <motion.span
            className="absolute left-0 top-0 -ml-[210px] -mt-[210px] block h-[420px] w-[420px] will-change-transform"
            style={{
              x: sx,
              y: sy,
              opacity: spotlightOpacity,
              background: `radial-gradient(circle, ${glow} 0%, transparent 60%)`,
            }}
          />
        </span>
      )}
    </Comp>
  );
}
