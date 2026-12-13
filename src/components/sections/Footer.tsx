import { AgencyLogo } from "@/components/ui/AgencyLogo";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { contactInfo, navLinks, site } from "@/data/site";

export function Footer() {
  const scrollTo = useScrollTo();
  return (
    <footer className="relative border-t border-white/[0.06] bg-void">
      <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <AgencyLogo size={44} />
            <p className="mt-5 max-w-xs font-display text-xl text-ink-dim">{site.tagline}.</p>
          </div>
          <nav className="md:col-span-3" aria-label="Footer">
            <div className="hud-label mb-4 !text-[10px]">Navigate</div>
            <ul className="space-y-2">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(`#${l.id}`);
                    }}
                    className="font-mono text-sm text-ink-dim hover:text-cyan-signal"
                  >
                    <span className="text-ink-faint">{l.index}</span> {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-4">
            <div className="hud-label mb-4 !text-[10px]">Transmit</div>
            <a href={`mailto:${contactInfo.email}`} className="font-display text-2xl text-ink hover:text-cyan-signal">
              {contactInfo.email}
            </a>
            <ul className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-ink-dim">
              {contactInfo.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer noopener" className="hover:text-cyan-signal">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-6 font-mono text-[10px] uppercase tracking-hud text-ink-faint sm:flex-row">
          <span>© {new Date().getFullYear()} opendigital.ma · Casablanca, Morocco</span>
          <button type="button" onClick={() => scrollTo(0)} className="text-left hover:text-cyan-signal">
            ↑ Return to command deck
          </button>
        </div>
      </div>
      {/* Oversized wordmark */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <div className="translate-y-[18%] whitespace-nowrap text-center font-display text-[19vw] font-bold leading-none text-white/[0.025]">
          opendigital
        </div>
      </div>
    </footer>
  );
}
