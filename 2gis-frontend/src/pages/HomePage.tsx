import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Compass,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { useHistory } from "@/hooks/useHistory";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { useAuth } from "@/features/auth/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { discoverService } from "@/services/discoverService";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PlaceRecommendation } from "@/types/api";

export function HomePage() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [popularPlaces, setPopularPlaces] = useState<PlaceRecommendation[]>([]);
  const navigate = useNavigate();
  const { data: history } = useHistory();
  const { user } = useAuth();
  const { t } = useLanguage();
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const suggestTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestController = useRef<AbortController | null>(null);

  const categories = [
    { label: t.home.catLabels.restaurants, count: "240+", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80" },
    { label: t.home.catLabels.cafes, count: "180+", image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=700&q=80" },
    { label: t.home.catLabels.bars, count: "95+", image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=700&q=80" },
    { label: t.home.catLabels.fastfood, count: "150+", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80" },
    { label: t.home.catLabels.bakeries, count: "70+", image: "https://images.unsplash.com/photo-1559553156-2e97137af16f?auto=format&fit=crop&w=700&q=80" },
    { label: t.home.catLabels.healthy, count: "45+", image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=700&q=80" },
  ];

  useEffect(() => {
    discoverService.getPopular(6).then(setPopularPlaces).catch(() => setPopularPlaces([]));
  }, []);

  useEffect(() => {
    if (suggestTimeout.current) clearTimeout(suggestTimeout.current);
    suggestController.current?.abort();
    suggestController.current = null;
    if (query.trim().length < 2) {
      return;
    }

    suggestTimeout.current = setTimeout(async () => {
      const controller = new AbortController();
      suggestController.current = controller;
      try {
        const results = await discoverService.suggest(query.trim(), 5, controller.signal);
        if (!controller.signal.aborted) {
          setSuggestions(results);
          setShowSuggestions(results.length > 0);
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      }
    }, 220);

    return () => {
      if (suggestTimeout.current) clearTimeout(suggestTimeout.current);
      suggestController.current?.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSearch(nextQuery?: string) {
    const fallbackQuery = t.home.placeholder.replace(/\.{2,}$/, "").trim();
    const finalQuery = (nextQuery ?? query).trim() || fallbackQuery;
    if (!finalQuery) return;
    setShowSuggestions(false);
    navigate(`/chat?q=${encodeURIComponent(finalQuery)}`);
  }

  const recentSearches = history?.slice(0, 5) ?? [];
  const featuredPlace = popularPlaces[0];

  return (
    <div className="min-h-full bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[hsl(var(--border))] bg-[hsl(var(--card)/0.88)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] md:hidden">
              <MapPin className="h-3.5 w-3.5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight">City Guide AI</span>
              <Badge variant="primary" className="hidden sm:inline-flex">
                2GIS Live
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />
            {user ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate("/profile")}
                className="hidden sm:inline-flex gap-2"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded bg-[hsl(var(--secondary))] text-[11px] font-semibold">
                  {user.full_name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.full_name}</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => navigate("/chat")}
                className="hidden sm:inline-flex"
              >
                <span>{t.home.navStart}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-12">
        {/* Hero Search & Workspace Overview */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="space-y-3">
              <Badge variant="primary" className="gap-1.5 px-2.5 py-1 text-xs">
                <Sparkles className="h-3 w-3" />
                {t.home.badge}
              </Badge>

              <h1 className="text-3xl font-bold tracking-tight text-[hsl(var(--foreground))] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
                {t.home.heroTitle1}
                <span className="text-[hsl(var(--primary))]">{t.home.heroTitle2}</span>
                {t.home.heroTitle3}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[hsl(var(--muted-foreground))] sm:text-base">
                {t.home.heroSubtitle}
              </p>
            </div>

            {/* Command Search Input */}
            <div className="relative max-w-2xl" ref={searchWrapRef}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearch();
                }}
                className="flex items-center gap-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-1.5 shadow-sm transition-shadow focus-within:border-[hsl(var(--primary))] focus-within:ring-2 focus-within:ring-[hsl(var(--primary)/0.15)]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))]">
                  <Search className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    const nextValue = e.target.value;
                    setQuery(nextValue);
                    if (nextValue.trim().length < 2) {
                      setSuggestions([]);
                      setShowSuggestions(false);
                    }
                  }}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  placeholder={t.home.placeholder}
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-[hsl(var(--foreground))] outline-none placeholder:text-[hsl(var(--muted-foreground)/0.75)]"
                />
                <Button type="submit" variant="primary" size="md" className="shrink-0">
                  <span>{t.home.searchBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </form>

              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.12 }}
                    className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-lg"
                  >
                    <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-3.5 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                        Подсказки
                      </p>
                    </div>
                    <div className="divide-y divide-[hsl(var(--border))]">
                      {suggestions.map((item, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setQuery(item);
                            handleSearch(item);
                          }}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))] cursor-pointer"
                        >
                          <Search className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--primary))]" />
                          <span className="truncate">{item}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Prompts */}
            <div className="flex flex-wrap items-center gap-2">
              {t.home.popularPrompts.slice(0, 3).map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  onClick={() => handleSearch(promptText)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1.5 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:border-[hsl(var(--primary)/0.5)] hover:bg-[hsl(var(--secondary))] cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                  <span>{promptText}</span>
                </button>
              ))}
            </div>

            {/* Platform Capabilities Strip */}
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
              <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3.5">
                <p className="text-lg font-semibold tracking-tight text-[hsl(var(--primary))] tabular-nums">
                  {t.home.stats1Val}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[hsl(var(--foreground))]">
                  {t.home.stats1Label}
                </p>
                <p className="mt-0.5 text-[11px] text-[hsl(var(--muted-foreground))]">
                  {t.home.stats1Sub}
                </p>
              </div>
              <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--foreground))]">
                  <Navigation className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                  <span>{t.home.stats2Title}</span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-[hsl(var(--foreground))]">
                  {t.home.stats2Sub}
                </p>
                <p className="mt-0.5 text-[11px] text-[hsl(var(--muted-foreground))]">
                  {t.home.ribbonRoutes}
                </p>
              </div>
              <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--foreground))]">
                  <Sparkles className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                  <span>{t.home.ribbonAI}</span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-[hsl(var(--foreground))]">
                  {t.home.ribbonReviews}
                </p>
                <p className="mt-0.5 text-[11px] text-[hsl(var(--muted-foreground))]">
                  {t.home.ribbon2GIS}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Featured Place / Live Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.06 }}
            className="lg:col-span-5"
          >
            <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-sm">
              <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-[hsl(var(--foreground))]">
                    {t.home.topPickTag}
                  </span>
                </div>
                <Link
                  to="/chat"
                  className="text-xs font-medium text-[hsl(var(--primary))] hover:underline"
                >
                  {t.home.viewAll}
                </Link>
              </div>

              <div className="p-4 space-y-4">
                <div className="relative h-52 overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))]">
                  <img
                    src={
                      featuredPlace?.photos?.[0] ||
                      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80"
                    }
                    alt={featuredPlace?.name || "Astana dining"}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-white/80">
                        {featuredPlace?.categories[0] || "Астана · 2GIS"}
                      </p>
                      <h2 className="truncate text-base font-semibold">
                        {featuredPlace?.name || t.home.aboutTitle}
                      </h2>
                    </div>
                    {featuredPlace?.rating && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-xs font-semibold backdrop-blur-sm">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {featuredPlace.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>

                {featuredPlace && (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[hsl(var(--foreground))]">
                        {featuredPlace.address || t.home.topPickAll}
                      </p>
                      {featuredPlace.reason && (
                        <p className="truncate text-[11px] text-[hsl(var(--muted-foreground))]">
                          {featuredPlace.reason}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => handleSearch(featuredPlace.name)}
                    >
                      Открыть
                    </Button>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {categories.slice(0, 4).map((cat) => (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => handleSearch(`${cat.label} Астана`)}
                      className="rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.6)] px-2.5 py-1 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:border-[hsl(var(--primary)/0.5)] hover:text-[hsl(var(--primary))] cursor-pointer"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                <Clock className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                {t.home.recentTitle}
              </h2>
              <Link
                to="/history"
                className="text-xs font-medium text-[hsl(var(--primary))] hover:underline"
              >
                {t.home.recentHistory}
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSearch(item.query)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1.5 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:border-[hsl(var(--primary)/0.5)] hover:bg-[hsl(var(--secondary))] cursor-pointer"
                >
                  <Search className="h-3 w-3 text-[hsl(var(--muted-foreground))]" />
                  <span className="max-w-[220px] truncate">{item.query}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Categories */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--primary))]">
                {t.home.catTag}
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[hsl(var(--foreground))] sm:text-2xl">
                {t.home.catTitle}
              </h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigate("/chat")}
              className="hidden sm:inline-flex"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => handleSearch(`${cat.label} Астана`)}
                className="group overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[hsl(var(--primary)/0.5)] hover:shadow-sm cursor-pointer"
              >
                <div className="relative h-28 overflow-hidden bg-[hsl(var(--secondary))]">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <span className="absolute right-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    {cat.count}
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="truncate text-sm font-semibold text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))] transition-colors">
                    {cat.label}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Popular Places */}
        {popularPlaces.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--primary))]">
                  {t.home.topPickTag}
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[hsl(var(--foreground))] sm:text-2xl">
                  {t.home.topPickTitle}
                </h2>
              </div>
              <Link
                to="/chat?q=%D0%BF%D0%BE%D0%BF%D1%83%D0%BB%D1%8F%D1%80%D0%BD%D1%8B%D0%B5%20%D0%BC%D0%B5%D1%81%D1%82%D0%B0%20%D0%90%D1%81%D1%82%D0%B0%D0%BD%D0%B0"
                className="inline-flex items-center gap-1 text-xs font-medium text-[hsl(var(--primary))] hover:underline"
              >
                <span>{t.home.topPickAll}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {popularPlaces.slice(0, 6).map((place) => (
                <button
                  key={place.place_id}
                  type="button"
                  onClick={() => handleSearch(place.name)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[hsl(var(--primary)/0.5)] hover:shadow-sm cursor-pointer"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-[hsl(var(--secondary))]">
                    {place.photos && place.photos[0] ? (
                      <img
                        src={place.photos[0]}
                        alt={place.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <UtensilsCrossed className="h-6 w-6 text-[hsl(var(--muted-foreground))]" />
                      </div>
                    )}
                    {place.rating && (
                      <div className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-[hsl(var(--card)/0.92)] px-2 py-0.5 text-xs font-semibold text-[hsl(var(--foreground))] shadow-xs backdrop-blur-xs">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {place.rating.toFixed(1)}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                    <div>
                      <p className="text-[11px] font-medium text-[hsl(var(--primary))]">
                        {place.categories[0] || "Заведение"}
                      </p>
                      <h3 className="mt-0.5 line-clamp-1 text-base font-semibold text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))] transition-colors">
                        {place.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                        {place.reason || place.address || t.home.aboutDesc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[hsl(var(--border))] pt-2.5 text-xs text-[hsl(var(--muted-foreground))]">
                      <span className="truncate pr-2">{place.address || "Астана"}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[hsl(var(--primary))]">
                        <span>{t.home.searchBtn}</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
