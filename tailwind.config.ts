import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#05070C",
        slate: {
          panel: "#0B101B",
          edge: "#141C2C",
        },
        cyan: {
          signal: "#00F0FF",
        },
        brand: {
          blue: "#1E8FEA",
          green: "#2FD6A0",
        },
        violet: {
          pulse: "#8B5CFF",
        },
        amber: {
          warn: "#FFB547",
        },
        ink: {
          DEFAULT: "#E6EDF7",
          dim: "#8A97AD",
          faint: "#4A5670",
        },
      },
      fontFamily: {
        display: ['"Chakra Petch"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Manrope Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      letterSpacing: {
        hud: "0.22em",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(0,240,255,.25), 0 0 24px -4px rgba(0,240,255,.35)",
        "glow-lg": "0 0 0 1px rgba(0,240,255,.35), 0 0 60px -10px rgba(0,240,255,.45)",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(.6)", opacity: ".9" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0)" },
          "50%": { transform: "translate3d(0,-10px,0)" },
        },
      },
      animation: {
        scan: "scan 6s linear infinite",
        blink: "blink 1.1s steps(1) infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(.2,.6,.3,1) infinite",
        drift: "drift 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
