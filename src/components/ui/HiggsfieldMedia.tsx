import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useInView, useMotionValueEvent, useScroll } from "motion/react";
import { higgsfieldAssets, type HiggsfieldSlot } from "@/data/higgsfieldAssets";
import { useCapabilities } from "@/hooks/useCapabilities";

interface HiggsfieldMediaProps {
  slot: HiggsfieldSlot;
  className?: string;
  /**
   * Element whose scroll progress drives a "scrub" clip. Defaults to the media
   * container itself (progress 0 when it enters the viewport, 1 when it leaves).
   */
  scrubTarget?: RefObject<HTMLElement>;
  scrubOffset?: ScrollOffset;
  /** What to show while no poster/video exists. Defaults to the HUD placeholder. */
  placeholder?: ReactNode;
  /** Show the dev-only "awaiting render" tag. Defaults to true in dev. */
  showSlotTag?: boolean;
  /** Extra classes for the <video>/<img> (e.g. object-position). */
  mediaClassName?: string;
}

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/**
 * Drop-in slot for Higgsfield renders. Layers, bottom to top:
 *   1. placeholder (always mounted, cheap)
 *   2. poster image (fades in once it loads; hidden if the file is missing)
 *   3. video        (fades in once it has data; hidden if every source fails)
 */
export function HiggsfieldMedia({
  slot,
  className = "",
  scrubTarget,
  scrubOffset = ["start end", "end start"],
  placeholder,
  showSlotTag = import.meta.env.DEV,
  mediaClassName = "",
}: HiggsfieldMediaProps) {
  const asset = higgsfieldAssets[slot];
  const { reducedMotion, lowPower } = useCapabilities();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inView = useInView(containerRef, { margin: "200px 0px" });

  const sources = useMemo(
    () => [asset.videoSrc.webm, asset.videoSrc.mp4].filter(Boolean) as string[],
    [asset],
  );
  const [srcIndex, setSrcIndex] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [posterState, setPosterState] = useState<"loading" | "ok" | "missing">("loading");

  // Video is skipped for reduced motion and data-saver users: poster only.
  const allowVideo = !reducedMotion && !lowPower;
  const videoSrc = allowVideo ? sources[srcIndex] : undefined;
  const videoFailed = allowVideo && srcIndex >= sources.length;

  // Only start fetching video once the slot is near the viewport.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (inView) setArmed(true);
  }, [inView]);

  // Loop mode: play only while on screen.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || asset.playback !== "loop" || !videoReady) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, videoReady, asset.playback]);

  // Scrub mode: map scroll progress to currentTime.
  const { scrollYProgress } = useScroll({
    target: (scrubTarget ?? containerRef) as RefObject<HTMLElement>,
    offset: scrubOffset,
  });
  const pending = useRef<number | null>(null);
  const seek = (p: number) => {
    const v = videoRef.current;
    if (asset.playback !== "scrub" || !v || !v.duration) return;
    if (pending.current !== null) cancelAnimationFrame(pending.current);
    pending.current = requestAnimationFrame(() => {
      pending.current = null;
      // Stop just short of the end so the last frame stays visible.
      v.currentTime = Math.min(Math.max(p, 0), 1) * (v.duration - 0.05);
    });
  };
  useMotionValueEvent(scrollYProgress, "change", (p) => videoReady && seek(p));
  // Sync to the current scroll position as soon as the clip is ready.
  useEffect(() => {
    if (videoReady) seek(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoReady]);

  const hasMedia = videoReady || posterState === "ok";

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-void ${className}`}
      data-higgsfield-slot={asset.id}
    >
      {/* 1. Placeholder */}
      {!hasMedia && (placeholder ?? <SlotPlaceholder slot={slot} />)}

      {/* 2. Poster */}
      {posterState !== "missing" && (
        <img
          src={asset.posterSrc}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          onLoad={() => setPosterState("ok")}
          onError={() => setPosterState("missing")}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            posterState === "ok" && !videoReady ? "opacity-100" : "opacity-0"
          } ${mediaClassName}`}
        />
      )}

      {/* 3. Video */}
      {armed && videoSrc && !videoFailed && (
        <video
          ref={videoRef}
          key={videoSrc}
          src={videoSrc}
          muted
          playsInline
          loop={asset.playback === "loop"}
          preload={asset.playback === "scrub" ? "auto" : "metadata"}
          aria-hidden
          onLoadedData={() => setVideoReady(true)}
          onError={() => {
            setVideoReady(false);
            setSrcIndex((i) => i + 1);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          } ${mediaClassName}`}
        />
      )}

      {showSlotTag && !videoReady && (
        <span className="pointer-events-none absolute bottom-2 right-2 z-20 border border-amber-warn/40 bg-void/80 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-amber-warn">
          {posterState === "ok" ? "poster" : "slot"} · {asset.id} · {asset.playback}
        </span>
      )}
    </div>
  );
}

const TINTS = ["0,240,255", "139,92,255", "255,181,71", "47,214,160"];
const tintFor = (id: string) => TINTS[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TINTS.length];

/**
 * Default placeholder: HUD panel that names the slot it is waiting on.
 * Glows are gradients (not blur filters), and animations run only while visible.
 */
export function SlotPlaceholder({ slot, compact = false }: { slot: HiggsfieldSlot; compact?: boolean }) {
  const asset = higgsfieldAssets[slot];
  const tint = tintFor(asset.id);
  const ref = useRef<HTMLDivElement>(null);
  const active = useInView(ref);
  const spin = active ? "motion-safe:animate-[spin_40s_linear_infinite]" : "";
  const scan = active ? "motion-safe:animate-scan" : "hidden";
  return (
    <div
      ref={ref}
      className="absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(60% 55% at 25% 70%, rgba(${tint},0.12) 0%, transparent 70%),
          radial-gradient(50% 45% at 85% 10%, rgba(139,92,255,0.10) 0%, transparent 70%),
          radial-gradient(120% 90% at 70% 20%, #0b1a30 0%, #070b14 55%, #05070C 100%)`,
      }}
    >
      <div className="hex-field absolute inset-0 opacity-70" />
      {/* Concentric rings */}
      <div className="absolute left-1/2 top-1/2 aspect-square w-[55%] -translate-x-1/2 -translate-y-1/2">
        <div className="absolute inset-0 rounded-full border" style={{ borderColor: `rgba(${tint},0.2)` }} />
        <div
          className={`absolute inset-[14%] rounded-full border border-dashed ${spin}`}
          style={{ borderColor: `rgba(${tint},0.28)` }}
        />
        <div className="absolute inset-[30%] rounded-full border" style={{ borderColor: `rgba(${tint},0.3)` }} />
        <div
          className="absolute inset-[38%] rounded-full"
          style={{ background: `radial-gradient(circle, rgba(${tint},0.5) 0%, transparent 70%)` }}
        />
      </div>
      {/* Scanline */}
      <div
        className={`absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-cyan-signal/[0.06] to-transparent ${scan}`}
      />
      {!compact && (
        <div className="absolute right-3 top-3 hidden max-w-[60%] text-right font-mono text-[10px] leading-relaxed text-ink-dim sm:block">
          <div className="uppercase tracking-hud" style={{ color: `rgba(${tint},0.85)` }}>
            ● awaiting render
          </div>
          <div className="mt-1 text-ink-faint">{asset.label}</div>
        </div>
      )}
    </div>
  );
}
