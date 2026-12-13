import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { AgencyLogo } from "@/components/ui/AgencyLogo";
import { StatusDot } from "@/components/ui/Hud";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { navLinks } from "@/data/site";

export function Navbar() {
  const scrollTo = useScrollTo();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(navLinks.map((l) => l.id));

  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 24;
    if (next !== scrolledRef.current) {
      scrolledRef.current = next;
      setScrolled(next);
    }
  });

  const go = (id: string) => {
    setOpen(false);
    scrollTo(`#${id}`);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
        scrolled || open
          ? "border-b border-white/[0.06] bg-void/90"
          : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-5 md:px-8" aria-label="Main">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setOpen(false);
            scrollTo(0);
          }}
          aria-label="opendigital.ma, back to top"
        >
          <AgencyLogo size={34} />
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(l.id);
                }}
                aria-current={active === l.id ? "true" : undefined}
                className={`group relative flex items-center gap-2 px-4 py-2 font-mono text-[11px] uppercase tracking-hud transition-colors ${
                  active === l.id ? "text-cyan-signal" : "text-ink-dim hover:text-ink"
                }`}
              >
                <span className="text-ink-faint group-hover:text-cyan-signal/70">{l.index}</span>
                {l.label}
                {active === l.id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-px h-px bg-cyan-signal shadow-[0_0_8px_#00F0FF]"
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-hud text-ink-faint lg:flex">
            <StatusDot tone="green" /> SYS.READY
          </span>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              go("contact");
            }}
            data-cursor="LAUNCH"
            className="btn btn-primary hidden sm:inline-flex"
          >
            Launch / Contact
            <span aria-hidden>↗</span>
          </a>
          <button
            type="button"
            className="relative grid h-10 w-10 place-items-center border border-white/10 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className={`absolute h-px w-4 bg-ink transition-transform ${open ? "rotate-45" : "-translate-y-1"}`} />
            <span className={`absolute h-px w-4 bg-ink transition-transform ${open ? "-rotate-45" : "translate-y-1"}`} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/[0.06] md:hidden"
          >
            <ul className="space-y-1 px-5 py-6">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(l.id);
                    }}
                    className="flex items-baseline gap-4 py-3 font-display text-2xl font-semibold text-ink"
                  >
                    <span className="font-mono text-xs text-cyan-signal">{l.index}</span>
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="pt-4">
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    go("contact");
                  }}
                  className="btn btn-primary w-full justify-center"
                >
                  Launch / Contact ↗
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/**
 * Returns the id of the last section whose top has passed a probe line ~38%
 * down the viewport (null above the first section). Runs at most once per
 * frame on scroll and only touches React state when the answer changes.
 */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    const els = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    let frame = 0;
    let current: string | null = null;
    const update = () => {
      frame = 0;
      const probe = window.innerHeight * 0.38;
      let next: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= probe) next = el.id;
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [key]);
  return active;
}
