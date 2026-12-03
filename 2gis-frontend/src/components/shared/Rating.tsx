import { cn } from "@/utils/cn";
import { Star } from "lucide-react";

interface RatingProps {
  value: number | null | undefined;
  className?: string;
  showValue?: boolean;
  size?: "sm" | "md";
}

export function Rating({ value, className, showValue = true, size = "sm" }: RatingProps) {
  if (!value) {
    return (
      <span className="text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
        —
      </span>
    );
  }

  return (
    <div className={cn("inline-flex items-center gap-1", className)}>
      <Star
        className={cn(
          size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
          "fill-amber-400 text-amber-400"
        )}
      />
      {showValue && (
        <span
          className={cn(
            "font-semibold tabular-nums text-[hsl(var(--foreground))]",
            size === "sm" ? "text-xs" : "text-sm"
          )}
        >
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
