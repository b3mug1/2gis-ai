import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { MOTION } from "@/lib/motion";

export function useReveal<T extends HTMLElement = HTMLElement>(
  selector: string,
  revision?: unknown,
  options?: { y?: number; duration?: number; staggerMs?: number }
) {
  const root = useRef<T>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const scope = createScope({
      root: element,
      mediaQueries: { reduced: "(prefers-reduced-motion: reduce)" },
    }).add((activeScope) => {
      if (activeScope?.matches.reduced) return;
      const targets = selector
        ? Array.from(element.querySelectorAll<HTMLElement>(selector))
        : [element];
      if (!targets.length) return;
      animate(targets, {
        opacity: [0.01, 1],
        y: [options?.y ?? 12, 0],
        duration: options?.duration ?? MOTION.duration.normal,
        delay: stagger(options?.staggerMs ?? MOTION.stagger.tight),
        ease: MOTION.ease.out,
      });
    });
    return () => {
      scope.revert();
    };
  }, [selector, revision, options?.y, options?.duration, options?.staggerMs]);

  return root;
}
