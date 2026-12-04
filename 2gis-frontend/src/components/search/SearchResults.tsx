"use client";

import { useReveal } from "@/hooks/useReveal";
import type { PlaceRecommendation, SearchResponse } from "@/types/api";
import { PlaceCard } from "@/components/search/PlaceCard";
import { Badge } from "@/components/ui/badge";

interface SearchResultsProps {
  data: SearchResponse;
  selectedCompareIds?: string[];
  selectedPlaceId?: string | null;
  onSelectPlace?: (placeId: string) => void;
  onToggleCompare?: (place: PlaceRecommendation) => void;
}

export function SearchResults({
  data,
  selectedCompareIds = [],
  selectedPlaceId,
  onSelectPlace,
  onToggleCompare,
}: SearchResultsProps) {
  const all = [data.recommendation, ...data.alternatives].filter(Boolean);

  const grid = useReveal<HTMLDivElement>("[data-reveal]", data);

  return (
    <div
      className="w-full space-y-2.5"
    >
      <div className="flex items-center justify-between px-0.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
          Найдено мест: {all.length}
        </p>
        <Badge variant="secondary">{data.source}</Badge>
      </div>

      <div ref={grid} className="grid gap-4">
        {all.map((place, i) => (
          <PlaceCard
            key={place.place_id}
            place={place}
            isTop={i === 0}
            isCompared={selectedCompareIds.includes(place.place_id)}
            isSelected={selectedPlaceId === place.place_id}
            onSelectPlace={onSelectPlace}
            onToggleCompare={onToggleCompare ? () => onToggleCompare(place) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
