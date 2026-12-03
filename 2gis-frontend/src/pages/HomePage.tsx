import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  Clock3,
  History,
  LoaderCircle,
  MapPin,
  Search,
  Star,
  UserRound,
} from "lucide-react";
import { useHistory } from "@/hooks/useHistory";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { useAuth } from "@/features/auth/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { discoverService } from "@/services/discoverService";
import type { PlaceRecommendation } from "@/types/api";

export function HomePage() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [popularPlaces, setPopularPlaces] = useState<PlaceRecommendation[]>([]);
  const navigate = useNavigate();
  const { data: history } = useHistory();
  const { user } = useAuth();
  const { t } = useLanguage();
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLTextAreaElement>(null);
  const suggestTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestController = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    discoverService
      .getPopular(4)
      .then((places) => {
        if (active) setPopularPlaces(places);
      })
      .catch(() => {
        if (active) setPopularPlaces([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (suggestTimeout.current) clearTimeout(suggestTimeout.current);
    suggestController.current?.abort();
    suggestController.current = null;
    if (query.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setIsSuggesting(false);
      return;
    }

    setIsSuggesting(true);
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
      } finally {
        if (!controller.signal.aborted) setIsSuggesting(false);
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

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleSearch();
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSearch();
    }
  }

  const recentSearches = history?.slice(0, 4) ?? [];

  return (
    <div className="city-home min-h-dvh bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      <header className="city-topbar sticky top-0 z-30 border-b border-[hsl(var(--border))] bg-[hsl(var(--card)/0.9)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="QalaMap — главная">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-white">
              <MapPin className="h-4 w-4" />
            </span>
            <span className="city-brand-text truncate text-sm font-semibold tracking-tight">QalaMap <span className="hidden font-normal text-[hsl(var(--muted-foreground))] sm:inline">Astana</span></span>
          </Link>

          <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Основная навигация">
            <Link to="/history" className="city-nav-link" aria-label={t.sidebar.history} title={t.sidebar.history}>
              <History className="h-4 w-4" /><span>{t.sidebar.history}</span>
            </Link>
            <Link to="/favorites" className="city-nav-link" aria-label={t.sidebar.favorites} title={t.sidebar.favorites}>
              <Bookmark className="h-4 w-4" /><span>{t.sidebar.favorites}</span>
            </Link>
            <ThemeSwitcher className="ml-1 border-transparent bg-transparent" />
            <Link
              to={user ? "/profile" : "/login"}
              className="city-icon-link ml-1"
              aria-label={user ? t.sidebar.profile : t.login.signIn}
              title={user ? user.full_name : t.login.signIn}
            >
              {user ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsl(var(--secondary))] text-xs font-semibold text-[hsl(var(--foreground))]">
                  {user.full_name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <UserRound className="h-4 w-4" />
              )}
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <section className="city-hero flex min-h-[min(720px,calc(100dvh-56px))] flex-col items-center justify-center py-16 text-center sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[760px]"
          >
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-[hsl(var(--muted-foreground))]">
              <MapPin className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
              ASTANA <span className="font-normal opacity-50">/</span> 2GIS
            </p>
            <h1 className="max-w-[700px] text-balance text-[clamp(2.35rem,6vw,4.4rem)] font-semibold leading-[1.06] tracking-[-0.055em]">
              {t.chat.emptyTitle}
            </h1>
            <p className="mx-auto mt-5 max-w-[540px] text-pretty text-base leading-7 text-[hsl(var(--muted-foreground))] sm:text-lg">
              {t.chat.emptySub}
            </p>

            <div className="relative mx-auto mt-9 max-w-[720px] text-left" ref={searchWrapRef}>
              <form
                onSubmit={onSubmit}
                className="city-searchbox group rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-2 transition-[border-color,box-shadow] duration-200 focus-within:border-[hsl(var(--primary)/0.55)] focus-within:ring-4 focus-within:ring-[hsl(var(--primary)/0.08)]"
              >
                <label htmlFor="city-search" className="sr-only">{t.chat.placeholder}</label>
                <div className="flex items-end gap-2 sm:gap-3">
                  <Search className="mb-3 ml-2 h-5 w-5 shrink-0 text-[hsl(var(--muted-foreground))]" aria-hidden="true" />
                  <textarea
                    ref={searchInputRef}
                    id="city-search"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      event.currentTarget.style.height = "auto";
                      event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 132)}px`;
                    }}
                    onKeyDown={onSearchKeyDown}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    placeholder={t.home.placeholder}
                    rows={1}
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions}
                    aria-controls="city-search-suggestions"
                    className="min-h-11 max-h-32 min-w-0 flex-1 resize-y bg-transparent px-1 py-2.5 text-[15px] leading-6 text-[hsl(var(--foreground))] outline-none placeholder:text-[hsl(var(--muted-foreground)/0.8)]"
                  />
                  <button type="submit" className="city-search-submit" aria-label={t.home.searchBtn}>
                    <span className="hidden sm:inline">{t.home.searchBtn}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-1 flex items-center justify-between border-t border-[hsl(var(--border)/0.7)] px-2 pt-2 text-[11px] text-[hsl(var(--muted-foreground))]">
                  <span>{t.chat.enterHelp}</span>
                  <span className="hidden sm:inline">{t.home.ribbon2GIS}</span>
                </div>
              </form>

              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div
                    id="city-search-suggestions"
                    role="listbox"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-xl"
                  >
                    {suggestions.map((item, index) => (
                      <button
                        key={`${item}-${index}`}
                        type="button"
                        role="option"
                        aria-selected="false"
                        onClick={() => {
                          setQuery(item);
                          handleSearch(item);
                        }}
                        className="flex min-h-11 w-full items-center gap-3 border-b border-[hsl(var(--border)/0.7)] px-4 text-left text-sm transition-colors last:border-0 hover:bg-[hsl(var(--secondary))]"
                      >
                        <Search className="h-4 w-4 shrink-0 text-[hsl(var(--muted-foreground))]" />
                        <span className="truncate">{item}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="mt-2 min-h-5 text-center text-xs text-[hsl(var(--muted-foreground))]" aria-live="polite">
              {isSuggesting && <span className="inline-flex items-center gap-1.5"><LoaderCircle className="h-3.5 w-3.5 animate-spin" /> {t.home.suggestLoading}</span>}
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {t.home.popularPrompts.slice(0, 4).map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  onClick={() => handleSearch(promptText)}
                  className="city-prompt-chip"
                >
                  {promptText}
                </button>
              ))}
            </div>

            {recentSearches.length > 0 && (
              <div className="mx-auto mt-10 max-w-[680px] border-t border-[hsl(var(--border))] pt-5 text-left">
                <div className="mb-2 flex items-center justify-between">
                  <p className="inline-flex items-center gap-2 text-xs font-medium text-[hsl(var(--muted-foreground))]">
                    <Clock3 className="h-3.5 w-3.5" />{t.home.recentTitle}
                  </p>
                  <Link to="/history" className="text-xs font-medium text-[hsl(var(--primary))] hover:underline">
                    {t.home.recentHistory}
                  </Link>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1">
                  {recentSearches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSearch(item.query)}
                      className="max-w-full truncate py-1 text-sm text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--foreground))]"
                    >
                      {item.query}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </section>

        {popularPlaces.length > 0 && (
          <section className="mx-auto max-w-[900px] border-t border-[hsl(var(--border))] py-10 sm:py-12">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[hsl(var(--muted-foreground))]">Астана · 2GIS</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight">{t.home.popularNow}</h2>
              </div>
              <Link
                to={`/chat?q=${encodeURIComponent("Популярные места Астана")}`}
                className="inline-flex items-center gap-1 text-sm font-medium text-[hsl(var(--primary))] hover:underline"
              >
                {t.home.topPickAll}<ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="divide-y divide-[hsl(var(--border))]">
              {popularPlaces.map((place) => (
                <button
                  key={place.place_id}
                  type="button"
                  onClick={() => handleSearch(place.name)}
                  className="group flex w-full items-center gap-4 py-4 text-left"
                >
                  {place.photos?.[0] ? (
                    <img src={place.photos[0]} alt="" loading="lazy" className="h-14 w-16 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))]">
                      <MapPin className="h-5 w-5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold group-hover:text-[hsl(var(--primary))]">{place.name}</span>
                    <span className="mt-1 block truncate text-xs text-[hsl(var(--muted-foreground))]">{place.categories[0] || place.address}</span>
                  </span>
                  {place.rating != null && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{place.rating.toFixed(1)}
                    </span>
                  )}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[hsl(var(--muted-foreground))] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
