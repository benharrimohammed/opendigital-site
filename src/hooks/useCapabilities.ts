import { useSyncExternalStore } from "react";

function useMedia(query: string, serverFallback = false) {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}

type NavigatorWithConnection = Navigator & {
  connection?: { saveData?: boolean };
};

/**
 * Device + preference flags that decide how much motion to run.
 *  - reducedMotion: user asked for reduced motion -> no tilt, no parallax, posters instead of video
 *  - finePointer:   mouse/trackpad present -> custom reticle + tilt enabled
 *  - lowPower:      data saver on -> posters instead of video
 */
export function useCapabilities() {
  const reducedMotion = useMedia("(prefers-reduced-motion: reduce)");
  const finePointer = useMedia("(hover: hover) and (pointer: fine)");
  const isDesktop = useMedia("(min-width: 1024px)");
  const isTablet = useMedia("(min-width: 768px)");
  const saveData =
    typeof navigator !== "undefined" &&
    Boolean((navigator as NavigatorWithConnection).connection?.saveData);

  return {
    reducedMotion,
    finePointer,
    isDesktop,
    isTablet,
    lowPower: saveData,
    /** Heavy pointer effects (tilt, reticle, parallax) only on desktop mice. */
    richPointer: finePointer && !reducedMotion,
  };
}
