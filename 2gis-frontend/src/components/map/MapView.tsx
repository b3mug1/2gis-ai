"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { PlaceRecommendation } from "@/types/api";
import { MapModal } from "@/components/map/MapModal";

interface MapViewProps {
  places: PlaceRecommendation[];
  center?: { lat: number; lng: number };
  selectedPlaceId?: string | null;
  onSelectPlace?: (placeId: string) => void;
  active?: boolean;
}

declare global {
  interface Window {
    DG: {
      map: (el: HTMLElement, opts: Record<string, unknown>) => DGMap;
      marker: (coords: [number, number], opts?: Record<string, unknown>) => DGMarker;
      popup: (opts?: Record<string, unknown>) => DGPopup;
      latLngBounds: (bounds: [number, number][]) => DGBounds;
      featureGroup: (markers: DGMarker[]) => DGFeatureGroup;
      latLng: (lat: number, lng: number) => unknown;
    };
    __2gisBuildRoute?: (placeId: string) => void;
  }
}

interface DGMap {
  remove(): void;
  fitBounds(bounds: DGBounds | unknown, opts?: Record<string, unknown>): void;
  panTo?(coords: [number, number]): void;
}
interface DGMarker {
  addTo(map: DGMap): DGMarker;
  bindPopup(popup: DGPopup | string): DGMarker;
  openPopup(): DGMarker;
  on(event: string, fn: () => void): DGMarker;
}
interface DGPopup {
  setContent(html: string): DGPopup;
}
type DGBounds = object;
interface DGFeatureGroup {
  getBounds(): DGBounds;
}

const ASTANA_CENTER = { lat: 51.1801, lng: 71.4460 };

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character];
  });
}

export function MapView({ places, center, selectedPlaceId, onSelectPlace, active = true }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<DGMap | null>(null);
  const markersMapRef = useRef<Map<string, { marker: DGMarker; lat: number; lng: number }>>(new Map());
  const [selectedRoutePlace, setSelectedRoutePlace] = useState<PlaceRecommendation | null>(null);

  const handleBuildRoute = useCallback(
    (placeId: string) => {
      const found = places.find((p) => p.place_id === placeId);
      if (found) {
        setSelectedRoutePlace(found);
      }
    },
    [places]
  );

  useEffect(() => {
    if (!active) return;

    window.__2gisBuildRoute = handleBuildRoute;
    return () => {
      delete window.__2gisBuildRoute;
    };
  }, [active, handleBuildRoute]);

  useEffect(() => {
    if (!active) return;
    const markersById = markersMapRef.current;

    const apiKey =
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_TWOGIS_API_KEY) ||
      (typeof import.meta !== "undefined" && import.meta.env?.NEXT_PUBLIC_TWOGIS_API_KEY) ||
      "";
    const scriptId = "2gis-maps-script";

    function initMap() {
      if (!containerRef.current || !window.DG) return;
      if (typeof window.DG.map !== "function") {
        if (typeof (window.DG as unknown as { then?: (cb: () => void) => void }).then === "function") {
          (window.DG as unknown as { then: (cb: () => void) => void }).then(() => {
            if (typeof window.DG?.map === "function") initMap();
          });
        }
        return;
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markersById.clear();

      const validPlaces = places.filter((p) => p.latitude != null && p.longitude != null);
      const mapCenter =
        validPlaces.length > 0
          ? { lat: validPlaces[0].latitude!, lng: validPlaces[0].longitude! }
          : center ?? ASTANA_CENTER;

      const map = window.DG.map(containerRef.current, {
        center: [mapCenter.lat, mapCenter.lng],
        zoom: 13,
        zoomControl: true,
        fullscreenControl: false,
      });

      mapRef.current = map;

      const markers: DGMarker[] = [];

      validPlaces.forEach((place) => {
        const lat = place.latitude!;
        const lng = place.longitude!;

        const safeName = escapeHtml(place.name);
        const safeAddress = place.address ? escapeHtml(place.address) : "";
        const safePlaceId = escapeHtml(place.place_id);
        const popupContent = `
          <div style="font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;padding:10px 12px;min-width:210px;max-width:260px;">
            <div style="font-size:13px;font-weight:600;color:#111827;margin-bottom:2px;line-height:1.35;">${safeName}</div>
            ${safeAddress ? `<p style="font-size:11px;color:#64748B;margin:0 0 8px 0;line-height:1.35;">${safeAddress}</p>` : ""}
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid #E2E8F0;">
              ${place.rating ? `<span style="font-size:12px;font-weight:600;color:#111827;">★ ${place.rating.toFixed(1)}</span>` : "<span></span>"}
              <button
                onclick="window.__2gisBuildRoute && window.__2gisBuildRoute('${safePlaceId}')"
                style="background:#2563EB;color:#FFFFFF;border:none;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;"
              >
                Маршрут
              </button>
            </div>
          </div>
        `;

        const popup = window.DG.popup({ minWidth: 200 }).setContent(popupContent);
        const marker = window.DG.marker([lat, lng], { clickable: true })
          .addTo(map)
          .bindPopup(popup);

        marker.on("click", () => {
          marker.openPopup();
          onSelectPlace?.(place.place_id);
        });

        markersById.set(place.place_id, { marker, lat, lng });
        markers.push(marker);
      });

      if (markers.length > 0 && window.DG.featureGroup) {
        try {
          const group = window.DG.featureGroup(markers);
          map.fitBounds(group.getBounds(), { padding: [40, 40] });
        } catch {
          // ignore fitBounds error when single point or unmounted
        }
      }
    }

    const existingScript = document.getElementById(scriptId);
    let scriptElement: HTMLScriptElement | null = existingScript as HTMLScriptElement | null;
    if (!existingScript) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = `https://maps.api.2gis.ru/2.0/loader.js?pkg=full&skin=light${apiKey ? `&key=${apiKey}` : ""}`;
      script.onload = initMap;
      scriptElement = script;
      document.head.appendChild(script);
    } else if (window.DG) {
      initMap();
    } else {
      existingScript.addEventListener("load", initMap);
    }

    return () => {
      scriptElement?.removeEventListener("load", initMap);
      if (scriptElement?.onload === initMap) scriptElement.onload = null;
      mapRef.current?.remove();
      mapRef.current = null;
      markersById.clear();
    };
  }, [active, places, center, onSelectPlace]);

  // Pan & open popup when selectedPlaceId changes from list
  useEffect(() => {
    if (!selectedPlaceId || !mapRef.current) return;
    const entry = markersMapRef.current.get(selectedPlaceId);
    if (entry) {
      try {
        mapRef.current.panTo?.([entry.lat, entry.lng]);
        entry.marker.openPopup();
      } catch {
        // ignore if map not ready
      }
    }
  }, [selectedPlaceId]);

  return (
    <>
      <div className="relative h-full w-full overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--secondary))]">
        <div ref={containerRef} className="h-full w-full cursor-pointer" />
        {places.length === 0 && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.92)] px-3 py-2 text-xs font-medium text-[hsl(var(--muted-foreground))] shadow-xs backdrop-blur-sm">
            <span>Астана · Интерактивная карта 2GIS</span>
            <span className="text-[11px] font-semibold text-[hsl(var(--primary))]">Готова к поиску</span>
          </div>
        )}
      </div>

      {selectedRoutePlace && (
        <MapModal
          open={!!selectedRoutePlace}
          onClose={() => setSelectedRoutePlace(null)}
          name={selectedRoutePlace.name}
          address={selectedRoutePlace.address}
          latitude={selectedRoutePlace.latitude}
          longitude={selectedRoutePlace.longitude}
          initialBuildRoute={true}
        />
      )}
    </>
  );
}
