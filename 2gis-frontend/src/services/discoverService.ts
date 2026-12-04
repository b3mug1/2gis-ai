import { api } from "@/lib/api";
import type { PlaceRecommendation } from "@/types/api";

export interface SuggestResponse {
  suggestions: string[];
}

function normalizeListField(value: unknown, separator: RegExp): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value
      .split(separator)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizePlace(place: PlaceRecommendation): PlaceRecommendation {
  return {
    ...place,
    categories: normalizeListField(place.categories as unknown, /[,;]+/),
    photos: normalizeListField(place.photos as unknown, /\s+/),
    pros: normalizeListField(place.pros as unknown, /\n+/),
    cons: normalizeListField(place.cons as unknown, /\n+/),
  };
}

export const discoverService = {
  suggest: async (q: string, limit = 5, signal?: AbortSignal): Promise<string[]> => {
    const res = await api.get<SuggestResponse>("/search/suggest", {
      params: { q, limit },
      signal,
    });
    return res.data.suggestions;
  },

  getPopular: async (limit = 6): Promise<PlaceRecommendation[]> => {
    const safeLimit = Math.min(Math.max(1, limit), 12);
    const res = await api.get<{ places: PlaceRecommendation[] }>("/search/popular", {
      params: { limit: safeLimit },
    });
    return (res.data.places ?? []).map(normalizePlace);
  },
};
