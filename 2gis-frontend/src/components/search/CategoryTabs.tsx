import { useEffect, useRef } from "react";
import { animate } from "animejs";
import type { LucideIcon } from "lucide-react";
import { MOTION, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/utils/cn";

export interface CategoryItem {
  id: string;
  icon: LucideIcon;
  label: string;
}

interface CategoryTabsProps {
  categories: CategoryItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
}

export function CategoryTabs({
  categories,
  activeId,
  onSelect,
  ariaLabel,
}: CategoryTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeBtn = btnRefs.current[activeId];
    const indicator = indicatorRef.current;
    const container = listRef.current;
    if (!activeBtn || !indicator || !container) return;

    const left = activeBtn.offsetLeft;
    const width = activeBtn.offsetWidth;

    if (prefersReducedMotion()) {
      indicator.style.transform = `translateX(${left}px)`;
      indicator.style.width = `${width}px`;
      return;
    }

    animate(indicator, {
      translateX: left,
      width,
      duration: MOTION.duration.normal,
      ease: MOTION.ease.outStrong,
    });
  }, [activeId, categories]);

  return (
    <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]">
      <div className="discover-container">
        <nav
          ref={listRef}
          aria-label={ariaLabel}
          className="relative flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar pt-3 pb-0.5"
        >
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = category.id === activeId;
            return (
              <button
                key={category.id}
                ref={(el) => {
                  btnRefs.current[category.id] = el;
                }}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(category.id)}
                className={cn(
                  "group relative flex flex-none flex-col items-center justify-center gap-2 min-h-[60px] pb-3 pt-1 px-1 text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer select-none",
                  isActive
                    ? "text-[hsl(var(--foreground))]"
                    : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                )}
              >
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2 : 1.65}
                  aria-hidden="true"
                  className={cn(
                    "transition-transform duration-200 group-hover:scale-105",
                    isActive && "text-[hsl(var(--primary))]"
                  )}
                />
                <span>{category.label}</span>
              </button>
            );
          })}

          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-[hsl(var(--foreground))]"
            style={{ width: 0 }}
          />
        </nav>
      </div>
    </div>
  );
}
