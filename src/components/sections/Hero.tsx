import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { HiggsfieldMedia, SlotPlaceholder } from "@/components/ui/HiggsfieldMedia";
import { FallbackMark } from "@/components/ui/AgencyLogo";
import { HudCorners, StatusDot } from "@/components/ui/Hud";
import { usePointer } from "@/components/providers/PointerProvider";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { useCapabilities } from "@/hooks/useCapabilities";
import { heroStats, heroTelemetry } from "@/data/site";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useCapabilities();
  const scrollTo = useScrollTo();
  const { x, y } = usePointer();

  // 0 -> 1 while the sticky stage is pinned.
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Scroll-depth choreography
  const contentY = useTransform(p, [0, 0.6], [0, -140]);
  const contentOpacity = useTransform(p, [0, 0.45], [1, 0]);
  const mediaScale = useTransform(p, [0, 1], [1.05, 1.35]);
  const mediaOpacity = useTransform(p, [0.5, 1], [1, 0.25]);
  const emblemScale = useTransform(p, [0, 1], [1, 2.6]);
  const emblemRotate = useTransform(p, [0, 1], [0, 75]);
  const emblemOpacity = useTransform(p, [0.55, 0.95], [1, 0]);
  const depthOpacity = useTransform(p, [0.2, 0.75], [0, 1]);
  // Fully transparent layers are hidden so the browser skips compositing them.
  const depthVisibility = useTransform(p, (v) => (v < 0.2 ? "hidden" : "visible"));
  const emblemVisibility = useTransform(p, (v) => (v > 0.95 ? "hidden" : "visible"));
  // Grid repeats every 48px, so moving it by (distance mod 48) looks endless.
  const floorY = useTransform(p, (v) => (v * 480) % 48);
  const hudOpacity = useTransform(p, [0, 0.3], [1, 0]);

  // Mouse parallax (each layer moves by a different depth)
  const gridX = useTransform(x, (v) => v * -10);
  const gridY = useTransform(y, (v) => v * -8);
  const mediaX = useTransform(x, (v) => v * -22);
  const mediaY = useTransform(y, (v) => v * -14);
  const emblemX = useTransform(x, (v) => v * 36);
  const emblemY = useTransform(y, (v) => v * 24);
  const emblemRotY = useTransform(x, (v) => v * 22);
  const emblemRotX = useTransform(y, (v) => v * -16);
  const hudX = useTransform(x, (v) => v * 14);
  const hudY = useTransform(y, (v) => v * 10);
  const textX = useTransform(x, (v) => v * 6);
  // Spotlight: a fixed-size gradient moved with transforms (no repaint per mouse move).
  const spotX = useTransform(x, (v) => `${(v + 1) * 50}vw`);
  const spotY = useTransform(y, (v) => `${(v + 1) * 50}vh`);

  return (
    <section
      id="top"
      ref={ref}
      className={`relative ${reducedMotion ? "h-[100svh]" : "h-[200vh]"}`}
      aria-label="opendigital.ma: introduction"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* L0: HUD grid + mouse spotlight */}
        <motion.div
          className="absolute -inset-8 hud-grid will-change-transform"
          style={{ x: gridX, y: gridY }}
          aria-hidden
        />
        <motion.div
          aria-hidden
          className="absolute left-0 top-0 -ml-[600px] -mt-[600px] h-[1200px] w-[1200px] bg-[radial-gradient(circle,rgba(0,240,255,0.10)_0%,transparent_50%)] will-change-transform"
          style={{ x: spotX, y: spotY }}
        />

        {/* L1: Higgsfield hero loop */}
        <motion.div className="absolute -inset-10 will-change-transform" style={{ x: mediaX, y: mediaY }}>
          <motion.div
            className="h-full w-full will-change-transform"
            style={{ scale: mediaScale, opacity: mediaOpacity }}
          >
            <HiggsfieldMedia
              slot="heroCore"
              className="h-full w-full"
              placeholder={<SlotPlaceholder slot="heroCore" compact />}
              showSlotTag={false}
            />
          </motion.div>
        </motion.div>

        {/* L2: perspective floor */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[45%] [mask-image:linear-gradient(to_top,black_20%,transparent)] [perspective:600px]"
        >
          <div className="absolute -inset-x-1/2 bottom-0 h-[200%] origin-bottom overflow-hidden opacity-60 [transform:rotateX(72deg)]">
            <motion.div
              className="absolute inset-x-0 -top-12 bottom-0 hud-grid will-change-transform"
              style={{ y: floorY }}
            />
          </div>
        </div>

        {/* L3: scroll-scrubbed descent clip */}
        <motion.div
          className="absolute inset-0"
          style={{ opacity: depthOpacity, visibility: depthVisibility }}
          aria-hidden
        >
          <HiggsfieldMedia
            slot="heroDepth"
            className="h-full w-full !bg-transparent"
            scrubTarget={ref}
            scrubOffset={["start start", "end end"]}
            placeholder={<HexTunnel progress={p} />}
            showSlotTag={false}
          />
        </motion.div>

        {/* Readability vignette */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(5,7,12,0.85)_0%,rgba(5,7,12,0.35)_55%,rgba(5,7,12,0.7)_100%)]"
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" />

        {/* L4: 3D emblem (desktop) */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-[5%] top-1/2 hidden -translate-y-1/2 lg:block"
        >
          <motion.div style={{ x: emblemX, y: emblemY }}>
            <motion.div
              className="will-change-transform"
              style={{ scale: emblemScale, rotate: emblemRotate, opacity: emblemOpacity, visibility: emblemVisibility }}
            >
              <motion.div
                className="relative h-[380px] w-[380px] [transform-style:preserve-3d] xl:h-[460px] xl:w-[460px]"
                style={{ rotateY: emblemRotY, rotateX: emblemRotX, transformPerspective: 900 }}
              >
                <HeroEmblem />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* L5: Content */}
        <motion.div
          className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-center px-5 pt-[72px] md:px-8"
          style={{ y: contentY, opacity: contentOpacity }}
        >
          <motion.div style={{ x: textX }} className="max-w-4xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.1 }}
              className="hud-label mb-6 flex items-center gap-3"
            >
              <StatusDot tone="cyan" />
              <span className="text-cyan-signal">00</span>
              <span className="text-ink-faint">//</span>
              COMMAND DECK · DIGITAL AGENCY · CASABLANCA
            </motion.p>

            <h1 className="font-display text-[clamp(2.5rem,6.6vw,5.6rem)] font-bold leading-[0.95] tracking-tight">
              <SplitLine text="We make ideas" delay={0.2} />
              <SplitLine text="powered by people." delay={0.45} className="text-gradient" />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.8 }}
              className="mt-7 max-w-xl text-base leading-relaxed text-ink-dim md:text-lg"
            >
              opendigital.ma engineers websites, brand systems and social campaigns that launch fast,
              look sharp on every screen and move the numbers that matter.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.95 }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <a
                href="#work"
                data-cursor="EXPLORE"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#work");
                }}
                className="btn btn-primary"
              >
                Explore our work <span aria-hidden>→</span>
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#contact");
                }}
                className="btn btn-ghost"
              >
                Start a mission
              </a>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.2 }}
              className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6 [@media(max-height:640px)]:hidden"
            >
              {heroStats.map((s) => (
                <div key={s.label}>
                  <dt className="hud-label !text-[10px]">{s.label}</dt>
                  <dd className="mt-2 font-display text-3xl font-semibold text-ink">
                    <CountUp to={s.value} decimals={"decimals" in s ? s.decimals : 0} />
                    <span className="text-cyan-signal">{s.suffix}</span>
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
        </motion.div>

        {/* L6: HUD telemetry */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-10 hidden md:block"
          style={{ opacity: hudOpacity }}
          aria-hidden
        >
          <motion.div
            className="panel absolute bottom-10 right-8 w-60 p-4"
            style={{ x: hudX, y: hudY }}
          >
            <HudCorners />
            <div className="hud-label mb-3 flex items-center justify-between !text-[10px]">
              <span className="text-cyan-signal">TELEMETRY</span>
              <LiveClock />
            </div>
            <dl className="space-y-1.5 font-mono text-[11px]">
              {heroTelemetry.map((t) => (
                <div key={t.k} className="flex justify-between">
                  <dt className="text-ink-faint">{t.k}</dt>
                  <dd className="text-ink">{t.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 h-1 w-full overflow-hidden bg-white/5">
              <motion.div
                className="h-full bg-cyan-signal"
                initial={{ width: "0%" }}
                animate={{ width: "86%" }}
                transition={{ duration: 2.4, ease, delay: 0.6 }}
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.button
          type="button"
          onClick={() => scrollTo("#mission")}
          style={{ opacity: hudOpacity }}
          className="absolute bottom-8 left-1/2 z-20 hidden md:flex [@media(max-height:760px)]:hidden -translate-x-1/2 flex-col items-center gap-3 font-mono text-[10px] uppercase tracking-hud text-ink-dim hover:text-cyan-signal"
          aria-label="Scroll to mission"
        >
          Scroll to descend
          <span className="relative h-12 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-1/2 bg-cyan-signal motion-safe:animate-scan" />
          </span>
        </motion.button>
      </div>
    </section>
  );
}

function SplitLine({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className={`block ${className}`}
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.1, ease, delay }}
      >
        {text}
      </motion.span>
    </span>
  );
}

function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const { reducedMotion } = useCapabilities();
  const [val, setVal] = useState(reducedMotion ? to : 0);

  useEffect(() => {
    if (!inView) return;
    if (reducedMotion) return setVal(to);
    const controls = animate(0, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setVal });
    return () => controls.stop();
  }, [inView, to, reducedMotion]);

  return <span ref={ref}>{val.toFixed(decimals)}</span>;
}

function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="tabular-nums text-ink-dim">
      {now.toLocaleTimeString("en-GB", { timeZone: "Africa/Casablanca", hour12: false })}
    </span>
  );
}

/** Built-in centrepiece: the brand hexagon with orbiting HUD rings. */
function HeroEmblem() {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 rounded-full border border-cyan-signal/15" />
      <div className="absolute inset-[6%] rounded-full border border-dashed border-cyan-signal/25 motion-safe:animate-[spin_60s_linear_infinite]" />
      <div className="absolute inset-[16%] rounded-full border border-white/10 motion-safe:animate-[spin_30s_linear_infinite_reverse]">
        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-signal shadow-[0_0_12px_#00F0FF]" />
      </div>
      <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(30,143,234,0.35)_0%,rgba(0,240,255,0.08)_40%,transparent_65%)]" />
      <div className="absolute inset-[24%] grid place-items-center [transform:translateZ(60px)]">
        <FallbackMark size={220} className="h-full w-full" />
      </div>
      {/* Tick marks */}
      {Array.from({ length: 36 }).map((_, i) => (
        <span key={i} className="absolute inset-0" style={{ transform: `rotate(${i * 10}deg)` }}>
          <span
            className={`absolute left-1/2 top-0 w-px ${i % 9 === 0 ? "h-4 bg-cyan-signal" : "h-2 bg-white/20"}`}
          />
        </span>
      ))}
      <span className="absolute -right-4 top-[18%] font-mono text-[10px] tracking-hud text-cyan-signal/80">
        HX-CORE
      </span>
      <span className="absolute -left-6 bottom-[20%] font-mono text-[10px] tracking-hud text-ink-faint">
        SIG 0.982
      </span>
    </div>
  );
}

/** Built-in placeholder for the scrubbed descent: hex rings that rush toward the camera. */
function HexTunnel({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden">
      {Array.from({ length: 6 }).map((_, i) => (
        <TunnelRing key={i} i={i} progress={progress} />
      ))}
      <div className="absolute h-[50vmin] w-[50vmin] rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.22)_0%,transparent_60%)]" />
    </div>
  );
}

function TunnelRing({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [0, 1], [0.3 + i * 0.3, 1.2 + i * 0.5]);
  const opacity = useTransform(progress, [0, 0.5, 1], [0.15, 0.5, 0.05 + i * 0.03]);
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className="absolute h-[60vmin] w-[60vmin] will-change-transform"
      style={{ scale, opacity, rotate: i * 8 }}
      aria-hidden
    >
      <path
        d="M50 4 89.8 27v46L50 96 10.2 73V27Z"
        fill="none"
        stroke={i % 2 ? "#8B5CFF" : "#00F0FF"}
        strokeWidth="0.4"
        vectorEffect="non-scaling-stroke"
      />
    </motion.svg>
  );
}
