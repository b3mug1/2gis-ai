import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { Sparkles } from "lucide-react";

export function TypingIndicator() {
  const dotsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = dotsRef.current;
    if (!root) return;
    const scope = createScope({
      root,
      mediaQueries: { reduced: "(prefers-reduced-motion: reduce)" },
    }).add((activeScope) => {
      if (activeScope?.matches.reduced) return;
      const dots = Array.from(root.querySelectorAll<HTMLElement>("[data-dot]"));
      if (!dots.length) return;
      animate(dots, {
        y: [0, -3.5, 0],
        duration: 600,
        delay: stagger(140),
        loop: true,
        ease: "inOut(2)",
      });
    });
    return () => {
      scope.revert();
    };
  }, []);

  return (
    <div className="flex items-center gap-3 py-1">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
        <Sparkles className="h-3.5 w-3.5" />
      </div>
      <div
        ref={dotsRef}
        className="flex items-center gap-1 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2.5"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            data-dot
            className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--muted-foreground)/0.65)]"
          />
        ))}
      </div>
    </div>
  );
}
