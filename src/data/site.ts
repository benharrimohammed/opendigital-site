/**
 * Site content and agency details.
 * NOTE: contact details below are TEST DATA for the initial build.
 * Replace them with the real values before launch.
 */

export const site = {
  name: "opendigital.ma",
  tagline: "We make ideas powered by people",
  /** Tried in order by <AgencyLogo />. The first file that loads wins. */
  logoSources: [`${import.meta.env.BASE_URL}assets/logo.svg`, `${import.meta.env.BASE_URL}assets/logo.png`],
} as const;

export const navLinks = [
  { id: "mission", label: "Mission", index: "01" },
  { id: "work", label: "Work", index: "02" },
  { id: "contact", label: "Contact", index: "03" },
] as const;

export const heroTelemetry = [
  { k: "LAT", v: "33.5731° N" },
  { k: "LON", v: "7.5898° W" },
  { k: "NODE", v: "CASA-01" },
  { k: "UPTIME", v: "99.98%" },
] as const;

export const heroStats = [
  { value: 48, suffix: "+", label: "Products shipped" },
  { value: 12, suffix: "", label: "Industries" },
  { value: 3.4, suffix: "x", label: "Avg. conversion lift", decimals: 1 },
] as const;

export interface Pillar {
  code: string;
  title: string;
  summary: string;
  capabilities: string[];
  metric: { value: string; label: string };
  accent: "cyan" | "violet" | "amber";
}

export const mission = {
  statement:
    "We engineer high-impact digital products, brand systems and interactive experiences for companies that want to move faster than their market.",
  sub: "A compact team of strategists, designers and engineers based in Casablanca, shipping for clients across Morocco, Europe and the Gulf. Ideas are cheap. Execution, powered by people, is the product.",
  pillars: [
    {
      code: "MOD-A",
      title: "Digital Products",
      summary:
        "Websites, web apps and platforms built on modern stacks: fast, accessible, measurable from day one.",
      capabilities: ["Website creation", "Web & mobile apps", "E-commerce", "Headless CMS"],
      metric: { value: "<1.2s", label: "Median LCP shipped" },
      accent: "cyan",
    },
    {
      code: "MOD-B",
      title: "Brand Systems",
      summary:
        "Identity, logo and motion systems that hold up from a favicon to a 12-metre billboard.",
      capabilities: ["Logo & identity", "Design systems", "Flyers & print", "Motion language"],
      metric: { value: "140+", label: "Brand assets / launch" },
      accent: "violet",
    },
    {
      code: "MOD-C",
      title: "Interactive & Social",
      summary:
        "Campaigns, 3D and social content that people stop scrolling for, run as an always-on operation.",
      capabilities: ["Social media management", "3D & WebGL", "Campaign sites", "Content ops"],
      metric: { value: "+212%", label: "Avg. engagement growth" },
      accent: "amber",
    },
  ] satisfies Pillar[],
};

/** TEST DATA: replace before launch. */
export const contactInfo = {
  email: "hello@opendigital.ma",
  phone: "+212 5 22 00 00 00",
  phoneHref: "+212522000000",
  location: "Casablanca, Morocco · Bd d'Anfa, Tour Atlas, 14th floor",
  timezone: "Africa/Casablanca",
  hours: "Mon–Fri · 09:00–18:30",
  responseTime: "< 24h",
  socials: [
    { label: "Instagram", handle: "@opendigital.ma", href: "https://instagram.com/opendigital.ma" },
    { label: "LinkedIn", handle: "/company/opendigital-ma", href: "https://www.linkedin.com/company/opendigital-ma" },
    { label: "Behance", handle: "/opendigitalma", href: "https://www.behance.net/opendigitalma" },
  ],
};

export const projectScopes = [
  "Website creation",
  "Web / mobile app",
  "Brand identity & logo",
  "Design (flyers, posts…)",
  "Social media management",
  "3D / interactive campaign",
  "Not sure yet",
] as const;
