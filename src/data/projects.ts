import type { HiggsfieldSlot } from "./higgsfieldAssets";

/** TEST DATA: realistic but fictional case studies for the initial build. */

export interface Project {
  id: string;
  index: string;
  client: string;
  title: string;
  category: string;
  year: number;
  location: string;
  media: HiggsfieldSlot;
  outcome: { value: string; label: string };
  summary: string;
  challenge: string;
  approach: string[];
  stack: string[];
  results: { value: string; label: string }[];
  duration: string;
  team: string;
}

export const projects: Project[] = [
  {
    id: "atlas-pay",
    index: "P-01",
    client: "AtlasPay",
    title: "A fintech platform built for the next 2M wallets",
    category: "Fintech · Web Platform",
    year: 2026,
    location: "Casablanca",
    media: "workAtlas",
    outcome: { value: "+64%", label: "Onboarding completion" },
    summary:
      "End-to-end redesign of a mobile-money platform: marketing site, merchant dashboard and KYC onboarding in Arabic, French and English.",
    challenge:
      "Onboarding took 11 steps and leaked 58% of users before identity verification. Merchants ran their stores from spreadsheets.",
    approach: [
      "Mapped the KYC flow with compliance and cut it to 4 adaptive steps",
      "Built a tri-lingual RTL/LTR design system with 120+ components",
      "Shipped a real-time merchant dashboard with settlement forecasting",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind", "Node", "PostgreSQL"],
    results: [
      { value: "+64%", label: "Onboarding completion" },
      { value: "-41%", label: "Support tickets" },
      { value: "0.9s", label: "Dashboard LCP" },
    ],
    duration: "16 weeks",
    team: "6 people",
  },
  {
    id: "souk-ai",
    index: "P-02",
    client: "Souk.ai",
    title: "AI-assisted commerce for Moroccan artisans",
    category: "AI · Commerce Experience",
    year: 2026,
    location: "Marrakech",
    media: "workSouk",
    outcome: { value: "3.1x", label: "Conversion rate" },
    summary:
      "A marketplace where shoppers describe what they want in plain language and an AI concierge curates handmade pieces from 900+ artisans.",
    challenge:
      "Beautiful products, poor discovery: 70% of sessions ended on the search page with zero results.",
    approach: [
      "Designed a conversational search layer with visual product answers",
      "Built a photo pipeline that standardises artisan uploads automatically",
      "Launched with a social campaign across Instagram and TikTok",
    ],
    stack: ["React", "Vector search", "Shopify Hydrogen", "Cloudflare"],
    results: [
      { value: "3.1x", label: "Conversion rate" },
      { value: "-72%", label: "Zero-result searches" },
      { value: "41k", label: "Launch-week sessions" },
    ],
    duration: "12 weeks",
    team: "5 people",
  },
  {
    id: "nova-launch",
    index: "P-03",
    client: "Nova Telecom",
    title: "A 3D brand launch for a new telecom challenger",
    category: "Brand · 3D Launch",
    year: 2025,
    location: "Rabat",
    media: "workNova",
    outcome: { value: "2.4M", label: "Launch impressions" },
    summary:
      "Identity, motion system and an interactive WebGL reveal site for a challenger telecom brand, rolled out across 30 touchpoints.",
    challenge:
      "A crowded market with three incumbents and a six-week window before the national launch event.",
    approach: [
      "Built a hexagonal identity system that scales from SIM card to billboard",
      "Produced a real-time 3D emblem reveal used on web, stage and social",
      "Delivered 140+ templated assets for the in-house team",
    ],
    stack: ["Three.js", "GSAP", "Blender", "Figma"],
    results: [
      { value: "2.4M", label: "Launch impressions" },
      { value: "+38%", label: "Aided brand recall" },
      { value: "6 wks", label: "Brief to launch" },
    ],
    duration: "6 weeks",
    team: "8 people",
  },
  {
    id: "tanja-move",
    index: "P-04",
    client: "TanjaMove",
    title: "A smart mobility portal for a city on the move",
    category: "Smart City · Mobility Portal",
    year: 2025,
    location: "Tangier",
    media: "workMobility",
    outcome: { value: "-27%", label: "Avg. trip planning time" },
    summary:
      "A unified journey planner and operator console connecting tram, bus and e-scooter networks with live data.",
    challenge:
      "Three operators, three apps, no shared data. Riders planned trips with screenshots of PDFs.",
    approach: [
      "Unified GTFS + live feeds into a single real-time map",
      "Designed an operator console for incident broadcasting",
      "Ran accessibility testing with riders across four districts",
    ],
    stack: ["React", "Mapbox GL", "Go", "Redis"],
    results: [
      { value: "-27%", label: "Trip planning time" },
      { value: "180k", label: "Monthly riders" },
      { value: "AA", label: "WCAG 2.2 level" },
    ],
    duration: "20 weeks",
    team: "7 people",
  },
];
