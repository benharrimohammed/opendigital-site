import { ReactLenis, useLenis } from "lenis/react";
import { useCallback, type ReactNode } from "react";
import { useCapabilities } from "@/hooks/useCapabilities";

/** Height of the fixed navbar, used as the anchor offset. */
export const NAV_OFFSET = 72;

export function SmoothScroll({ children }: { children: ReactNode }) {
  const { reducedMotion } = useCapabilities();

  // Reduced motion: native scrolling only, no inertia.
  if (reducedMotion) return <>{children}</>;

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
      }}
    >
      {children}
    </ReactLenis>
  );
}

/** Scroll to `#id` through Lenis when active, native scroll otherwise. */
export function useScrollTo() {
  const lenis = useLenis();
  return useCallback(
    (target: string | number) => {
      if (lenis) {
        lenis.scrollTo(target, { offset: typeof target === "number" ? 0 : -NAV_OFFSET, duration: 1.4 });
        return;
      }
      if (typeof target === "number") {
        window.scrollTo({ top: target });
        return;
      }
      const el = document.querySelector(target);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
        window.scrollTo({ top });
      }
    },
    [lenis],
  );
}
