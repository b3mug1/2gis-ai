import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Heart, Trash2, Clock, ExternalLink, ChevronDown, Check, MapPin } from "lucide-react";
import { useFavorites, useRemoveFavorite } from "@/hooks/useFavorites";
import { useReveal } from "@/hooks/useReveal";
import { animateOverlayEnter } from "@/lib/motion";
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
  const dropdownRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (sortOpen && dropdownRef.current) {
      animateOverlayEnter(dropdownRef.current);
    }
  }, [sortOpen]);

  const filtered = (favorites ?? [])
    .filter((f) => f.place_name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sort === "date_desc") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sort === "date_asc") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sort === "name_asc") return a.place_name.localeCompare(b.place_name);
      return 0;
    });

  const gridRef = useReveal<HTMLDivElement>("[data-fav-card]", `${sort}:${filtered.length}`);
  const activeSortLabel = t.favorites[SORT_OPTIONS.find((o) => o.key === sort)?.labelKey ?? "newest"];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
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
            className="flex h-10 w-full sm:w-48 items-center justify-between gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 text-xs font-semibold text-[hsl(var(--foreground))] transition-colors hover:border-[hsl(var(--primary)/0.5)] cursor-pointer"
          >
            <span>{activeSortLabel}</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-[hsl(var(--muted-foreground))] transition-transform duration-150",
                sortOpen && "rotate-180"
              )}
            />
          </button>

          {sortOpen && (
            <div
              ref={dropdownRef}
              className="absolute right-0 top-full z-40 mt-2 w-48 overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-1.5 shadow-[var(--discover-shadow-elevated)]"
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
                    "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                    sort === opt.key
                      ? "bg-[hsl(var(--primary)/0.08)] text-[hsl(var(--primary))]"
                      : "text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]"
                  )}
                >
                  <span>{t.favorites[opt.labelKey]}</span>
                  {sort === opt.key && <Check className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--primary))]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.06)] p-6 text-center">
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
        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
            const photoUrl = sanitizeExternalUrl(payload.photos?.[0]);
            const externalUrl = sanitizeExternalUrl(payload.url_2gis || payload.url);

            return (
              <article
                key={fav.id}
                data-fav-card
                className="group flex flex-col overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] transition-shadow duration-200 hover:shadow-[var(--discover-shadow-card)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[hsl(var(--secondary))]">
                  <Link
                    to={`/chat?q=${encodeURIComponent(fav.place_name)}`}
                    className="block h-full w-full"
                  >
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={fav.place_name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[hsl(var(--muted-foreground))]">
                        <MapPin className="h-7 w-7 stroke-[1.35]" />
                      </div>
                    )}
                  </Link>

                  <button
                    onClick={() => removeFav.mutate(fav.id)}
                    type="button"
                    aria-label={t.placeCard.favRemoved}
                    title={t.placeCard.favRemoved}
                    className="absolute top-2.5 right-2.5 flex size-9 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow-xs hover:bg-white hover:text-[hsl(var(--destructive))] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/chat?q=${encodeURIComponent(fav.place_name)}`}
                        className="text-[15px] font-semibold text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors line-clamp-1"
                      >
                        {fav.place_name}
                      </Link>
                      <Rating value={payload.rating} />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]">
                      {payload.categories?.[0] && <span>{payload.categories[0]}</span>}
                      <PriceBadge level={payload.price_category} />
                    </div>

                    {payload.address && (
                      <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">
                        {payload.address}
                      </p>
                    )}

                    {payload.reason && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                        {payload.reason}
                      </p>
                    )}

                    {fav.note && (
                      <p className="line-clamp-2 text-xs italic text-[hsl(var(--foreground))]">
                        &ldquo;{fav.note}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[hsl(var(--border))] text-[11px] text-[hsl(var(--muted-foreground))]">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {t.favorites.savedAgo} {timeAgo(fav.created_at)}
                    </span>

                    {externalUrl && (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Открыть место в 2GIS"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[hsl(var(--primary))] hover:underline"
                      >
                        <span>2GIS</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
