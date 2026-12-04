import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Heart, MapPin, Star } from "lucide-react";
import { PriceBadge } from "@/components/shared/PriceBadge";
import { useAddFavorite, useFavorites, useRemoveFavorite } from "@/hooks/useFavorites";
import { useAuth } from "@/features/auth/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { toast } from "@/components/ui/toaster";
import { animateHeartPulse } from "@/lib/motion";
import { sanitizeExternalUrl } from "@/utils/format";
import { cn } from "@/utils/cn";
import type { PlaceRecommendation } from "@/types/api";

export function DiscoveryCard({
  place,
  eager = false,
}: {
  place: PlaceRecommendation;
  eager?: boolean;
}) {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data } = useFavorites();
  const add = useAddFavorite();
  const remove = useRemoveFavorite();
  const saved = data?.find((item) => item.place_id === place.place_id);

  const validPhotos = (place.photos ?? [])
    .map(sanitizeExternalUrl)
    .filter((url): url is string => Boolean(url && url.startsWith("https://")));

  const [photoIndex, setPhotoIndex] = useState(0);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const heartRef = useRef<HTMLButtonElement>(null);

  const activePhoto = validPhotos[photoIndex];
  const canShowPhoto = activePhoto && !failedPhotos[activePhoto];
  const searchUrl = `/chat?q=${encodeURIComponent(place.name)}`;
  const label = `${t.sidebar.favorites}: ${place.name}`;

  async function toggleFavorite() {
    animateHeartPulse(heartRef.current);
    try {
      if (saved) {
        await remove.mutateAsync(saved.id);
      } else {
        await add.mutateAsync({
          place_id: place.place_id,
          place_name: place.name,
          payload: { ...place },
        });
      }
      toast.info(saved ? t.placeCard.favRemoved : t.placeCard.favAdded);
    } catch {
      toast.error(`${t.favorites.title} · ${t.chat.errorMsg}`);
    }
  }

  const heartIcon = (
    <Heart
      size={19}
      strokeWidth={2}
      fill={saved ? "currentColor" : "rgba(0, 0, 0, 0.35)"}
      className={cn(
        "transition-colors duration-150",
        saved ? "text-[hsl(var(--primary))]" : "text-white"
      )}
      aria-hidden="true"
    />
  );

  return (
    <article className="group relative min-w-0 flex flex-col" data-reveal>
      {/* Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[hsl(var(--secondary))]">
        <Link to={searchUrl} className="block h-full w-full">
          {canShowPhoto ? (
            <img
              src={activePhoto}
              alt={place.name}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              onError={() =>
                setFailedPhotos((prev) => ({ ...prev, [activePhoto]: true }))
              }
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))]">
              <MapPin size={30} strokeWidth={1.35} aria-hidden="true" />
              {place.categories[0] && (
                <span className="px-3 text-center text-[11px] font-medium opacity-80 line-clamp-1">
                  {place.categories[0]}
                </span>
              )}
            </div>
          )}
        </Link>

        {/* Subtle bottom gradient for dot visibility when multiple photos exist */}
        {validPhotos.length > 1 && canShowPhoto && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/40 to-transparent" />
        )}

        {/* Photo Navigation Arrows (desktop hover) */}
        {validPhotos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Предыдущее фото"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setPhotoIndex(
                  (i) => (i - 1 + validPhotos.length) % validPhotos.length
                );
              }}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 hidden sm:flex size-7 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow-sm opacity-0 group-hover:opacity-100 hover:scale-105 transition-all cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              aria-label="Следующее фото"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setPhotoIndex((i) => (i + 1) % validPhotos.length);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden sm:flex size-7 items-center justify-center rounded-full bg-white/90 text-[#222222] shadow-sm opacity-0 group-hover:opacity-100 hover:scale-105 transition-all cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>

            <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1">
              {validPhotos.slice(0, 5).map((_, idx) => (
                <span
                  key={idx}
                  className={cn(
                    "rounded-full transition-all",
                    idx === photoIndex
                      ? "size-1.5 bg-white"
                      : "size-1 bg-white/60"
                  )}
                />
              ))}
            </div>
          </>
        )}

        {/* Favorite Button */}
        {isAuthenticated ? (
          <button
            ref={heartRef}
            type="button"
            aria-label={label}
            aria-pressed={Boolean(saved)}
            disabled={add.isPending || remove.isPending}
            onClick={toggleFavorite}
            className="absolute top-2.5 right-2.5 z-10 flex size-9 items-center justify-center rounded-full hover:scale-110 active:scale-95 transition-transform cursor-pointer"
          >
            {heartIcon}
          </button>
        ) : (
          <Link
            to="/login"
            aria-label={label}
            className="absolute top-2.5 right-2.5 z-10 flex size-9 items-center justify-center rounded-full hover:scale-110 transition-transform"
          >
            {heartIcon}
          </Link>
        )}
      </div>

      {/* Metadata */}
      <Link to={searchUrl} className="mt-3 block space-y-0.5 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold leading-snug text-[hsl(var(--foreground))] line-clamp-1 group-hover:text-[hsl(var(--primary))] transition-colors">
            {place.name}
          </h3>
          {place.rating != null && place.rating > 0 && (
            <span className="inline-flex items-center gap-1 shrink-0 text-[13px] font-medium tabular-nums text-[hsl(var(--foreground))]">
              <Star size={13} fill="currentColor" aria-hidden="true" />
              {place.rating.toFixed(1)}
            </span>
          )}
        </div>

        {place.categories[0] && (
          <p className="text-[13px] text-[hsl(var(--muted-foreground))] line-clamp-1">
            {place.categories[0]}
          </p>
        )}

        {place.address && (
          <p className="text-[13px] text-[hsl(var(--muted-foreground))] line-clamp-1">
            {place.address}
          </p>
        )}

        {place.price_category && (
          <div className="pt-1">
            <PriceBadge level={place.price_category} />
          </div>
        )}
      </Link>
    </article>
  );
}
