import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Coffee,
  Compass,
  Heart,
  Landmark,
  MapPin,
  Sparkles,
  Trees,
  Utensils,
  Wrench,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { DiscoveryHeader } from "@/components/layout/DiscoveryHeader";
import { DiscoveryCard } from "@/components/search/DiscoveryCard";
import { CategoryTabs } from "@/components/search/CategoryTabs";
import { PlaceSearchBar } from "@/components/search/PlaceSearchBar";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { useHistory } from "@/hooks/useHistory";
import { useReveal } from "@/hooks/useReveal";
import { useLanguage } from "@/context/LanguageContext";
import { discoverService } from "@/services/discoverService";
import type { PlaceRecommendation } from "@/types/api";

const CATEGORIES = [
  { id: "all", icon: Compass, labels: ["Все места", "Explore", "Барлық орын"], match: /./ },
  { id: "food", icon: Utensils, labels: ["Рестораны", "Restaurants", "Мейрамханалар"], match: /ресторан|restaurant|мейрамхана|кафе|bistro/i },
  { id: "coffee", icon: Coffee, labels: ["Кофейни", "Coffee shops", "Кофеханалар"], match: /кофейн|coffee|кофехана|кофе/i },
  { id: "fun", icon: Sparkles, labels: ["Развлечения", "Entertainment", "Ойын-сауық"], match: /развлеч|entertainment|ойын-сауық|кино|театр|клуб/i },
  { id: "sights", icon: Landmark, labels: ["Достопримечательности", "Sights", "Көрікті жерлер"], match: /музе|достопримечательност|museum|landmark|мұражай|ескерткіш/i },
  { id: "date", icon: Heart, labels: ["Для свидания", "Date spots", "Кездесуге"], match: /романтич|romantic|свидан|вино|lounge|лаунж/i },
  { id: "outdoor", icon: Trees, labels: ["На свежем воздухе", "Outdoors", "Таза ауада"], match: /парк|сквер|park|саябақ|набережн/i },
  { id: "services", icon: Wrench, labels: ["Услуги", "Services", "Қызметтер"], match: /услуг|service|қызмет/i },
] as const;

export function HomePage() {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [activeId, setActiveId] = useState<string>(CATEGORIES[0].id);

  const { language, t } = useLanguage();
  const lang = language === "ru" ? 0 : language === "en" ? 1 : 2;
  const pick = (ru: string, en: string, kz: string) => [ru, en, kz][lang];

  const navigate = useNavigate();
  const { data: history } = useHistory();

  const popular = useQuery({
    queryKey: ["discovery", "popular"],
    queryFn: () => discoverService.getPopular(12),
    staleTime: 5 * 60_000,
  });

  const suggest = useQuery({
    queryKey: ["discovery", "suggest", debounced],
    queryFn: ({ signal }) => discoverService.suggest(debounced, 5, signal),
    enabled: debounced.length >= 2 && debounced === query.trim(),
    retry: false,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  function search(text: string) {
    const value = text.trim();
    if (value) navigate(`/chat?q=${encodeURIComponent(value)}`);
  }

  const activeCategory = CATEGORIES.find((c) => c.id === activeId) ?? CATEGORIES[0];
  const rawPlaces = (popular.data ?? []).filter((place) => Boolean(place.place_id));
  const livePlaces = rawPlaces.filter((place) => !place.place_id.startsWith("fb_"));
  const allPlaces = livePlaces.length > 0 ? livePlaces : rawPlaces;

  const matchesCategory = (place: PlaceRecommendation, pattern: RegExp) =>
    place.categories.some((cat) => pattern.test(cat)) ||
    pattern.test(place.name) ||
    pattern.test(place.reason ?? "");

  const filteredPlaces =
    activeCategory.id === "all"
      ? allPlaces
      : allPlaces.filter((p) => matchesCategory(p, activeCategory.match));

  const featured = filteredPlaces.slice(0, 8);
  const usedIds = new Set(featured.map((p) => p.place_id));

  const coffeeSpots =
    activeCategory.id === "all"
      ? allPlaces
          .filter((p) => !usedIds.has(p.place_id) && matchesCategory(p, CATEGORIES[2].match))
          .slice(0, 4)
      : [];
  coffeeSpots.forEach((p) => usedIds.add(p.place_id));

  const dateSpots =
    activeCategory.id === "all"
      ? allPlaces
          .filter((p) => !usedIds.has(p.place_id) && matchesCategory(p, CATEGORIES[5].match))
          .slice(0, 4)
      : [];
  dateSpots.forEach((p) => usedIds.add(p.place_id));

  const exploreMore =
    activeCategory.id === "all"
      ? allPlaces.filter((p) => !usedIds.has(p.place_id)).slice(0, 8)
      : filteredPlaces.slice(8);

  const introRef = useReveal<HTMLElement>("[data-intro]");
  const collectionsRef = useReveal<HTMLDivElement>(
    "[data-reveal]",
    `${activeId}:${popular.dataUpdatedAt}`,
    { y: 14, duration: 300, staggerMs: 32 }
  );

  const suggestions = query.trim() === debounced ? suggest.data ?? [] : [];
  const quickPrompts = history?.length
    ? history.slice(0, 3).map((item) => ({ text: item.query, isHistory: true }))
    : t.home.popularPrompts.slice(0, 3).map((text) => ({ text, isHistory: false }));

  const city = pick("Астана", "Astana", "Астана");
  const aiAction = pick("Найти с ИИ", "Search with AI", "ЖИ арқылы іздеу");
  const placeholder = pick(
    "Найди уютный ресторан для свидания в Астане до 15 000 ₸",
    "Find a cozy date-night restaurant in Astana under ₸15,000",
    "Астанада 15 000 ₸ дейінгі жайлы мейрамхана тап"
  );

  const aiCuratedCollections = [
    {
      title: pick("Уютный ужин для свидания", "Cozy dinner for a date", "Кездесуге арналған жайлы кешкі ас"),
      subtitle: pick("Тихие рестораны с атмосферой до 15 000 ₸", "Quiet atmospheric spots under ₸15,000", "15 000 ₸ дейінгі тыныш мейрамханалар"),
      query: pick("Уютный ресторан для свидания в Астане до 15 000 ₸", "Cozy romantic restaurant in Astana under 15000 KZT", "Астанада кездесуге арналған жайлы мейрамхана"),
      icon: Heart,
    },
    {
      title: pick("Кофейня поработать с ноутбуком", "Coffee shops for laptop work", "Ноутбукпен жұмыс істеуге кофехана"),
      subtitle: pick("Спешелти кофе, Wi-Fi и розетки", "Specialty coffee, Wi-Fi and power outlets", "Дәмді кофе, Wi-Fi және тыныш орта"),
      query: pick("Тихая кофейня в Астане с Wi-Fi для работы за ноутбуком", "Quiet coffee shop in Astana with Wi-Fi for working", "Астанада жұмыс істеуге ыңғайлы тыныш кофехана"),
      icon: Coffee,
    },
    {
      title: pick("Прогулка и интересные места", "Walks and places to explore", "Серуендеу және қызықты орындар"),
      subtitle: pick("Парки, набережная и главные локации", "Parks, riverfront and key city landmarks", "Саябақтар, жағалау және көрікті жерлер"),
      query: pick("Куда сходить погулять в Астане вечером", "Best places for an evening walk in Astana", "Астанада кешке қайда серуендеуге болады"),
      icon: Trees,
    },
  ];

  const categoryTabs = CATEGORIES.map((c) => ({
    id: c.id,
    icon: c.icon,
    label: c.labels[lang],
  }));

  return (
    <div className="discover-home">
      <DiscoveryHeader />

      {/* Compact Search Hero */}
      <section
        ref={introRef}
        aria-labelledby="discover-title"
        className="border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.45)]"
      >
        <div className="discover-container py-7 sm:py-10">
          <div className="max-w-3xl space-y-5">
            <div data-intro className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--primary))]">
                <MapPin size={14} aria-hidden="true" />
                <span>
                  {city}, {pick("Казахстан", "Kazakhstan", "Қазақстан")}
                </span>
              </p>
              <h1
                id="discover-title"
                className="text-2xl sm:text-4xl font-bold tracking-[-0.035em] text-[hsl(var(--foreground))]"
              >
                {pick(
                  "Откройте лучшие места Астаны",
                  "Discover the best places in Astana",
                  "Астананың үздік орындарын ашыңыз"
                )}
              </h1>
              <p className="text-sm sm:text-base text-[hsl(var(--muted-foreground))]">
                {pick(
                  "Опишите планы своими словами — ИИ подберёт реальные места из каталога 2GIS.",
                  "Describe what you are looking for — AI matches real places from 2GIS.",
                  "Жоспарыңызды өз сөзіңізбен жазыңыз — ЖИ 2GIS каталогынан нақты орындарды табады."
                )}
              </p>
            </div>

            <div data-intro>
              <PlaceSearchBar
                value={query}
                onChange={setQuery}
                onSubmit={search}
                placeholder={placeholder}
                actionLabel={aiAction}
                suggestions={suggestions}
                isSuggestLoading={suggest.isFetching}
                suggestLoadingLabel={t.home.suggestLoading}
                quickPrompts={quickPrompts}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Category Bar */}
      <CategoryTabs
        categories={categoryTabs}
        activeId={activeId}
        onSelect={setActiveId}
        ariaLabel={t.home.categories}
      />

      {/* Discovery Sections */}
      <main className="discover-container py-8 sm:py-10 space-y-12 sm:space-y-14">
        <div ref={collectionsRef} className="space-y-12 sm:space-y-14">
          {/* Primary Collection */}
          <section aria-labelledby="section-featured">
            <SectionHeading
              id="section-featured"
              title={
                activeCategory.id === "all"
                  ? pick("Популярное в Астане", "Popular in Astana", "Астанадағы танымал орындар")
                  : activeCategory.labels[lang]
              }
              subtitle={
                activeCategory.id === "all"
                  ? pick("Проверенные места города по данным 2GIS", "Verified city places from 2GIS", "2GIS деректері бойынша тексерілген орындар")
                  : undefined
              }
              actionLabel={aiAction}
              onAction={() =>
                search(
                  activeCategory.id === "all"
                    ? pick("Лучшие популярные места в Астане", "Top popular places in Astana", "Астанадағы үздік танымал орындар")
                    : `${activeCategory.labels[lang]} · ${city}`
                )
              }
            />

            {popular.isPending ? (
              <div
                className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8"
                aria-busy="true"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="space-y-2.5">
                    <div className="aspect-[4/3] w-full rounded-2xl skeleton" />
                    <div className="h-4 w-3/4 rounded-md skeleton" />
                    <div className="h-3.5 w-1/2 rounded-md skeleton" />
                  </div>
                ))}
              </div>
            ) : featured.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
                {featured.map((place, index) => (
                  <DiscoveryCard
                    key={place.place_id}
                    place={place}
                    eager={index < 4}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] p-6">
                <div className="flex items-start gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]">
                    <MapPin size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[hsl(var(--foreground))]">
                      {popular.isError
                        ? pick("Не удалось загрузить подборку", "Could not load places", "Орындар жүктелмеді")
                        : pick("В этой категории пока нет мест в быстрой подборке", "No places in this quick collection yet", "Бұл санатта әзірге орындар жоқ")}
                    </p>
                    <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">
                      {popular.isError
                        ? pick("Проверьте соединение и попробуйте снова.", "Check your connection and retry.", "Байланысты тексеріп, қайталап көріңіз.")
                        : pick("Запустите ИИ-поиск, чтобы найти актуальные места в 2GIS.", "Run an AI search to find live 2GIS places.", "2GIS-тен өзекті орындарды табу үшін ЖИ-іздеуді қосыңыз.")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    popular.isError
                      ? void popular.refetch()
                      : search(`${activeCategory.labels[lang]} · ${city}`)
                  }
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs font-semibold hover:bg-[hsl(var(--primary)/0.9)] transition-colors cursor-pointer shrink-0"
                >
                  <span>
                    {popular.isError
                      ? pick("Повторить", "Retry", "Қайталау")
                      : aiAction}
                  </span>
                </button>
              </div>
            )}
          </section>

          {/* Cozy Coffee Shops */}
          {coffeeSpots.length > 0 && (
            <section aria-labelledby="section-coffee">
              <SectionHeading
                id="section-coffee"
                title={pick("Уютные кофейни", "Cozy coffee shops", "Жайлы кофеханалар")}
                actionLabel={pick("Все кофейни", "All coffee shops", "Барлық кофеханалар")}
                onAction={() => search(pick("Уютные кофейни в Астане", "Cozy coffee shops in Astana", "Астанадағы жайлы кофеханалар"))}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
                {coffeeSpots.map((place) => (
                  <DiscoveryCard key={place.place_id} place={place} />
                ))}
              </div>
            </section>
          )}

          {/* Perfect for a Date */}
          {dateSpots.length > 0 && (
            <section aria-labelledby="section-date">
              <SectionHeading
                id="section-date"
                title={pick("Для свидания", "Perfect for a date", "Кездесуге тамаша")}
                actionLabel={pick("Подобрать с ИИ", "Find with AI", "ЖИ-мен таңдау")}
                onAction={() => search(pick("Романтический ресторан для свидания в Астане", "Romantic restaurant for a date in Astana", "Астанада кездесуге арналған мейрамхана"))}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
                {dateSpots.map((place) => (
                  <DiscoveryCard key={place.place_id} place={place} />
                ))}
              </div>
            </section>
          )}

          {/* Places to Explore */}
          {exploreMore.length > 0 && (
            <section aria-labelledby="section-more">
              <SectionHeading
                id="section-more"
                title={pick("Места для новых открытий", "Places to explore", "Жаңа ашылуларға арналған орындар")}
                actionLabel={aiAction}
                onAction={() => search(pick("Интересные места в Астане", "Interesting places in Astana", "Астанадағы қызықты орындар"))}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
                {exploreMore.map((place) => (
                  <DiscoveryCard key={place.place_id} place={place} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* AI Recommendations Section */}
        <section
          aria-labelledby="section-ai-ideas"
          className="pt-4 border-t border-[hsl(var(--border))]"
        >
          <SectionHeading
            id="section-ai-ideas"
            title={pick("ИИ-подборки под ваш сценарий", "AI recommendations by mood", "Көңіл күйіңізге сай ЖИ-жинақтар")}
            subtitle={pick(
              "Выберите готовый запрос — ИИ проанализирует 2GIS и соберёт персональный список.",
              "Pick a scenario — AI analyzes 2GIS and builds a tailored shortlist.",
              "Дайын сұранысты таңдаңыз — ЖИ 2GIS деректерін талдап, жеке тізім жасайды."
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {aiCuratedCollections.map(({ title, subtitle, query: promptQuery, icon: Icon }) => (
              <button
                key={title}
                type="button"
                onClick={() => search(promptQuery)}
                className="group flex items-start gap-4 p-5 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-left hover:border-[hsl(var(--primary)/0.45)] hover:shadow-[var(--discover-shadow-card)] transition-all duration-200 cursor-pointer"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--primary)/0.08)] text-[hsl(var(--primary))] group-hover:bg-[hsl(var(--primary))] group-hover:text-[hsl(var(--primary-foreground))] transition-colors">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))] transition-colors">
                      {title}
                    </h3>
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="shrink-0 text-[hsl(var(--muted-foreground))] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[hsl(var(--primary))]"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                    {subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
