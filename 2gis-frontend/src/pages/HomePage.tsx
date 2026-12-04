import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Clock3, Coffee, Compass, Heart, Landmark, MapPin, Search, Trees, Utensils, Wrench } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { DiscoveryHeader } from "@/components/layout/DiscoveryHeader";
import { DiscoveryCard } from "@/components/search/DiscoveryCard";
import { useHistory } from "@/hooks/useHistory";
import { useReveal } from "@/hooks/useReveal";
import { useLanguage } from "@/context/LanguageContext";
import { discoverService } from "@/services/discoverService";
import type { PlaceRecommendation } from "@/types/api";

const categories = [
  { id: "all", icon: Compass, labels: ["Все места", "Explore", "Барлық орын"], match: /./ },
  { id: "food", icon: Utensils, labels: ["Рестораны", "Restaurants", "Мейрамханалар"], match: /ресторан|restaurant|мейрамхана/i },
  { id: "coffee", icon: Coffee, labels: ["Кофейни", "Coffee shops", "Кофеханалар"], match: /кофейн|coffee|кофехана/i },
  { id: "fun", icon: Compass, labels: ["Развлечения", "Entertainment", "Ойын-сауық"], match: /развлеч|entertainment|ойын-сауық/i },
  { id: "sights", icon: Landmark, labels: ["Достопримечательности", "Sights", "Көрікті жерлер"], match: /музе|достопримечательност|museum|landmark|мұражай|ескерткіш/i },
  { id: "date", icon: Heart, labels: ["Для свидания", "For a date", "Кездесуге"], match: /романтич|romantic/i },
  { id: "outdoor", icon: Trees, labels: ["На свежем воздухе", "Outdoors", "Таза ауада"], match: /парк|сквер|park|саябақ/i },
  { id: "services", icon: Wrench, labels: ["Услуги", "Services", "Қызметтер"], match: /услуг|service|қызмет/i },
] as const;

export function HomePage() {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState<(typeof categories)[number]>(categories[0]);
  const { language, t } = useLanguage();
  const lang = language === "ru" ? 0 : language === "en" ? 1 : 2;
  const pick = (ru: string, en: string, kz: string) => [ru, en, kz][lang];
  const navigate = useNavigate();
  const { data: history } = useHistory();
  const popular = useQuery({ queryKey: ["discovery", "popular"], queryFn: () => discoverService.getPopular(12), staleTime: 5 * 60_000 });
  const suggest = useQuery({
    queryKey: ["discovery", "suggest", debounced],
    queryFn: ({ signal }) => discoverService.suggest(debounced, 5, signal),
    enabled: focused && debounced.length >= 2 && debounced === query.trim(),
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

  const all = (popular.data ?? []).filter((place) => place.place_id && !place.place_id.startsWith("fb_"));
  const matches = (place: PlaceRecommendation) => place.categories.some((category) => active.match.test(category));
  const selected = active.id === "all" ? all : all.filter(matches);
  const featured = selected.slice(0, 4);
  const coffee = active.id === "all" ? all.filter((p) => categories[2].match.test(p.categories.join(" ")) && !featured.includes(p)).slice(0, 4) : [];
  const more = selected.filter((p) => !featured.includes(p) && !coffee.includes(p));
  const page = useReveal("[data-intro]");
  const cards = useReveal<HTMLDivElement>("[data-reveal]", `${active.id}:${popular.dataUpdatedAt}`);
  const suggestions = focused && query.trim() === debounced ? suggest.data ?? [] : [];
  const suggestionsRef = useReveal<HTMLDivElement>("", suggestions.length);
  const placeholder = pick("Уютный ресторан для свидания до 15 000 ₸", "A cozy dinner spot under ₸15,000", "15 000 ₸ дейінгі жайлы мейрамхана");
  const city = pick("Астана", "Astana", "Астана");
  const ai = pick("Найти с ИИ", "Search with AI", "ЖИ арқылы іздеу");
  const groups = [
    { title: active.id === "all" ? pick("Популярное в Астане", "Popular in Astana", "Астанадағы танымал орындар") : active.labels[lang], places: featured },
    { title: pick("Уютные кофейни", "Cozy coffee shops", "Жайлы кофеханалар"), places: coffee },
    { title: pick("Ещё места", "More places", "Басқа орындар"), places: more },
  ];

  return (
    <div className="discover-home">
      <DiscoveryHeader />
      <main ref={page} className="discover-container discover-main">
        <section className="discover-intro" data-intro aria-labelledby="discover-title">
          <div>
            <p className="discover-location"><MapPin size={15} aria-hidden="true" /> {city}, {pick("Казахстан", "Kazakhstan", "Қазақстан")}</p>
            <h1 id="discover-title">{pick("Откройте Астану", "Explore Astana", "Астананы ашыңыз")}</h1>
            <p className="discover-subtitle">{pick("Найдите место под настроение и планы.", "Find a place for whatever you have in mind.", "Көңіл күйіңіз бен жоспарыңызға сай орын табыңыз.")}</p>
          </div>
          <div className="discover-search" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
            <form role="search" onSubmit={(event) => { event.preventDefault(); search(query); }}>
              <Search size={21} aria-hidden="true" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => setFocused(true)} onKeyDown={(event) => { if (event.key === "Escape") setFocused(false); }} aria-label={ai} placeholder={placeholder} enterKeyHint="search" />
              <button type="submit" disabled={!query.trim()}><span>{ai}</span><ArrowRight size={18} aria-hidden="true" /></button>
            </form>
            {focused && (suggestions.length > 0 || suggest.isFetching) && (
              <div className="discover-suggestions" ref={suggestionsRef}>
                {suggest.isFetching && <p role="status">{t.home.suggestLoading}</p>}
                {suggestions.map((value) => <button key={value} type="button" onClick={() => search(value)}><Search size={15} aria-hidden="true" />{value}</button>)}
              </div>
            )}
          </div>
          <div className="discover-prompts">
            {(history?.length ? history.slice(0, 3).map((item) => item.query) : t.home.popularPrompts.slice(0, 3)).map((prompt, index) => (
              <button key={`${prompt}-${index}`} type="button" onClick={() => search(prompt)}>{history?.length ? <Clock3 size={13} /> : <ArrowUpRight size={13} />}{prompt}</button>
            ))}
          </div>
        </section>
        <nav data-intro className="discover-categories" aria-label={t.home.categories}>
          {categories.map((category) => <button key={category.id} type="button" aria-pressed={active.id === category.id} onClick={() => setActive(category)}><category.icon size={20} strokeWidth={1.7} aria-hidden="true" />{category.labels[lang]}</button>)}
        </nav>
        <div ref={cards} className="discover-collections">
          {groups.map(({ title, places }, index) => (index === 0 || places.length > 0) && (
            <section key={index} className="discover-section" aria-labelledby={`collection-${index}`}>
              <div className="discover-section-head"><h2 id={`collection-${index}`}>{title}</h2>
                <button type="button" onClick={() => search(`${active.id === "all" ? title : active.labels[lang]} · ${city}`)}>{ai}<ArrowUpRight size={16} /></button>
              </div>
              {popular.isPending ? <div className="discover-grid" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="discover-placeholder skeleton" />)}</div> : places.length ? (
                <div className="discover-grid">{places.map((place, i) => <DiscoveryCard key={place.place_id} place={place} eager={index === 0 && i < 2} />)}</div>
              ) : <div className="discover-empty"><MapPin size={24} aria-hidden="true" /><p>{popular.isError ? pick("Не удалось загрузить места", "Could not load places", "Орындар жүктелмеді") : pick("В этой подборке пока нет мест", "This collection has no places yet", "Бұл жинақта әзірге орын жоқ")}</p>
                <button type="button" onClick={() => popular.isError ? void popular.refetch() : search(`${active.labels[lang]} · ${city}`)}>{popular.isError ? pick("Повторить", "Retry", "Қайталау") : ai}<ArrowRight size={16} /></button></div>}
            </section>
          ))}
        </div>
        {active.id === "all" && (
          <section className="discover-section" aria-labelledby="discover-ideas">
            <div className="discover-section-heading"><h2 id="discover-ideas">{pick("Идеи для прогулки и встречи", "Ideas for your next outing", "Серуен мен кездесуге арналған идеялар")}</h2></div>
            <div className="discover-ideas">
              {[categories[5], categories[4], categories[6]].map(({ id, icon: Icon, labels }) => (
                <button key={id} type="button" onClick={() => search(`${labels[lang]} · ${city}`)}>
                  <Icon size={20} aria-hidden="true" /> <span>{labels[lang]}</span><ArrowUpRight size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
