import { cn } from "@/utils/cn";
import { SearchX, Heart, History, Star } from "lucide-react";

interface EmptyStateProps {
  icon?: "search" | "heart" | "history" | "star";
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const iconMap = {
  search: SearchX,
  heart: Heart,
  history: History,
  star: Star,
};

export function EmptyState({ icon = "search", title, description, action, className }: EmptyStateProps) {
  const Icon = iconMap[icon];
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--card)/0.5)] py-16 px-6 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] shadow-2xs">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-[hsl(var(--foreground))]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
