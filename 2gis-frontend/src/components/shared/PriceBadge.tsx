import { cn } from "@/utils/cn";
import { getPriceLevelEmoji } from "@/utils/format";

interface PriceBadgeProps {
  level: string | null | undefined;
  className?: string;
}

export function PriceBadge({ level, className }: PriceBadgeProps) {
  if (!level) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] px-1.5 py-0.5 text-[11px] font-medium text-[hsl(var(--foreground))]",
        className
      )}
    >
      <span className="font-mono text-[10px] text-[hsl(var(--muted-foreground))]">
        {getPriceLevelEmoji(level)}
      </span>
      <span className="capitalize">{level}</span>
    </span>
  );
}
