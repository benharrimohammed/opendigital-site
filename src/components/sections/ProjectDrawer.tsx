import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { HiggsfieldMedia } from "@/components/ui/HiggsfieldMedia";
import { HudCorners } from "@/components/ui/Hud";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { useCapabilities } from "@/hooks/useCapabilities";
import type { Project } from "@/data/projects";

interface ProjectDrawerProps {
  project: Project | null;
  onClose: () => void;
}

/** Slide-in dossier panel (right drawer on desktop, bottom sheet on mobile). */
export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const lenis = useLenis();
  const scrollTo = useScrollTo();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isOpen = !!project;
  const { isDesktop } = useCapabilities();
  // Desktop: slide in from the right. Mobile: bottom sheet.
  const offscreen = isDesktop ? { x: "100%", y: 0 } : { x: 0, y: "100%" };

  // Lock page scroll, focus the close button, handle Esc + focus trap.
  useEffect(() => {
    if (!isOpen) return;
    lenis?.stop();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [isOpen, lenis, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="drawer"
          className="fixed inset-0 z-[70]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1 }}
        >
          <motion.button
            type="button"
            aria-label="Close dossier"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 bg-void/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dossier-title"
            data-lenis-prevent
            className="absolute inset-x-0 bottom-0 max-h-[92svh] overflow-y-auto border-t border-cyan-signal/30 bg-slate-panel lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[min(680px,100%)] lg:border-l lg:border-t-0"
            initial={offscreen}
            animate={{ x: 0, y: 0 }}
            exit={offscreen}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-slate-panel px-6 py-4">
              <span className="font-mono text-[11px] uppercase tracking-hud text-cyan-signal">
                Dossier {project.index} <span className="text-ink-faint">// classified: test data</span>
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="btn btn-ghost !px-3 !py-2"
                data-cursor="CLOSE"
              >
                Close ✕
              </button>
            </div>

            <div className="p-6 md:p-8">
              <div className="relative">
                <HudCorners />
                <HiggsfieldMedia slot={project.media} className="aspect-[16/10] w-full" />
              </div>

              <p className="hud-label mt-8 !text-[10px]">
                {project.category} · {project.client} · {project.location} · {project.year}
              </p>
              <h2 id="dossier-title" className="mt-3 font-display text-3xl font-semibold leading-tight text-ink">
                {project.title}
              </h2>
              <p className="mt-4 leading-relaxed text-ink-dim">{project.summary}</p>

              <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden bg-white/[0.06]">
                {project.results.map((r) => (
                  <div key={r.label} className="bg-slate-panel p-4">
                    <dd className="font-display text-2xl font-bold text-cyan-signal md:text-3xl">{r.value}</dd>
                    <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">{r.label}</dt>
                  </div>
                ))}
              </dl>

              <DossierBlock label="Challenge">
                <p className="leading-relaxed text-ink-dim">{project.challenge}</p>
              </DossierBlock>

              <DossierBlock label="Approach">
                <ol className="space-y-3">
                  {project.approach.map((step, i) => (
                    <li key={step} className="flex gap-4 text-ink-dim">
                      <span className="font-mono text-xs text-cyan-signal">{String(i + 1).padStart(2, "0")}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </DossierBlock>

              <DossierBlock label="Stack">
                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((s) => (
                    <li key={s} className="border border-white/10 px-2.5 py-1 font-mono text-[11px] text-ink">
                      {s}
                    </li>
                  ))}
                </ul>
              </DossierBlock>

              <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-white/[0.06] pt-6 font-mono text-xs">
                <div>
                  <dt className="text-ink-faint">DURATION</dt>
                  <dd className="mt-1 text-ink">{project.duration}</dd>
                </div>
                <div>
                  <dt className="text-ink-faint">TEAM</dt>
                  <dd className="mt-1 text-ink">{project.team}</dd>
                </div>
              </dl>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  // Wait for Lenis to restart before scrolling.
                  window.setTimeout(() => scrollTo("#contact"), 80);
                }}
                className="btn btn-primary mt-10 w-full justify-center"
              >
                Start a similar mission →
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DossierBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h3 className="hud-label mb-3 !text-[10px] text-cyan-signal">▸ {label}</h3>
      {children}
    </section>
  );
}
