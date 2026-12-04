import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";

export function useReveal<T extends HTMLElement = HTMLElement>(selector: string, revision?: unknown) {
  const root = useRef<T>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const scope = createScope({
      root: element,
      mediaQueries: { reduced: "(prefers-reduced-motion: reduce)" },
    }).add((activeScope) => {
      if (activeScope?.matches.reduced) return;
      const targets = selector ? Array.from(element.querySelectorAll<HTMLElement>(selector)) : [element];
      if (!targets.length) return;
      animate(targets, { opacity: [0.45, 1], y: [9, 0], duration: 300, delay: stagger(32), ease: "out(3)" });
    });
    return () => { scope.revert(); };
  }, [selector, revision]);

  return root;
}
