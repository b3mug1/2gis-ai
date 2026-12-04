import type { LucideIcon } from "lucide-react";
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
  return (
    <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]">
      <div className="discover-container">
        <nav
          aria-label={ariaLabel}
          className="city-category-list"
        >
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = category.id === activeId;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                aria-controls="discovery-results"
                onClick={() => onSelect(category.id)}
                className={cn(
                  "city-category-button group",
                  isActive
                    ? "bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]"
                    : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                )}
              >
                <Icon
                  size={17}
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

        </nav>
      </div>
    </div>
  );
}
