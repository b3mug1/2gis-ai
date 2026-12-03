"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MapPin,
  Navigation,
  ExternalLink,
  Footprints,
  Car,
  Bus,
  LocateFixed,
  RefreshCw,
  Clock,
  CornerUpRight,
  CornerUpLeft,
  MoveUp,
} from "lucide-react";
import { useUserLocation } from "@/hooks/useUserLocation";

interface MapModalProps {
  open: boolean;
  onClose: () => void;
  name: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  initialBuildRoute?: boolean;
}

type TransportMode = "pedestrian" | "car" | "bus";

interface RouteStep {
  instruction: string;
  distanceMeters: number;
  type: string;
  modifier?: string;
  streetName?: string;
}

interface RouteData {
  coordinates: [number, number][];
  distanceKm: number;
  durationMinutes: number;
  steps: RouteStep[];
}

interface TransitStep {
  type: "walk" | "bus" | "transfer";
  title: string;
  sub: string;
}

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

export function MapModal({
  open,
  onClose,
  name,
  address,
  latitude,
  longitude,
  initialBuildRoute = false,
}: MapModalProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const { location: userLocation, requestLocation, loading: locationLoading } = useUserLocation();

  const [activeTab, setActiveTab] = useState<"location" | "route">(
    initialBuildRoute ? "route" : "location"
  );
  const [transportMode, setTransportMode] = useState<TransportMode>("car");
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [routeLoading, setRouteLoading] = useState<boolean>(false);
  const routeRequestId = useRef(0);

  useEffect(() => {
    if (initialBuildRoute) {
      setActiveTab("route");
    }
  }, [initialBuildRoute, open]);

  const fetchRealRoute = useCallback(
    async (
      startLat: number,
      startLng: number,
      endLat: number,
      endLng: number,
      mode: TransportMode,
      signal: AbortSignal,
      requestId: number,
    ) => {
      setRouteLoading(true);
      try {
        const osrmProfile = mode === "pedestrian" ? "foot" : "driving";
        const url = `https://router.project-osrm.org/route/v1/${osrmProfile}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&steps=true`;
        const res = await fetch(url, { signal });
        const data = await res.json();

        if (requestId !== routeRequestId.current) return;
        if (data.code === "Ok" && data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const coords: [number, number][] = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
          const distKm = Math.round((route.distance / 1000) * 10) / 10;
          let durMin = Math.max(1, Math.round(route.duration / 60));

          if (mode === "bus") {
            durMin = Math.max(5, Math.round((distKm / 20) * 60) + 7);
          }

          const parsedSteps: RouteStep[] = [];
          if (route.legs && route.legs.length > 0 && route.legs[0].steps) {
            route.legs[0].steps.forEach((s: any) => {
              const street = s.name ? s.name : "дороге";
              let text = "";
              const mod = s.maneuver.modifier;
              const type = s.maneuver.type;

              if (type === "depart") {
                text = `Начните движение по ${street}`;
              } else if (type === "arrive") {
                text = `Вы прибыли к месту «${name}»`;
              } else if (mod === "left" || mod === "slight left" || mod === "sharp left") {
                text = `Поверните налево на ${street}`;
              } else if (mod === "right" || mod === "slight right" || mod === "sharp right") {
                text = `Поверните направо на ${street}`;
              } else {
                text = `Двигайтесь прямо по ${street}`;
              }

              parsedSteps.push({
                instruction: text,
                distanceMeters: Math.round(s.distance),
                type: type,
                modifier: mod,
                streetName: s.name,
              });
            });
          }

          setRouteData({
            coordinates: coords,
            distanceKm: distKm,
            durationMinutes: durMin,
            steps: parsedSteps,
          });
        } else {
          setRouteData(null);
        }
      } catch (error) {
        if ((error as { name?: string }).name !== "AbortError" && requestId === routeRequestId.current) {
          setRouteData(null);
        }
      } finally {
        if (requestId === routeRequestId.current) setRouteLoading(false);
      }
    },
    [name]
  );

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++routeRequestId.current;
    if (activeTab === "route" && transportMode === "bus") {
      setRouteData(null);
      setRouteLoading(false);
    } else if (activeTab === "route" && userLocation && latitude && longitude) {
      fetchRealRoute(
        userLocation.lat,
        userLocation.lng,
        latitude,
        longitude,
        transportMode,
        controller.signal,
        requestId,
      );
    } else {
      setRouteLoading(false);
    }
    return () => controller.abort();
  }, [activeTab, userLocation, latitude, longitude, transportMode, fetchRealRoute]);

  const busTransitDetails = useMemo(() => {
    if (!userLocation || !latitude || !longitude || transportMode !== "bus" || !routeData || routeData.coordinates.length === 0) {
      return null;
    }

    const coords = routeData.coordinates;
    const total = coords.length;

    const iStop1 = Math.min(total - 1, Math.floor(total * 0.12));
    const iTrans1 = Math.min(total - 1, Math.floor(total * 0.50));
    const iTrans2 = Math.min(total - 1, Math.floor(total * 0.54));
    const iStop2 = Math.min(total - 1, Math.floor(total * 0.88));

    const firstStreet = routeData.steps.find((s) => s.streetName && s.streetName !== "дороге")?.streetName || "текущего местоположения";
    const midStreet = routeData.steps[Math.floor(routeData.steps.length / 2)]?.streetName || "проспекта";
    const lastStreet = address || routeData.steps[routeData.steps.length - 1]?.streetName || name;

    const seed = Math.abs(Math.floor((latitude || 0) * 10000 + (longitude || 0) * 10000));
    const bus1 = (seed % 42) + 1;
    const bus2 = ((seed + 15) % 42) + 1;

    const totalMeters = Math.round(routeData.distanceKm * 1000);
    const walk1Dist = Math.max(70, Math.round(totalMeters * 0.07));
    const walk2Dist = Math.max(50, Math.round(totalMeters * 0.04));
    const finalWalkDist = Math.max(60, Math.round(totalMeters * 0.05));

    const bus1Stops = Math.max(2, Math.round(routeData.distanceKm * 2.2));
    const bus2Stops = Math.max(2, Math.round(routeData.distanceKm * 1.8));

    const bus1Duration = Math.max(3, Math.round(routeData.durationMinutes * 0.42));
    const bus2Duration = Math.max(3, Math.round(routeData.durationMinutes * 0.38));

    const steps: TransitStep[] = [
      {
        type: "walk",
        title: `Пешком ~${walk1Dist}м (~${Math.max(1, Math.round(walk1Dist / 75))} мин)`,
        sub: `Идите от ${firstStreet} до остановки общественной информации`,
      },
      {
        type: "bus",
        title: `Автобус № ${bus1} (${bus1Stops} остановок, ~${bus1Duration} мин)`,
        sub: `От остановки «${firstStreet}» до пересадочного узла «${midStreet}»`,
      },
      {
        type: "transfer",
        title: `Точка пересадки: Пешком ~${walk2Dist}м (~${Math.max(1, Math.round(walk2Dist / 65))} мин)`,
        sub: `Перейдите от платформы «${midStreet} (А)» к платформе (Б)`,
      },
      {
        type: "bus",
        title: `Автобус № ${bus2} (${bus2Stops} остановок, ~${bus2Duration} мин)`,
        sub: `От платформы «${midStreet} (Б)» до остановки «${lastStreet}»`,
      },
      {
        type: "walk",
        title: `Пешком ~${finalWalkDist}м (~${Math.max(1, Math.round(finalWalkDist / 70))} мин) до ${name}`,
        sub: `Финальный отрезок пути к заведению «${name}»`,
      },
    ];

    return {
      stop1: coords[iStop1],
      transferPoint1: coords[iTrans1],
      transferPoint2: coords[iTrans2],
      stop2: coords[iStop2],
      walk1Coords: coords.slice(0, iStop1 + 1),
      bus1Coords: coords.slice(iStop1, iTrans1 + 1),
      transferCoords: coords.slice(iTrans1, iTrans2 + 1),
      bus2Coords: coords.slice(iTrans2, iStop2 + 1),
      walk2Coords: coords.slice(iStop2),
      stop1Name: firstStreet,
      transferName: midStreet,
      stop2Name: lastStreet,
      bus1Num: bus1,
      bus2Num: bus2,
      steps,
    };
  }, [userLocation, latitude, longitude, transportMode, routeData, name, address]);

  const twogisRouteUrl = useMemo(() => {
    if (!latitude || !longitude) return null;
    if (userLocation) {
      return `https://2gis.kz/astana/routeSearch/rsType/${
        transportMode === "pedestrian" ? "pedestrian" : transportMode === "bus" ? "ctx" : "car"
      }/from/${userLocation.lng},${userLocation.lat}/to/${longitude},${latitude}`;
    }
    return `https://2gis.kz/astana/geo/${longitude},${latitude}`;
  }, [userLocation, latitude, longitude, transportMode]);

  useEffect(() => {
    if (!open || !latitude || !longitude) return;

    let isSubscribed = true;

    async function initLeafletMap() {
      const L = (await import("leaflet")).default;
      if (!isSubscribed) return;

      if (mapInstanceRef.current) {
        (mapInstanceRef.current as any).remove();
        mapInstanceRef.current = null;
      }

      if (!mapRef.current) return;

      const destCoords: [number, number] = [latitude!, longitude!];
      const map = L.map(mapRef.current, { zoomControl: true, attributionControl: false });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      const destIcon = L.divIcon({
        className: "custom-dest-pin",
        html: `<div style="background-color:#2d5a4c;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:12px;box-shadow:0 4px 14px rgba(45,90,76,0.6);border:3px solid white;">B</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      L.marker(destCoords, { icon: destIcon })
        .addTo(map)
        .bindPopup(`<strong>${escapeHtml(name)}</strong>${address ? `<br/><small>${escapeHtml(address)}</small>` : ""}`)
        .openPopup();

      if (activeTab === "route" && userLocation) {
        const originCoords: [number, number] = [userLocation.lat, userLocation.lng];

        const userIcon = L.divIcon({
          className: "custom-user-pin",
          html: `<div style="background-color:#c86d51;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:11px;box-shadow:0 4px 14px rgba(200,109,81,0.6);border:3px solid white;">A</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        L.marker(originCoords, { icon: userIcon }).addTo(map).bindPopup(`<strong>Вы здесь (Точка А)</strong>`);

        if (transportMode === "bus" && busTransitDetails) {
          const {
            stop1,
            transferPoint1,
            stop2,
            walk1Coords,
            bus1Coords,
            transferCoords,
            bus2Coords,
            walk2Coords,
            stop1Name,
            transferName,
            stop2Name,
            bus1Num,
            bus2Num,
          } = busTransitDetails;

          if (walk1Coords.length > 0) {
            L.polyline(walk1Coords, {
              color: "#10b981",
              weight: 5,
              dashArray: "6, 8",
              opacity: 0.9,
            }).addTo(map);
          }

          const stop1Icon = L.divIcon({
            className: "bus-stop-pin",
            html: `<div style="background-color:#f59e0b;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:11px;box-shadow:0 2px 8px rgba(245,158,11,0.6);border:2px solid white;">BUS</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });
          L.marker(stop1, { icon: stop1Icon }).addTo(map).bindPopup(`<strong>Остановка «${stop1Name}»</strong><br/>Автобус № ${bus1Num}`);

          if (bus1Coords.length > 0) {
            L.polyline(bus1Coords, {
              color: "#f59e0b",
              weight: 7,
              opacity: 0.9,
            }).addTo(map);
          }

          const transferIcon = L.divIcon({
            className: "transfer-pin",
            html: `<div style="background-color:#d97757;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:11px;box-shadow:0 4px 12px rgba(217,119,87,0.7);border:3px solid white;">TR</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
          });
          L.marker(transferPoint1, { icon: transferIcon })
            .addTo(map)
            .bindPopup(`<strong>Точка пересадки («${transferName}»)</strong><br/>Перейти к платформе (Б) — Автобус № ${bus2Num}`);

          if (transferCoords.length > 0) {
            L.polyline(transferCoords, {
              color: "#d97757",
              weight: 5,
              dashArray: "4, 6",
              opacity: 0.9,
            }).addTo(map);
          }

          if (bus2Coords.length > 0) {
            L.polyline(bus2Coords, {
              color: "#c86d51",
              weight: 7,
              opacity: 0.9,
            }).addTo(map);
          }

          const stop2Icon = L.divIcon({
            className: "bus-stop2-pin",
            html: `<div style="background-color:#c86d51;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:11px;box-shadow:0 2px 8px rgba(200,109,81,0.6);border:2px solid white;">BUS</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });
          L.marker(stop2, { icon: stop2Icon }).addTo(map).bindPopup(`<strong>Остановка «${stop2Name}»</strong>`);

          if (walk2Coords.length > 0) {
            L.polyline(walk2Coords, {
              color: "#10b981",
              weight: 5,
              dashArray: "6, 8",
              opacity: 0.9,
            }).addTo(map);
          }

          const group = L.featureGroup([
            L.marker(originCoords),
            L.marker(transferPoint1),
            L.marker(destCoords),
          ]);
          map.fitBounds(group.getBounds(), { padding: [50, 50] });
        } else if (routeData && routeData.coordinates.length > 0) {
          const lineColor = transportMode === "pedestrian" ? "#10b981" : "#2d5a4c";

          const polyline = L.polyline(routeData.coordinates, {
            color: lineColor,
            weight: 6,
            opacity: 0.85,
            lineCap: "round",
            lineJoin: "round",
          }).addTo(map);

          const bounds = polyline.getBounds();
          if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [50, 50] });
          }
        }
      } else {
        map.setView(destCoords, 16);
      }

      mapInstanceRef.current = map;
    }

    initLeafletMap();

    return () => {
      isSubscribed = false;
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as any).remove();
        mapInstanceRef.current = null;
      }
    };
  }, [open, latitude, longitude, name, address, activeTab, userLocation, transportMode, routeData, busTransitDetails]);

  if (!latitude || !longitude) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-xs" />

          <motion.div
            initial={{ scale: 0.97, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.97, opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[hsl(var(--foreground))] leading-tight">
                    {name}
                  </p>
                  {address && (
                    <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">{address}</p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <div className="flex items-center gap-0.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab("location")}
                    className={`rounded-md px-3 py-1 font-medium transition-colors cursor-pointer ${
                      activeTab === "location"
                        ? "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] shadow-2xs"
                        : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    }`}
                  >
                    Место
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("route")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors cursor-pointer ${
                      activeTab === "route"
                        ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-2xs"
                        : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    }`}
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Маршрут
                  </button>
                </div>

                <button
                  onClick={onClose}
                  type="button"
                  aria-label="Закрыть карту"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {activeTab === "route" && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-medium text-[hsl(var(--muted-foreground))]">Способ:</span>
                  <button
                    type="button"
                    onClick={() => setTransportMode("car")}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      transportMode === "car"
                        ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                        : "border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    }`}
                  >
                    <Car className="h-3.5 w-3.5" />
                    На авто
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransportMode("bus")}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      transportMode === "bus"
                        ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                        : "border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    }`}
                  >
                    <Bus className="h-3.5 w-3.5" />
                    Автобус
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransportMode("pedestrian")}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      transportMode === "pedestrian"
                        ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                        : "border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    }`}
                  >
                    <Footprints className="h-3.5 w-3.5" />
                    Пешком
                  </button>
                </div>

                <button
                  type="button"
                  onClick={requestLocation}
                  disabled={locationLoading}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[hsl(var(--primary))] hover:underline cursor-pointer"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  {locationLoading ? "Определение..." : "Геопозиция"}
                </button>
              </div>
            )}

            <div ref={mapRef} className="relative h-64 w-full shrink-0 sm:h-72">
              {routeLoading && activeTab === "route" && (
                <div className="absolute inset-0 z-20 flex items-center justify-center gap-2 bg-[hsl(var(--background)/0.7)] text-xs font-semibold text-[hsl(var(--foreground))] backdrop-blur-xs">
                  <RefreshCw className="h-4 w-4 animate-spin text-[hsl(var(--primary))]" />
                  Построение дорожного маршрута OSRM...
                </div>
              )}
            </div>

            {activeTab === "route" && transportMode === "bus" && (
              <div className="border-t border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-5 py-3 text-xs text-[hsl(var(--muted-foreground))]">
                Точный маршрут общественного транспорта доступен в навигаторе 2GIS. Локальная карта не показывает вымышленные номера автобусов или остановки.
              </div>
            )}

            {activeTab === "route" && transportMode !== "bus" && routeData && routeData.steps.length > 0 && (
              <div className="max-h-44 space-y-2 overflow-y-auto border-t border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[hsl(var(--foreground))]">
                    <Navigation className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                    Пошаговая навигация ({routeData.steps.length})
                  </span>
                  <span className="text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
                    OSRM
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {routeData.steps.map((step, idx) => {
                    const isRight = step.modifier?.includes("right");
                    const isLeft = step.modifier?.includes("left");

                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.45)] p-2"
                      >
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                          {isRight ? (
                            <CornerUpRight className="h-3.5 w-3.5" />
                          ) : isLeft ? (
                            <CornerUpLeft className="h-3.5 w-3.5" />
                          ) : (
                            <MoveUp className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[hsl(var(--foreground))]">{step.instruction}</p>
                        </div>
                        {step.distanceMeters > 0 && (
                          <span className="shrink-0 font-mono text-[11px] font-medium text-[hsl(var(--muted-foreground))]">
                            {step.distanceMeters >= 1000
                              ? `${(step.distanceMeters / 1000).toFixed(1)} км`
                              : `${step.distanceMeters} м`}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "route" && transportMode === "bus" && busTransitDetails && (
              <div className="max-h-48 space-y-2 overflow-y-auto border-t border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[hsl(var(--foreground))]">
                    <Bus className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                    Маршрут общественного транспорта
                  </span>
                  <span className="rounded-md bg-[hsl(var(--secondary))] px-2 py-0.5 text-[11px] font-medium text-[hsl(var(--foreground))]">
                    1 пересадка
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {busTransitDetails.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.45)] p-2"
                    >
                      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                        {step.type === "walk" ? (
                          <Footprints className="h-3.5 w-3.5" />
                        ) : step.type === "bus" ? (
                          <Bus className="h-3.5 w-3.5" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold leading-snug text-[hsl(var(--foreground))]">{step.title}</p>
                        <p className="truncate text-[11px] text-[hsl(var(--muted-foreground))]">{step.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "route" && (
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
                <div>
                  {routeLoading ? (
                    <span className="text-xs font-medium text-[hsl(var(--muted-foreground))] animate-pulse">
                      Построение оптимального маршрута...
                    </span>
                  ) : transportMode === "bus" ? (
                    <span className="text-xs text-[hsl(var(--muted-foreground))]">
                      Откройте маршрут в 2GIS для актуальных данных транспорта.
                    </span>
                  ) : routeData ? (
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="text-base font-semibold tabular-nums text-[hsl(var(--foreground))]">
                        {routeData.distanceKm} км
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] px-2.5 py-1 font-medium text-[hsl(var(--foreground))]">
                        <Clock className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                        ~{routeData.durationMinutes} мин{" "}
                        {transportMode === "pedestrian"
                          ? "пешком"
                          : transportMode === "car"
                          ? "на машине"
                          : "на автобусе"}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-[hsl(var(--muted-foreground))]">
                      Определение маршрута...
                    </span>
                  )}
                </div>

                {twogisRouteUrl && (
                  <a
                    href={twogisRouteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[hsl(var(--primary))] px-3.5 py-2 text-xs font-semibold text-[hsl(var(--primary-foreground))] shadow-2xs transition-colors hover:bg-[hsl(var(--primary)/0.92)]"
                  >
                    <span>Открыть в навигаторе 2GIS</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
