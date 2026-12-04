import { animate, createScope, stagger } from "animejs";

export const MOTION = {
  duration: {
    fast: 180,
    normal: 280,
    slow: 360,
  },
  ease: {
    out: "out(3)",
    outStrong: "out(4)",
    inOut: "inOut(2)",
  },
  stagger: {
    tight: 28,
    normal: 40,
    relaxed: 55,
  },
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function animateHeartPulse(target: HTMLElement | null) {
  if (!target || prefersReducedMotion()) return;
  animate(target, {
    scale: [1, 1.2, 0.92, 1],
    duration: 320,
    ease: MOTION.ease.outStrong,
  });
}

export function animateOverlayEnter(target: HTMLElement | null) {
  if (!target || prefersReducedMotion()) return;
  animate(target, {
    opacity: [0, 1],
    y: [6, 0],
    scale: [0.985, 1],
    duration: MOTION.duration.fast,
    ease: MOTION.ease.out,
  });
}

export function animateStaggerChildren(
  root: HTMLElement | null,
  selector: string,
  options?: { y?: number; duration?: number; staggerMs?: number }
) {
  if (!root) return () => {};
  const scope = createScope({
    root,
    mediaQueries: { reduced: "(prefers-reduced-motion: reduce)" },
  }).add((activeScope) => {
    if (activeScope?.matches.reduced) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (!targets.length) return;
    animate(targets, {
      opacity: [0, 1],
      y: [options?.y ?? 12, 0],
      duration: options?.duration ?? MOTION.duration.normal,
      delay: stagger(options?.staggerMs ?? MOTION.stagger.normal),
      ease: MOTION.ease.out,
    });
  });

  return () => scope.revert();
}
