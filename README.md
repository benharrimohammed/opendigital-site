# opendigital.ma — homepage

Sci-fi "command deck" homepage for opendigital.ma.

**Stack:** Vite 5 · React 18 · TypeScript · Tailwind CSS 3 · Motion (Framer Motion) · Lenis

> Vite was chosen because this machine runs Node 18.15. Next.js 14+ needs Node ≥ 18.17 (Next 16 needs ≥ 20).
> Every component is plain React with no router coupling, so moving to Next.js later means copying
> `src/components`, `src/data`, `src/hooks`, `src/lib` and marking interactive components `"use client"`.

## Run

```
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/
```

## Where things go

| What                    | Path                                              |
| ----------------------- | ------------------------------------------------- |
| Your logo               | `public/assets/logo.svg` (or `public/assets/logo.png`) |
| Higgsfield videos       | `public/assets/higgsfield/video/<slot-id>.webm/.mp4` |
| Higgsfield posters      | `public/assets/higgsfield/posters/<slot-id>.jpg`  |
| Slot manifest + prompts | `src/data/higgsfieldAssets.ts`                    |
| Agency copy & contacts  | `src/data/site.ts` (**test data**)                |
| Case studies            | `src/data/projects.ts` (**test data**)            |
| Form submission         | `src/lib/contact.ts` → `submitContact()` (simulated) |

## Structure

```
src/
  App.tsx                      providers + section order
  data/
    higgsfieldAssets.ts        slot → videoSrc / posterSrc / higgsfieldPrompt / playback mode
    site.ts                    nav, mission pillars, contact info (test data)
    projects.ts                4 case studies (test data)
  hooks/useCapabilities.ts     reduced-motion, fine pointer, breakpoints, data-saver
  lib/contact.ts               validation + simulated submit
  components/
    providers/
      SmoothScroll.tsx         Lenis (off with reduced motion) + useScrollTo()
      PointerProvider.tsx      single global mouse tracker → motion values + --mx/--my CSS vars
    ui/
      AgencyLogo.tsx           logo.svg → logo.png → built-in vector mark, hover glow
      HiggsfieldMedia.tsx      loop / scroll-scrub video slot with poster + placeholder fallbacks
      Reticle.tsx              custom cursor (desktop mouse only, pointer-events: none)
      TiltCard.tsx             mouse tilt + spotlight (flat on touch / reduced motion)
      Hud.tsx                  HudCorners, SectionLabel, StatusDot, Reveal
      ScrollHud.tsx            top progress bar + depth readout
    sections/
      Navbar · Hero · Mission · Work · ProjectDrawer · Contact · Footer
```

## Motion and accessibility

- `prefers-reduced-motion`: Lenis off, no tilt/parallax/reticle, hero not pinned, videos replaced by posters,
  CSS animations stopped, scroll-highlighted text shown in full.
- Touch and coarse pointers: no reticle, no tilt; the hero emblem is hidden below 1024px.
- Data saver (`navigator.connection.saveData`): posters only.
- Videos load only near the viewport and loops pause off-screen.
- Drawer: focus moves in, Tab is trapped, Esc closes, focus returns to the card; page scroll is locked.

## Testing the contact form

Submissions are simulated (`src/lib/contact.ts`). Use any email starting with `fail@` to see the error state.
Replace `submitContact()` with a real endpoint before launch.
