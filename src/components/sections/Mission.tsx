import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { HiggsfieldMedia } from "@/components/ui/HiggsfieldMedia";
import { TiltCard } from "@/components/ui/TiltCard";
import { HudCorners, Reveal, SectionLabel } from "@/components/ui/Hud";
import { useCapabilities } from "@/hooks/useCapabilities";
import { mission, type Pillar } from "@/data/site";

const accentMap: Record<Pillar["accent"], { text: string; bar: string; glow: string }> = {
  cyan: { text: "text-cyan-signal", bar: "bg-cyan-signal", glow: "rgba(0,240,255,0.16)" },
  violet: { text: "text-violet-pulse", bar: "bg-violet-pulse", glow: "rgba(139,92,255,0.18)" },
  amber: { text: "text-amber-warn", bar: "bg-amber-warn", glow: "rgba(255,181,71,0.14)" },
};

export function Mission() {
  const gridRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ["start 85%", "end 60%"] });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="mission" className="relative scroll-mt-[72px] py-28 md:py-40">
      <div aria-hidden className="hex-field absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionLabel index="01" label="Mission" status="Modules 3/3 online" />

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-ink-dim">
                Why we exist
              </h2>
            </Reveal>
            <ScrollWords
              text={mission.statement}
              className="mt-6 font-display text-[clamp(1.75rem,3.6vw,3.1rem)] font-semibold leading-[1.12] tracking-tight"
            />
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-2xl text-base leading-relaxed text-ink-dim md:text-lg">{mission.sub}</p>
            </Reveal>
          </div>

          <Reveal className="lg:col-span-5" delay={0.15}>
            <TiltCard className="panel p-2" max={5}>
              <HudCorners />
              <HiggsfieldMedia slot="missionSignal" className="aspect-[4/5] w-full" />
              <div className="flex items-center justify-between px-2 pb-1 pt-3 font-mono text-[10px] uppercase tracking-hud text-ink-faint">
                <span>FIG.01 — Signal sculpture</span>
                <span className="text-cyan-signal">LIVE</span>
              </div>
            </TiltCard>
          </Reveal>
        </div>

        {/* Pillars */}
        <div ref={gridRef} className="relative mt-24">
          <div aria-hidden className="absolute -top-6 left-0 right-0 hidden h-px bg-white/10 md:block">
            <motion.div
              className="h-full origin-left bg-gradient-to-r from-cyan-signal via-violet-pulse to-amber-warn"
              style={{ scaleX: lineScale }}
            />
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {mission.pillars.map((pillar, i) => (
              <Reveal key={pillar.code} delay={i * 0.12} y={48}>
                <PillarCard pillar={pillar} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PillarCard({ pillar }: { pillar: Pillar }) {
  const a = accentMap[pillar.accent];
  return (
    <TiltCard as="article" glow={a.glow} className="panel glow-edge group flex h-full flex-col p-6 md:p-7">
      <HudCorners className="border-white/25 group-hover:border-cyan-signal/70" />
      <div className="flex items-center justify-between">
        <span className={`font-mono text-[11px] tracking-hud ${a.text}`}>{pillar.code}</span>
        <span className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((n) => (
            <span key={n} className={`h-1 w-3 ${n === 0 ? a.bar : "bg-white/10"}`} />
          ))}
        </span>
      </div>
      <h3 className="mt-8 font-display text-2xl font-semibold text-ink [transform:translateZ(30px)]">
        {pillar.title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-ink-dim">{pillar.summary}</p>
      <ul className="mt-6 space-y-2 border-t border-white/[0.06] pt-5 font-mono text-[12px] text-ink-dim">
        {pillar.capabilities.map((c) => (
          <li key={c} className="flex items-center gap-2">
            <span className={a.text} aria-hidden>
              ▸
            </span>
            {c}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-8">
        <div className={`font-display text-4xl font-bold ${a.text}`}>{pillar.metric.value}</div>
        <div className="hud-label mt-1 !text-[10px]">{pillar.metric.label}</div>
      </div>
    </TiltCard>
  );
}

/** Paragraph whose words light up one by one as it scrolls through the viewport. */
function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { reducedMotion } = useCapabilities();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");

  if (reducedMotion) return <p className={className}>{text}</p>;

  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const highlight = /high-impact|brand|interactive|faster/i.test(children);
  return (
    <span aria-hidden className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity }} className={highlight ? "text-cyan-signal" : "text-ink"}>
        {children}
      </motion.span>
    </span>
  );
}
