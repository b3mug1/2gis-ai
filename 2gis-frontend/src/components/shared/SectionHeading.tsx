import { ArrowRight } from "lucide-react";

interface SectionHeadingProps {
  id: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeading({
  id,
  title,
  subtitle,
  actionLabel,
  onAction,
}: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
      <div className="min-w-0">
        <h2
          id={id}
          className="text-xl sm:text-2xl font-bold tracking-[-0.03em] text-[hsl(var(--foreground))]"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="group inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[hsl(var(--foreground))] border border-[hsl(var(--border))] bg-[hsl(var(--card))] hover:bg-[hsl(var(--secondary))] hover:border-[hsl(var(--muted-foreground)/0.3)] transition-all cursor-pointer shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="size-3.5 text-[hsl(var(--muted-foreground))] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[hsl(var(--primary))]" />
        </button>
      )}
    </div>
  );
}
