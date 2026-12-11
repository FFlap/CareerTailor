import { useEffect, useRef } from "react";

/** Fades `[data-reveal]` descendants in as they scroll into view. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.reveal = "in";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );

    for (const element of root.querySelectorAll<HTMLElement>("[data-reveal]")) {
      // Never hide what the server already painted on screen.
      if (element.getBoundingClientRect().top < window.innerHeight) continue;
      element.dataset.reveal = "out";
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, []);

  return ref;
}
