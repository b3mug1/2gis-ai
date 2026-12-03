"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Star, X } from "lucide-react";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/context/LanguageContext";

export interface SearchFilters {
  open_now: boolean;
  min_rating: number;
  price_category: string | null;
  travel_mode?: "walking" | "driving" | null;
  max_travel_time_min?: number | null;
}

interface FilterPanelProps {
  visible: boolean;
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  onClose: () => void;
}

const TIME_PRESETS = [
  { value: null, label: "Любое" },
  { value: 5, label: "5 мин" },
  { value: 10, label: "10 мин" },
  { value: 15, label: "15 мин" },
  { value: 30, label: "30 мин" },
];

export function FilterPanel({ visible, filters, onChange, onClose }: FilterPanelProps) {
  const { t } = useLanguage();

  function handleReset() {
    onChange({
      open_now: false,
      min_rating: 0,
      price_category: null,
      travel_mode: null,
      max_travel_time_min: null,
    });
  }

  const activeCount =
    (filters.open_now ? 1 : 0) +
    (filters.min_rating > 0 ? 1 : 0) +
    (filters.price_category ? 1 : 0) +
    (filters.travel_mode ? 1 : 0) +
    (filters.max_travel_time_min ? 1 : 0);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="overflow-hidden border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]"
        >
          <div className="px-4 py-3.5 sm:px-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--foreground))]">
                  {t.filters.title}
                </h3>
                {activeCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-md bg-[hsl(var(--primary))] px-1 text-[10px] font-semibold text-[hsl(var(--primary-foreground))]">
                    {activeCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-medium text-[hsl(var(--primary))] hover:underline cursor-pointer"
                  >
                    {t.filters.reset}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close filters"
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {/* Open now */}
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-3 py-2.5">
                <span className="text-xs font-medium text-[hsl(var(--foreground))]">
                  {t.filters.openNow}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={filters.open_now}
                  onClick={() => onChange({ ...filters, open_now: !filters.open_now })}
                  className={cn(
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer",
                    filters.open_now ? "bg-[hsl(var(--primary))]" : "bg-[hsl(var(--muted-foreground)/0.3)]"
                  )}
                >
                  <span
                    className={cn(
                      "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform",
                      filters.open_now ? "translate-x-4" : "translate-x-0"
                    )}
                  />
                </button>
              </div>

              {/* Travel Mode */}
              <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-3 py-2.5">
                <p className="mb-1.5 text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
                  {t.filters.travelMode}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        travel_mode: filters.travel_mode === "walking" ? null : "walking",
                      })
                    }
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                      filters.travel_mode === "walking"
                        ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                        : "border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    )}
                  >
                    {t.filters.walking}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        travel_mode: filters.travel_mode === "driving" ? null : "driving",
                      })
                    }
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                      filters.travel_mode === "driving"
                        ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                        : "border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    )}
                  >
                    {t.filters.driving}
                  </button>
                </div>
              </div>

              {/* Max travel time */}
              <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-3 py-2.5">
                <p className="mb-1.5 text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
                  {t.filters.maxTime}
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  {TIME_PRESETS.map((tItem) => (
                    <button
                      key={tItem.value ?? "any"}
                      type="button"
                      onClick={() => onChange({ ...filters, max_travel_time_min: tItem.value })}
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
                        filters.max_travel_time_min === tItem.value
                          ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                          : "border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                      )}
                    >
                      {tItem.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Min rating */}
              <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-3 py-2.5">
                <p className="mb-1.5 text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
                  {t.filters.minRating}
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  {[0, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => onChange({ ...filters, min_rating: rating })}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
                        filters.min_rating === rating
                          ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                          : "border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                      )}
                    >
                      {rating === 0 ? t.filters.any : `${rating}+`}
                      {rating > 0 && <Star className="h-2.5 w-2.5 fill-current" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
