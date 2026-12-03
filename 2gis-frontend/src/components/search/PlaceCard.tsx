import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Check,
  Clock,
  ExternalLink,
  Heart,
  Info,
  Map,
  MapPin,
  Navigation,
  Phone,
  Share2,
  Sparkles,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { formatDistance, sanitizeExternalUrl } from "@/utils/format";
import { Rating } from "@/components/shared/Rating";
import { PriceBadge } from "@/components/shared/PriceBadge";
import type { PlaceRecommendation } from "@/types/api";
import { useAddFavorite, useFavorites, useRemoveFavorite } from "@/hooks/useFavorites";
import { toast } from "@/components/ui/toaster";
import { useLanguage } from "@/context/LanguageContext";
import { PhotoCarousel } from "@/components/search/PhotoCarousel";
import { MapModal } from "@/components/map/MapModal";
import { useAuth } from "@/features/auth/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PlaceCardProps {
  place: PlaceRecommendation;
  isTop?: boolean;
  index?: number;
  isCompared?: boolean;
  isSelected?: boolean;
  onSelectPlace?: (placeId: string) => void;
  onToggleCompare?: () => void;
}

export function PlaceCard({
  place,
  isTop = false,
  index = 0,
  isCompared = false,
  isSelected = false,
  onSelectPlace,
  onToggleCompare,
}: PlaceCardProps) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { data: favorites } = useFavorites();
  const addFav = useAddFavorite();
  const removeFav = useRemoveFavorite();
  const [copied, setCopied] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [initialBuildRoute, setInitialBuildRoute] = useState(false);
  const { t } = useLanguage();

  const existingFav = favorites?.find((f) => f.place_id === place.place_id);
  const isFav = !!existingFav;
  const photos: string[] = (place as PlaceRecommendation & { photos?: string[] }).photos ?? [];
  const hasMap = !!(place.latitude && place.longitude);
  const confidencePct = Math.round(place.confidence * 100);

  function handleOpenMap(buildRoute = false) {
    setInitialBuildRoute(buildRoute);
    setMapOpen(true);
  }

  async function toggleFavorite() {
    if (!isAuthenticated) {
      toast.info(t.login?.sub || "Войдите в аккаунт, чтобы сохранить место");
      navigate("/login");
      return;
    }

    try {
      if (isFav && existingFav) {
        await removeFav.mutateAsync(existingFav.id);
        toast.info(t.placeCard.favRemoved);
      } else {
        await addFav.mutateAsync({
          place_id: place.place_id,
          place_name: place.name,
          payload: place as unknown as Record<string, unknown>,
        });
        toast.success(t.placeCard.favAdded);
      }
    } catch {
      toast.error("Ошибка при сохранении");
    }
  }

  async function handleShare() {
    const shareUrl =
      place.url ||
      (place.place_id
        ? `https://2gis.kz/firm/${place.place_id}`
        : `https://2gis.kz/astana/search/${encodeURIComponent(`${place.name} ${place.address || ""}`)}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.info(t.placeCard.shareLinkCopied);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Не удалось скопировать ссылку");
    }
  }

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.03, duration: 0.18 }}
        onClick={() => hasMap && onSelectPlace?.(place.place_id)}
        className={cn(
          "group relative overflow-hidden rounded-xl border bg-[hsl(var(--card))] transition-all duration-150",
          hasMap && "cursor-pointer",
          isSelected
            ? "border-[hsl(var(--primary))] ring-2 ring-[hsl(var(--primary)/0.15)] shadow-sm"
            : isTop
            ? "border-[hsl(var(--primary)/0.45)] shadow-xs"
            : "border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground)/0.4)]"
        )}
      >
        {photos.length > 0 && <PhotoCarousel photos={photos} name={place.name} />}

        <div className="space-y-3 p-4">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  className={cn(
                    "line-clamp-1 text-sm font-semibold tracking-tight text-[hsl(var(--foreground))] transition-colors group-hover:text-[hsl(var(--primary))]",
                    isTop && "text-base"
                  )}
                >
                  {place.name}
                </h3>
                {isTop && (
                  <Badge variant="primary" className="gap-1">
                    <Sparkles className="h-2.5 w-2.5" />
                    {t.placeCard.topPickBadge}
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Rating value={place.rating} />
                <PriceBadge level={place.price_category} />
                {place.categories[0] && (
                  <span className="rounded-md bg-[hsl(var(--secondary))] px-1.5 py-0.5 text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
                    {place.categories[0]}
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <span className="rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[hsl(var(--muted-foreground))]">
                {confidencePct}%
              </span>
              <button
                type="button"
                onClick={handleShare}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                aria-label={t.placeCard.share}
                title={t.placeCard.share}
              >
                <Share2 className={cn("h-3.5 w-3.5", copied && "text-[hsl(var(--primary))]")} />
              </button>
              <button
                type="button"
                onClick={toggleFavorite}
                disabled={addFav.isPending || removeFav.isPending}
                className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[hsl(var(--secondary))] cursor-pointer"
                aria-label={isFav ? t.placeCard.favRemoved : t.placeCard.favAdded}
                title={isFav ? t.placeCard.favRemoved : t.placeCard.favAdded}
              >
                <Heart
                  className={cn(
                    "h-3.5 w-3.5 transition-colors",
                    isFav
                      ? "fill-[hsl(var(--destructive))] stroke-[hsl(var(--destructive))]"
                      : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))]"
                  )}
                />
              </button>
            </div>
          </div>

          {/* AI Reason */}
          <p className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.55)] px-3 py-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))] line-clamp-2">
            {place.reason}
          </p>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[hsl(var(--muted-foreground))]">
            {place.distance_m != null && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[hsl(var(--secondary))] px-2 py-0.5 font-medium text-[hsl(var(--foreground))]">
                <Navigation className="h-3 w-3 text-[hsl(var(--primary))]" />
                {formatDistance(place.distance_m)}
                {place.walking_time && (
                  <span className="text-[hsl(var(--muted-foreground))]">
                    · {place.walking_time} {t.placeCard.walk}
                  </span>
                )}
                {place.driving_time && (
                  <span className="text-[hsl(var(--muted-foreground))]">
                    · {place.driving_time} {t.placeCard.drive}
                  </span>
                )}
              </span>
            )}
            {place.address && (
              <span className="inline-flex max-w-[260px] items-center gap-1 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {place.address}
              </span>
            )}
            {place.opening_hours && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {place.opening_hours}
              </span>
            )}
            {place.phone && (
              <a
                href={`tel:${place.phone}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 transition-colors hover:text-[hsl(var(--primary))]"
              >
                <Phone className="h-3.5 w-3.5" />
                {place.phone}
              </a>
            )}
          </div>

          {/* Pros & Cons */}
          {(place.pros.length > 0 || place.cons.length > 0) && (
            <div className="grid gap-1.5 border-t border-[hsl(var(--border))] pt-2.5 sm:grid-cols-2">
              {place.pros.slice(0, 2).map((pro, i) => (
                <div key={i} className="flex items-start gap-1.5 text-xs text-[hsl(var(--foreground))]">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="line-clamp-1">{pro}</span>
                </div>
              ))}
              {place.cons.slice(0, 1).map((con, i) => (
                <div key={i} className="flex items-start gap-1.5 text-xs text-[hsl(var(--muted-foreground))]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="line-clamp-1">{con}</span>
                </div>
              ))}
            </div>
          )}

          {/* Action Bar */}
          <div
            className="flex flex-wrap items-center gap-1.5 border-t border-[hsl(var(--border))] pt-3"
            onClick={(e) => e.stopPropagation()}
          >
            {hasMap && (
              <>
                <Button
                  type="button"
                  variant="primary"
                  size="xs"
                  onClick={() => handleOpenMap(true)}
                >
                  <Navigation className="h-3 w-3" />
                  <span>Маршрут</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => handleOpenMap(false)}
                >
                  <Map className="h-3 w-3 text-[hsl(var(--primary))]" />
                  <span>{t.placeCard.showOnMap}</span>
                </Button>
              </>
            )}

            {onToggleCompare && (
              <Button
                type="button"
                variant={isCompared ? "primary" : "outline"}
                size="xs"
                onClick={onToggleCompare}
              >
                <Sparkles className="h-3 w-3" />
                <span>{isCompared ? t.placeCard.selectedForCompare : t.placeCard.compare}</span>
              </Button>
            )}

            {sanitizeExternalUrl(place.url) && (
              <a
                href={sanitizeExternalUrl(place.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-2.5 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))]"
              >
                <ExternalLink className="h-3 w-3 text-[hsl(var(--primary))]" />
                <span>2GIS</span>
              </a>
            )}
          </div>
        </div>
      </motion.article>

      {hasMap && (
        <MapModal
          open={mapOpen}
          onClose={() => setMapOpen(false)}
          name={place.name}
          address={place.address}
          latitude={place.latitude}
          longitude={place.longitude}
          initialBuildRoute={initialBuildRoute}
        />
      )}
    </>
  );
}
