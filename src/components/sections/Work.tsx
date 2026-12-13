import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { HiggsfieldMedia } from "@/components/ui/HiggsfieldMedia";
import { TiltCard } from "@/components/ui/TiltCard";
import { HudCorners, Reveal, SectionLabel } from "@/components/ui/Hud";
import { ProjectDrawer } from "./ProjectDrawer";
import { useCapabilities } from "@/hooks/useCapabilities";
import { projects, type Project } from "@/data/projects";

export function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion, isDesktop, isTablet } = useCapabilities();
  const [openId, setOpenId] = useState<string | null>(null);
  const [lastTrigger, setLastTrigger] = useState<HTMLElement | null>(null);
  const openProject = projects.find((p) => p.id === openId) ?? null;

  // Column parallax: the right column travels faster than the left.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const parallaxOn = isDesktop && !reducedMotion;
  const leftY = useTransform(scrollYProgress, [0, 1], parallaxOn ? [40, -40] : [0, 0]);
  const rightY = useTransform(scrollYProgress, [0, 1], parallaxOn ? [180, -180] : [0, 0]);
  const headingX = useTransform(scrollYProgress, [0, 0.5], parallaxOn ? [-60, 0] : [0, 0]);

  const left = projects.filter((_, i) => i % 2 === 0);
  const right = projects.filter((_, i) => i % 2 === 1);

  const open = (id: string, el: HTMLElement) => {
    setLastTrigger(el);
    setOpenId(id);
  };

  return (
    <section id="work" ref={sectionRef} className="relative scroll-mt-[72px] py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionLabel index="02" label="Work" status={`${projects.length} missions declassified`} />

        <div className="mt-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <motion.h2
            style={{ x: headingX }}
            className="font-display text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[0.95] tracking-tight"
          >
            Selected
            <br />
            <span className="text-gradient">missions.</span>
          </motion.h2>
          <Reveal className="max-w-sm">
            <p className="text-ink-dim">
              Platforms, launches and campaigns we have shipped for teams across Morocco and beyond. Open a
              dossier for the brief, the build and the numbers.
            </p>
          </Reveal>
        </div>

        {isTablet ? (
          // Two staggered columns that scroll at different speeds.
          <div className="mt-20 grid grid-cols-2 gap-8">
            <motion.div className="flex flex-col gap-8" style={{ y: leftY }}>
              {left.map((p) => (
                <ProjectCard key={p.id} project={p} onOpen={open} />
              ))}
            </motion.div>
            <motion.div className="mt-32 flex flex-col gap-8" style={{ y: rightY }}>
              {right.map((p) => (
                <ProjectCard key={p.id} project={p} onOpen={open} />
              ))}
            </motion.div>
          </div>
        ) : (
          // Mobile: single column, natural order.
          <div className="mt-14 flex flex-col gap-6">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} onOpen={open} />
            ))}
          </div>
        )}
      </div>

      <ProjectDrawer
        project={openProject}
        onClose={() => {
          setOpenId(null);
          lastTrigger?.focus();
        }}
      />
    </section>
  );
}

function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: (id: string, el: HTMLElement) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useCapabilities();
  // Entry choreography: card swings up from a tilted plane as it enters.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 55%"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reducedMotion ? [1, 1] : [0.92, 1]);
  const opacity = useTransform(scrollYProgress, [0, 1], reducedMotion ? [1, 1] : [0.2, 1]);
  // Inner media drifts against the card for depth.
  const { scrollYProgress: through } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const mediaY = useTransform(through, [0, 1], reducedMotion ? ["0%", "0%"] : ["-6%", "6%"]);

  return (
    <motion.div
      ref={ref}
      style={{ rotateX, scale, opacity, transformPerspective: 1200, transformOrigin: "50% 100%" }}
    >
      <TiltCard as="article" max={5} className="panel glow-edge group">
        <HudCorners className="border-white/20 transition-colors group-hover:border-cyan-signal/80" />
        <div className="relative aspect-[16/10] overflow-hidden">
          <motion.div className="absolute -inset-y-[8%] inset-x-0" style={{ y: mediaY }}>
            <HiggsfieldMedia
              slot={project.media}
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </motion.div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-panel via-transparent to-void/40" />
          <div className="absolute left-4 top-4 flex items-center gap-2">
            <span className="bg-void/80 px-2 py-1 font-mono text-[10px] tracking-hud text-cyan-signal ring-1 ring-inset ring-cyan-signal/30">
              {project.index}
            </span>
            <span className="bg-void/80 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink ring-1 ring-inset ring-white/15">
              {project.category}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:p-7">
          <div className="max-w-sm">
            <p className="hud-label !text-[10px]">
              {project.client} · {project.location} · {project.year}
            </p>
            <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-ink md:text-2xl">
              {project.title}
            </h3>
          </div>
          <div className="shrink-0 md:text-right">
            <div className="font-display text-4xl font-bold text-cyan-signal">{project.outcome.value}</div>
            <div className="hud-label mt-1 !text-[10px]">{project.outcome.label}</div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.06] px-6 py-4 md:px-7">
          <span className="font-mono text-[11px] uppercase tracking-hud text-ink-dim transition-colors group-hover:text-cyan-signal">
            Open dossier
          </span>
          <span aria-hidden className="font-mono text-cyan-signal transition-transform group-hover:translate-x-1">
            →
          </span>
        </div>

        {/* Full-card hit area */}
        <button
          type="button"
          data-cursor="OPEN"
          onClick={(e) => onOpen(project.id, e.currentTarget)}
          className="absolute inset-0 z-20"
          aria-label={`Open dossier: ${project.client}, ${project.title}`}
          aria-haspopup="dialog"
        />
      </TiltCard>
    </motion.div>
  );
}
