/**
 * Higgsfield asset manifest
 * ---------------------------------------------------------------------------
 * Every visual/motion slot on the homepage reads from this file. To swap in a
 * Higgsfield render, drop the files into `public/assets/higgsfield/` using the
 * filenames below. No component code needs to change.
 *
 *   public/assets/higgsfield/video/<slot>.webm   (preferred, VP9/AV1)
 *   public/assets/higgsfield/video/<slot>.mp4    (H.264 fallback for Safari)
 *   public/assets/higgsfield/posters/<slot>.jpg  (first frame / still)
 *
 * If a file is missing, <HiggsfieldMedia /> falls back automatically:
 *   video missing  -> poster image
 *   poster missing -> generated HUD placeholder (shows the slot id + prompt)
 *
 * playback modes
 *   "loop"   seamless ambient loop, autoplays muted while on screen
 *   "scrub"  playback position is driven by scroll progress through the slot.
 *            Export scrub clips with an all-keyframe / short-GOP encode so
 *            seeking is smooth (see README).
 */

export type PlaybackMode = "loop" | "scrub";

export interface HiggsfieldAsset {
  /** Stable id: also the base filename for video + poster. */
  id: string;
  /** Where it is used, for humans. */
  section: "hero" | "mission" | "work" | "contact";
  label: string;
  playback: PlaybackMode;
  /** Ordered sources; the browser picks the first it can play. */
  videoSrc: { webm?: string; mp4?: string };
  posterSrc: string;
  /** Aspect ratio of the rendered clip (width / height). */
  aspect: number;
  /** Paste this into Higgsfield to generate the clip for this slot. */
  higgsfieldPrompt: string;
  /** Suggested Higgsfield settings for this slot. */
  notes?: string;
  /** Prompt the current poster image was generated from, when it differs from higgsfieldPrompt. */
  posterPrompt?: string;
}

const base = `${import.meta.env.BASE_URL}assets/higgsfield`;
const v = (id: string) => ({
  webm: `${base}/video/${id}.webm`,
  mp4: `${base}/video/${id}.mp4`,
});
const p = (id: string) => `${base}/posters/${id}.jpg`;

/**
 * Prompt used for the current Work card posters (Higgsfield, GPT Image 2.6, 16:9, 2026-12-13).
 * Two of the four renders add "wearing a draped marble robe" to pass the safety filter.
 * Originals (PNG) are kept in /higgsfield-originals.
 */
const PHILOSOPHER_POSTER_PROMPT =
  "The statue’s marble torso and head are seamlessly merged with exposed glowing fiber-optic circuits, internal bronze " +
  "and copper clockwork gears, micro-mechanical armatures, and holographic ocular HUD lenses. The philosopher holds a " +
  "floating, rotating quantum sphere of complex glowing blue data geometry that gently pulses with particle streams. " +
  "Beside him, an ornate brass Renaissance armillary sphere spins smoothly with glowing holographic rings and digital " +
  "coordinates. Atmospheric chiaroscuro lighting in the style of Rembrandt and Leonardo da Vinci, blending rich aged oil " +
  "glaze, subtle paint texture, and dramatic rim lighting on carved marble. Ethereal dust motes and floating digital " +
  "telemetry code particles drift slowly through the air. Subtle mechanical breathing, minute gear rotation, shimmering " +
  "neural data pathways tracing through marble fissures, and quiet mist.";

export const higgsfieldAssets = {
  heroCore: {
    id: "hero-core",
    section: "hero",
    label: "Hero / Kinetic digital architecture",
    playback: "loop",
    videoSrc: v("hero-core"),
    posterSrc: p("hero-core"),
    aspect: 16 / 9,
    higgsfieldPrompt:
      "Slow orbital dolly around a floating holographic city of hexagonal glass towers suspended in a black void, " +
      "thin cyan (#00F0FF) light traces running along edges like data, fine particle dust drifting, volumetric haze, " +
      "a soft blue-green gradient core pulsing at the center, cinematic, ultra clean, no text, no people, " +
      "dark background #05070C, seamless loop where the last frame matches the first.",
    notes: "16:9, 8–10s, 24fps, camera: slow orbit. Keep the centre darker so the headline stays readable.",
  },
  heroDepth: {
    id: "hero-depth",
    section: "hero",
    label: "Hero / Scroll-scrubbed descent",
    playback: "scrub",
    videoSrc: v("hero-depth"),
    posterSrc: p("hero-depth"),
    aspect: 16 / 9,
    higgsfieldPrompt:
      "Continuous forward camera push down through layers of translucent hexagonal grid planes in a dark void, " +
      "each layer lit by cyan and violet scanlines, particles streaming past the lens, ending inside a glowing " +
      "blue data core, smooth constant speed, no cuts, no text.",
    notes: "16:9, 6s, constant-speed push-in (no ease) so scroll scrubbing feels linear.",
  },
  missionSignal: {
    id: "mission-signal",
    section: "mission",
    label: "Mission / Point-cloud signal sculpture",
    playback: "loop",
    videoSrc: v("mission-signal"),
    posterSrc: p("mission-signal"),
    aspect: 4 / 5,
    higgsfieldPrompt:
      "A glowing point-cloud sculpture made of thousands of tiny blue-white dots, morphing slowly like a breathing " +
      "organic wave, soft bloom hotspots, floating in a pure black space, macro lens, shallow depth of field, " +
      "seamless loop, no text.",
    notes: "4:5 portrait, 6–8s loop. Echoes the point-cloud shapes from the current brand posts.",
  },
  workAtlas: {
    id: "work-atlas-pay",
    section: "work",
    label: "Work / Atlas Pay fintech",
    playback: "loop",
    videoSrc: v("work-atlas-pay"),
    posterSrc: p("work-atlas-pay"),
    posterPrompt: PHILOSOPHER_POSTER_PROMPT,
    aspect: 16 / 10,
    higgsfieldPrompt:
      "Floating glass smartphone and dashboard panels showing abstract fintech charts and card UI, rotating slowly " +
      "in a dark studio with cyan rim light, numbers ticking as glowing particles, premium product-film look, " +
      "seamless loop, no readable text or logos.",
    notes: "16:10, 6s loop, slow turntable.",
  },
  workSouk: {
    id: "work-souk-ai",
    section: "work",
    label: "Work / Souk.ai commerce",
    playback: "loop",
    videoSrc: v("work-souk-ai"),
    posterSrc: p("work-souk-ai"),
    posterPrompt: PHILOSOPHER_POSTER_PROMPT,
    aspect: 16 / 10,
    higgsfieldPrompt:
      "Moroccan zellige geometric patterns assembling themselves from glowing digital tiles, transforming into " +
      "floating product cards that orbit a central AI orb, teal and amber light on deep black, elegant, seamless loop, no text.",
    notes: "16:10, 6s loop. Amber accent to separate it from the fintech card.",
  },
  workNova: {
    id: "work-nova-launch",
    section: "work",
    label: "Work / Nova 3D brand launch",
    playback: "scrub",
    videoSrc: v("work-nova-launch"),
    posterSrc: p("work-nova-launch"),
    posterPrompt: PHILOSOPHER_POSTER_PROMPT,
    aspect: 16 / 10,
    higgsfieldPrompt:
      "A sleek chrome hexagonal emblem assembling piece by piece in mid-air from shards of light, camera arcing 90 " +
      "degrees around it, violet and cyan reflections, black stage with subtle floor reflection, ends on a clean hero " +
      "angle, no text.",
    notes: "16:10, 5s, one continuous arc. Scrubbed by scroll, so no loop needed.",
  },
  workMobility: {
    id: "work-tanja-mobility",
    section: "work",
    label: "Work / Ramp smart mobility",
    playback: "loop",
    videoSrc: v("work-tanja-mobility"),
    posterSrc: p("work-tanja-mobility"),
    posterPrompt: PHILOSOPHER_POSTER_PROMPT,
    aspect: 16 / 10,
    higgsfieldPrompt:
      "Top-down night view of a stylised city grid with glowing cyan routes of trams and e-scooters flowing like " +
      "light trails, hexagonal hubs pulsing as vehicles arrive, minimal isometric 3D, deep navy and black, seamless loop, no text.",
    notes: "16:10, 8s loop, locked-off top-down camera.",
  },
  contactBeacon: {
    id: "contact-beacon",
    section: "contact",
    label: "Contact / Transmission beacon",
    playback: "loop",
    videoSrc: v("contact-beacon"),
    posterSrc: p("contact-beacon"),
    aspect: 1,
    higgsfieldPrompt:
      "A radar dish made of fine light lines emitting slow concentric hexagonal pulses into a dark starfield, " +
      "cyan signal waves, faint HUD rings, calm and hypnotic, centred composition, seamless loop, no text.",
    notes: "1:1, 6s loop. Sits behind the contact info panel at low opacity.",
  },
} satisfies Record<string, HiggsfieldAsset>;

export type HiggsfieldSlot = keyof typeof higgsfieldAssets;
