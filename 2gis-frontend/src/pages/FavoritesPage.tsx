import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Heart, Trash2, Clock, ExternalLink, ChevronDown, Check, MapPin } from "lucide-react";
import { useFavorites, useRemoveFavorite } from "@/hooks/useFavorites";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardSkeleton } from "@/components/shared/Skeleton";
import { Rating } from "@/components/shared/Rating";
import { PriceBadge } from "@/components/shared/PriceBadge";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { timeAgo, sanitizeExternalUrl } from "@/utils/format";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/utils/cn";

type SortKey = "date_desc" | "date_asc" | "name_asc";

const SORT_OPTIONS: { key: SortKey; labelKey: "newest" | "oldest" | "alphabetical" }[] = [
  { key: "date_desc", labelKey: "newest" },
  { key: "date_asc", labelKey: "oldest" },
  { key: "name_asc", labelKey: "alphabetical" },
];

export function FavoritesPage() {
  const { data: favorites, isLoading, isError, refetch } = useFavorites();
  const removeFav = useRemoveFavorite();
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("date_desc");
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = (favorites ?? [])
    .filter((f) => f.place_name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sort === "date_desc") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sort === "date_asc") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sort === "name_asc") return a.place_name.localeCompare(b.place_name);
      return 0;
    });

  const activeSortLabel = t.favorites[SORT_OPTIONS.find((o) => o.key === sort)?.labelKey ?? "newest"];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      <PageHeader
        title={t.favorites.title}
        subtitle={`${t.favorites.savedCount} ${favorites?.length ?? 0}`}
        icon={<Heart className="h-5 w-5" />}
        badge={<Badge variant="secondary">{favorites?.length ?? 0}</Badge>}
      />

      {/* Search & Sort Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.favorites.searchPlaceholder}
          leftIcon={<Search className="h-4 w-4" />}
          containerClassName="flex-1"
        />

        <div className="relative shrink-0" ref={sortRef}>
          <button
            type="button"
            onClick={() => setSortOpen((s) => !s)}
            className="flex h-9 w-full sm:w-44 items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:border-[hsl(var(--primary)/0.5)] cursor-pointer"
          >
            <span>{activeSortLabel}</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-[hsl(var(--muted-foreground))] transition-transform duration-150",
                sortOpen && "rotate-180"
              )}
            />
          </button>

          <AnimatePresence>
            {sortOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 top-full z-40 mt-1.5 w-44 overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-1 shadow-lg"
              >
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setSort(opt.key);
                      setSortOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer",
                      sort === opt.key
                        ? "bg-[hsl(var(--primary)/0.08)] text-[hsl(var(--primary))]"
                        : "text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]"
                    )}
                  >
                    <span>{t.favorites[opt.labelKey]}</span>
                    {sort === opt.key && <Check className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--primary))]" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.06)] p-6 text-center">
          <p className="text-sm font-semibold text-[hsl(var(--foreground))]">
            Не удалось загрузить избранное
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()} className="mt-3">
            Повторить
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="heart"
          title={searchQuery ? t.history.noMatchTitle : t.favorites.emptyTitle}
          description={searchQuery ? t.history.noMatchSub : t.favorites.emptySub}
        />
      ) : (
        <div className="divide-y divide-[hsl(var(--border))] border-y border-[hsl(var(--border))]">
          {filtered.map((fav) => {
            const payload = fav.payload as {
              rating?: number;
              price_category?: string;
              address?: string;
              reason?: string;
              url_2gis?: string;
              url?: string;
              photos?: string[];
              categories?: string[];
            };
            return (
              <div
                key={fav.id}
                className="group flex gap-3 py-4 transition-colors hover:bg-[hsl(var(--secondary)/0.28)] sm:gap-5"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))] sm:h-16 sm:w-16">
                  {payload.photos?.[0] ? (
                    <img src={payload.photos[0]} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <MapPin className="h-5 w-5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
                    <h3 className="min-w-0 text-sm font-semibold text-[hsl(var(--foreground))] transition-colors group-hover:text-[hsl(var(--primary))]">
                      {fav.place_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <Rating value={payload.rating} />
                      <PriceBadge level={payload.price_category} />
                      {payload.categories?.[0] && (
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">{payload.categories[0]}</span>
                      )}
                    </div>
                  </div>
                  {payload.address && (
                    <p className="mt-1 truncate text-xs text-[hsl(var(--muted-foreground))]">{payload.address}</p>
                  )}
                  {payload.reason && (
                    <p className="mt-2 line-clamp-2 max-w-2xl text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                      {payload.reason}
                    </p>
                  )}
                  {fav.note && (
                    <p className="mt-2 line-clamp-2 text-xs italic text-[hsl(var(--foreground))]">&ldquo;{fav.note}&rdquo;</p>
                  )}
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[hsl(var(--muted-foreground))]">
                    <Clock className="h-3.5 w-3.5" />{t.favorites.savedAgo} {timeAgo(fav.created_at)}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end justify-between gap-2">
                  <button
                    onClick={() => removeFav.mutate(fav.id)}
                    type="button"
                    aria-label={t.placeCard.favRemoved}
                    title={t.placeCard.favRemoved}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--destructive)/0.1)] hover:text-[hsl(var(--destructive))] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  {sanitizeExternalUrl(payload.url_2gis || payload.url) && (
                    <a
                      href={sanitizeExternalUrl(payload.url_2gis || payload.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Открыть место в 2GIS"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[hsl(var(--primary))] hover:underline"
                    >
                      <span>2GIS</span><ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
