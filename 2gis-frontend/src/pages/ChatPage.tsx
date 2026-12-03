import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, History, Map as MapIcon, RotateCcw, SlidersHorizontal, Sparkles, Trophy, UserRound, X } from "lucide-react";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/context/LanguageContext";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ChatInput } from "@/components/chat/ChatInput";
import { FilterPanel, SearchFilters } from "@/components/chat/FilterPanel";
import { MapView } from "@/components/map/MapView";
import { PlaceComparisonModal } from "@/components/compare/PlaceComparisonModal";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { useAuth } from "@/features/auth/AuthContext";
import { searchService } from "@/services/searchService";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ChatMessage, ComparePlacesResponse, PlaceRecommendation, SearchResponse } from "@/types/api";

export function ChatPage() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [places, setPlaces] = useState<PlaceRecommendation[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"chat" | "map">("chat");
  const [isWideScreen, setIsWideScreen] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  );
  const [showFilters, setShowFilters] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    open_now: false,
    min_rating: 0,
    price_category: null,
    travel_mode: null,
    max_travel_time_min: null,
  });

  const [selectedComparePlaces, setSelectedComparePlaces] = useState<PlaceRecommendation[]>([]);
  const [comparisonModalOpen, setComparisonModalOpen] = useState(false);
  const [comparisonData, setComparisonData] = useState<ComparePlacesResponse | null>(null);
  const [isComparingLoading, setIsComparingLoading] = useState(false);

  const initialQuerySent = useRef(false);
  const lastQuery = useRef<string>("");
  const searchControllerRef = useRef<AbortController | null>(null);
  const searchRequestIdRef = useRef(0);
  const { language, t } = useLanguage();
  const { user } = useAuth();

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const handleChange = () => {
      setIsWideScreen(media.matches);
      if (media.matches) setMobileView("chat");
    };
    handleChange();
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  const handleToggleComparePlace = useCallback((place: PlaceRecommendation) => {
    setSelectedComparePlaces((prev) => {
      const exists = prev.some((p) => p.place_id === place.place_id);
      if (exists) {
        return prev.filter((p) => p.place_id !== place.place_id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, place];
    });
  }, []);

  const handleStartCompare = async () => {
    if (selectedComparePlaces.length < 2) return;
    setComparisonModalOpen(true);
    setIsComparingLoading(true);
    try {
      const res = await searchService.compare({
        place_ids: selectedComparePlaces.map((p) => p.place_id),
        places: selectedComparePlaces,
        user_query: lastQuery.current,
        locale: language,
      });
      setComparisonData(res);
    } catch {
      setComparisonData(null);
    } finally {
      setIsComparingLoading(false);
    }
  };

  const handleSend = useCallback(
    async (text: string, coords?: { latitude: number; longitude: number }) => {
      const requestId = ++searchRequestIdRef.current;
      searchControllerRef.current?.abort();
      const controller = new AbortController();
      searchControllerRef.current = controller;
      lastQuery.current = text;
      setIsSearching(true);

      const userMsg: ChatMessage = {
        id: uuidv4(),
        role: "user",
        content: text,
        timestamp: new Date(),
      };

      const aiMsgId = uuidv4();
      const aiMsg: ChatMessage = {
        id: aiMsgId,
        role: "assistant",
        content: "Анализируем запрос...",
        timestamp: new Date(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, aiMsg]);

      try {
        const statusMessages = [
          "Анализируем запрос...",
          "Поиск в каталоге 2GIS...",
          "Генерируем рекомендации...",
        ];
        let statusIdx = 0;
        const statusInterval = setInterval(() => {
          statusIdx = (statusIdx + 1) % statusMessages.length;
          setMessages((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, content: statusMessages[statusIdx] } : m))
          );
        }, 1500);

        let result: SearchResponse;
        const timeoutId = setTimeout(() => controller.abort(), 60000);
        try {
          result = await searchService.search(
            {
              query: text,
              coordinates: coords,
              locale: language,
              travel_mode: filters.travel_mode || undefined,
              max_travel_time_min: filters.max_travel_time_min || undefined,
            },
            controller.signal
          );
        } finally {
          clearTimeout(timeoutId);
          clearInterval(statusInterval);
        }

        let all = [result.recommendation, ...result.alternatives].filter(Boolean);

        if (filters.open_now) {
          const openOnly = all.filter(
            (p) => (p as unknown as { is_open_now?: boolean }).is_open_now !== false
          );
          if (openOnly.length > 0) all = openOnly;
        }
        if (filters.min_rating > 0) {
          const highRating = all.filter((p) => (p.rating ?? 0) >= filters.min_rating);
          if (highRating.length > 0) all = highRating;
        }
        if (filters.price_category) {
          const matchingPrice = all.filter((p) => p.price_category === filters.price_category);
          if (matchingPrice.length > 0) all = matchingPrice;
        }

        if (requestId !== searchRequestIdRef.current) return;
        setPlaces(all);
        if (all.length > 0) {
          setSelectedPlaceId(all[0].place_id);
        }

        const summary =
          all.length > 0
            ? `${t.chat.foundPlaces} **${all.length}**\n\n` +
              `**${t.chat.topPick}** ${all[0].name} — ${all[0].reason}`
            : t.chat.errorMsg;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  content: summary,
                  searchResponse: {
                    ...result,
                    recommendation: all[0] || result.recommendation,
                    alternatives: all.slice(1),
                  },
                  isStreaming: false,
                }
              : m
          )
        );
      } catch (err: unknown) {
        if (requestId !== searchRequestIdRef.current) return;
        let message = (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message;

        if (!message) {
          const errName = (err as { name?: string })?.name;
          const errCode = (err as { code?: string })?.code;
          if (errName === "AbortError" || errCode === "ECONNABORTED") {
            message =
              language === "ru"
                ? "Превышено время ожидания ответа. Пожалуйста, повторите запрос."
                : language === "kz"
                ? "Жауап күту уақыты аяқталды. Сұранысты қайталаңыз."
                : "Request timed out. Please try again.";
          } else {
            message = t.chat.errorMsg;
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  content: message,
                  isStreaming: false,
                }
              : m
          )
        );
      } finally {
        if (requestId === searchRequestIdRef.current) {
          setIsSearching(false);
          searchControllerRef.current = null;
        }
      }
    },
    [filters, language, t]
  );

  useEffect(() => {
    const q = searchParams.get("q");
    if (q && !initialQuerySent.current) {
      initialQuerySent.current = true;
      handleSend(q);
    }
  }, [handleSend, searchParams]);

  function clearChat() {
    searchRequestIdRef.current += 1;
    searchControllerRef.current?.abort();
    searchControllerRef.current = null;
    setMessages([]);
    setPlaces([]);
    setSelectedPlaceId(null);
    setSelectedComparePlaces([]);
  }

  const hasActiveFilters =
    filters.open_now ||
    filters.min_rating > 0 ||
    !!filters.travel_mode ||
    !!filters.price_category ||
    !!filters.max_travel_time_min;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      <header className="city-topbar z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--card)/0.94)] px-4 backdrop-blur-xl sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="QalaMap — главная">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-white">
            <MapIcon className="h-4 w-4" />
          </span>
          <span className="city-brand-text truncate text-sm font-semibold tracking-tight">QalaMap <span className="hidden font-normal text-[hsl(var(--muted-foreground))] sm:inline">Astana</span></span>
        </Link>
        <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Основная навигация">
          <Link to="/history" className="city-nav-link" aria-label={t.sidebar.history} title={t.sidebar.history}>
            <History className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">{t.sidebar.history}</span>
          </Link>
          <Link to="/favorites" className="city-nav-link" aria-label={t.sidebar.favorites} title={t.sidebar.favorites}>
            <Bookmark className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">{t.sidebar.favorites}</span>
          </Link>
          <ThemeSwitcher className="ml-1 border-transparent bg-transparent" />
          <Link to={user ? "/profile" : "/login"} className="city-icon-link ml-1" aria-label={user ? t.sidebar.profile : t.login.signIn}>
            {user ? (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsl(var(--secondary))] text-xs font-semibold text-[hsl(var(--foreground))]">
                {user.full_name.charAt(0).toUpperCase()}
              </span>
            ) : (
              <UserRound className="h-4 w-4" />
            )}
          </Link>
        </nav>
      </header>

      <div className="flex min-h-0 flex-1">
      {/* Left Pane: Chat & Search Results */}
      <div
        className={cn(
          "relative flex min-w-0 flex-col border-r border-[hsl(var(--border))]",
          "w-full lg:w-[40%] lg:flex-none",
          mobileView === "map" ? "hidden lg:flex" : "flex"
        )}
      >
        {/* Workspace Header */}
        <header className="border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-sm font-semibold tracking-tight text-[hsl(var(--foreground))]">
                    {t.chat.title}
                  </h1>
                </div>
                <p className="truncate text-[11px] text-[hsl(var(--muted-foreground))]">
                  {places.length > 0 ? `Найдено мест: ${places.length}` : "Астана · 2GIS"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant={showFilters ? "primary" : "outline"}
                size="xs"
                onClick={() => setShowFilters((f) => !f)}
                className="relative"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Фильтры</span>
                {hasActiveFilters && (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </Button>

              {messages.length > 0 && (
                <Button type="button" variant="outline" size="xs" onClick={clearChat}>
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">{t.chat.newChat}</span>
                </Button>
              )}

              {/* Mobile/Tablet View Switcher */}
              <div className="inline-flex rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] p-0.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileView("chat")}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    mobileView === "chat"
                      ? "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] shadow-2xs"
                      : "text-[hsl(var(--muted-foreground))]"
                  )}
                >
                  Список
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView("map")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    mobileView === "map"
                      ? "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] shadow-2xs"
                      : "text-[hsl(var(--muted-foreground))]"
                  )}
                >
                  <MapIcon className="h-3 w-3" />
                  {t.chat.map}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Filter Chips */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, open_now: !f.open_now }))}
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                filters.open_now
                  ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                  : "border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.6)] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              )}
            >
              Открыто сейчас
            </button>
            <button
              type="button"
              onClick={() =>
                setFilters((f) => ({ ...f, min_rating: f.min_rating === 4.5 ? 0 : 4.5 }))
              }
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                filters.min_rating === 4.5
                  ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                  : "border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.6)] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              )}
            >
              Рейтинг 4.5+
            </button>
            <button
              type="button"
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  travel_mode: f.travel_mode === "walking" ? null : "walking",
                }))
              }
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                filters.travel_mode === "walking"
                  ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                  : "border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.6)] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              )}
            >
              Пешком
            </button>
            <button
              type="button"
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  travel_mode: f.travel_mode === "driving" ? null : "driving",
                }))
              }
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                filters.travel_mode === "driving"
                  ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                  : "border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.6)] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              )}
            >
              На авто
            </button>
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1 flex-col">
          <FilterPanel
            visible={showFilters}
            filters={filters}
            onChange={setFilters}
            onClose={() => setShowFilters(false)}
          />

          <ChatWindow
            messages={messages}
            isLoading={isSearching}
            onPromptSelect={(p) => handleSend(p)}
            selectedCompareIds={selectedComparePlaces.map((p) => p.place_id)}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={setSelectedPlaceId}
            onToggleCompare={handleToggleComparePlace}
          />

          {/* Floating Comparison Selection Bar */}
          <AnimatePresence>
            {selectedComparePlaces.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="absolute bottom-24 left-4 right-4 z-20 mx-auto flex max-w-lg items-center justify-between rounded-xl border border-[hsl(var(--primary))] bg-[hsl(var(--card))] px-3.5 py-2.5 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[hsl(var(--primary))]" />
                  <span className="text-xs font-semibold text-[hsl(var(--foreground))]">
                    Выбрано {selectedComparePlaces.length} заведения
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="xs"
                    onClick={handleStartCompare}
                    disabled={selectedComparePlaces.length < 2}
                  >
                    <Trophy className="h-3 w-3" />
                    <span>Сравнить в ИИ</span>
                  </Button>
                  <button
                    type="button"
                    onClick={() => setSelectedComparePlaces([])}
                    aria-label="Сбросить выбор"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <ChatInput
            onSend={handleSend}
            isLoading={isSearching}
            onToggleFilters={() => setShowFilters((f) => !f)}
            showFilters={showFilters}
          />
        </div>
      </div>

      {/* Right Pane: Interactive 2GIS Map */}
      <div
        className={cn(
        "min-h-0 flex-col bg-[hsl(var(--background))] lg:flex lg:flex-1",
          mobileView === "map" ? "flex flex-1" : "hidden"
        )}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[hsl(var(--card))]">
          <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <div>
                <p className="text-xs font-semibold text-[hsl(var(--foreground))]">
                  Интерактивная карта
                </p>
                <p className="text-[11px] text-[hsl(var(--muted-foreground))]">
                  {places.length > 0 ? `Показано мест: ${places.length}` : "Астана · 2GIS Live"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline">2GIS</Badge>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setMobileView("chat")}
                className="lg:hidden"
              >
                К списку
              </Button>
            </div>
          </div>

          <div className="min-h-0 flex-1 p-2">
            <MapView
              places={places}
              selectedPlaceId={selectedPlaceId}
              onSelectPlace={setSelectedPlaceId}
              active={isWideScreen || mobileView === "map"}
            />
          </div>
        </div>
      </div>

      <PlaceComparisonModal
        isOpen={comparisonModalOpen}
        onClose={() => setComparisonModalOpen(false)}
        places={selectedComparePlaces}
        comparisonData={comparisonData}
        isLoading={isComparingLoading}
      />
      </div>
    </div>
  );
}
