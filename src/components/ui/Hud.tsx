import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";

/** Corner brackets drawn around a panel. Parent must be `relative`. */
export function HudCorners({ className = "border-cyan-signal/60", size = 10 }: { className?: string; size?: number }) {
  const s = { width: size, height: size };
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-[5]">
      <span className={`absolute left-0 top-0 border-l border-t ${className}`} style={s} />
      <span className={`absolute right-0 top-0 border-r border-t ${className}`} style={s} />
      <span className={`absolute bottom-0 left-0 border-b border-l ${className}`} style={s} />
      <span className={`absolute bottom-0 right-0 border-b border-r ${className}`} style={s} />
    </span>
  );
}

/** "01 // MISSION" style section label with a hairline. */
export function SectionLabel({ index, label, status }: { index: string; label: string; status?: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="hud-label text-cyan-signal">
        {index} <span className="text-ink-faint">//</span> {label}
      </span>
      <span className="h-px flex-1 bg-gradient-to-r from-cyan-signal/40 via-white/10 to-transparent" />
      {status && <span className="hud-label hidden sm:inline">{status}</span>}
    </div>
  );
}

export function StatusDot({ tone = "green", className = "" }: { tone?: "green" | "cyan" | "amber"; className?: string }) {
  const color = tone === "green" ? "bg-brand-green" : tone === "amber" ? "bg-amber-warn" : "bg-cyan-signal";
  return (
    <span className={`relative inline-flex h-2 w-2 ${className}`} aria-hidden>
      <span className={`absolute inset-0 rounded-full ${color} animate-pulse-ring`} />
      <span className={`relative h-2 w-2 rounded-full ${color}`} />
    </span>
  );
}

interface RevealProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
  y?: number;
}

/** Fades + rises into view once (opacity/transform only). Reduced motion: opacity only. */
export function Reveal({ children, delay = 0, y = 28, ...rest }: RevealProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
