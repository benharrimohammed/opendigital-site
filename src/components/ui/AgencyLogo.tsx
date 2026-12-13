import { useId, useState } from "react";
import { site } from "@/data/site";

interface AgencyLogoProps {
  /** Height of the mark in px. */
  size?: number;
  /** Show the "opendigital.ma" wordmark next to the mark. */
  wordmark?: boolean;
  /** Override the image sources (defaults to site.logoSources). */
  sources?: readonly string[];
  className?: string;
}

/**
 * Renders your custom logo from `public/assets/logo.svg` (or `.png`).
 * Until a file loads, or if none exists, it shows the built-in hexagon mark.
 */
export function AgencyLogo({
  size = 36,
  wordmark = true,
  sources = site.logoSources,
  className = "",
}: AgencyLogoProps) {
  const [srcIndex, setSrcIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const src = sources[srcIndex];

  return (
    <span className={`group inline-flex items-center gap-3 ${className}`}>
      <span
        className="relative inline-grid place-items-center transition-[filter] duration-300 group-hover:[filter:drop-shadow(0_0_10px_rgba(0,240,255,.65))]"
        style={{ width: size, height: size }}
      >
        {!loaded && <FallbackMark size={size} />}
        {src && (
          <img
            key={src}
            src={src}
            alt={site.name}
            width={size}
            height={size}
            onLoad={() => setLoaded(true)}
            onError={() => {
              setLoaded(false);
              setSrcIndex((i) => i + 1);
            }}
            className={`absolute inset-0 h-full w-full object-contain ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </span>
      {wordmark && (
        <span className="font-display text-[1.05rem] font-semibold tracking-wide text-ink">
          opendigital<span className="text-cyan-signal">.ma</span>
        </span>
      )}
    </span>
  );
}

/** Vector fallback: hexagon + three bars, after the opendigital.ma mark. */
export function FallbackMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="opendigital.ma"
    >
      <defs>
        <linearGradient id={`od-g-${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2FD6A0" />
          <stop offset="0.55" stopColor="#1E8FEA" />
          <stop offset="1" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      <path
        d="M32 5 55.4 18.5v27L32 59 8.6 45.5v-27Z"
        fill="none"
        stroke={`url(#od-g-${id})`}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <g stroke={`url(#od-g-${id})`} strokeWidth="6" strokeLinecap="round">
        <path d="M21 31 31 22" />
        <path d="M25 38 37 27" />
        <path d="M31 42 41 33" />
      </g>
    </svg>
  );
}
