import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MapPin, Star } from "lucide-react";
import { PriceBadge } from "@/components/shared/PriceBadge";
import { useAddFavorite, useFavorites, useRemoveFavorite } from "@/hooks/useFavorites";
import { useAuth } from "@/features/auth/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { toast } from "@/components/ui/toaster";
import { sanitizeExternalUrl } from "@/utils/format";
import type { PlaceRecommendation } from "@/types/api";

export function DiscoveryCard({ place, eager = false }: { place: PlaceRecommendation; eager?: boolean }) {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data } = useFavorites();
  const add = useAddFavorite();
  const remove = useRemoveFavorite();
  const saved = data?.find((item) => item.place_id === place.place_id);
  const photo = place.photos?.map(sanitizeExternalUrl).find((url) => url?.startsWith("https://"));
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const searchUrl = `/chat?q=${encodeURIComponent(place.name)}`;
  const label = `${t.sidebar.favorites}: ${place.name}`;
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (!pulse) return;
    const timeout = window.setTimeout(() => setPulse(false), 240);
    return () => window.clearTimeout(timeout);
  }, [pulse]);

  async function toggleFavorite() {
    try {
      if (saved) await remove.mutateAsync(saved.id);
      else await add.mutateAsync({ place_id: place.place_id, place_name: place.name, payload: { ...place } });
      setPulse(true);
      toast.info(saved ? t.placeCard.favRemoved : t.placeCard.favAdded);
    } catch {
      toast.error(t.favorites.title + " · " + (t.chat.errorMsg));
    }
  }

  const heart = <Heart size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" />;
  return (
    <article className="discover-place" data-reveal>
      <Link to={searchUrl} className="discover-place-link">
        <div className="discover-photo">
          {photo && photo !== failedPhoto ? (
            <img src={photo} alt="" loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailedPhoto(photo)} />
          ) : <MapPin size={35} strokeWidth={1.25} aria-hidden="true" />}
        </div>
        <div className="discover-place-title">
          <h3>{place.name}</h3>
          {place.rating != null && place.rating > 0 && <span className="discover-rating"><Star size={13} fill="currentColor" aria-hidden="true" /> {place.rating.toFixed(1)}</span>}
        </div>
        {place.categories[0] && <p>{place.categories[0]}</p>}
        {place.address && <p>{place.address}</p>}
        {place.price_category && <PriceBadge level={place.price_category} />}
      </Link>
      {isAuthenticated ? (
        <button type="button" className="discover-heart" data-pulse={pulse} aria-label={label} aria-pressed={Boolean(saved)} disabled={add.isPending || remove.isPending} onClick={toggleFavorite}>{heart}</button>
      ) : <Link to="/login" className="discover-heart" aria-label={label}>{heart}</Link>}
    </article>
  );
}
