import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { History, Search, ArrowRight, Clock, Filter } from "lucide-react";
import { useHistory } from "@/hooks/useHistory";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/shared/Skeleton";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { timeAgo, formatDate } from "@/utils/format";
import { useLanguage } from "@/context/LanguageContext";

export function HistoryPage() {
  const { data: history, isLoading, isError, refetch } = useHistory();
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { t } = useLanguage();

  const filtered = (history ?? []).filter((item) =>
    item.query.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groups = filtered.reduce<Record<string, typeof filtered>>((acc, item) => {
    const day = formatDate(item.created_at);
    acc[day] = acc[day] ?? [];
    acc[day].push(item);
    return acc;
  }, {});

  function repeatSearch(query: string) {
    navigate(`/chat?q=${encodeURIComponent(query)}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      <PageHeader
        title={t.history.title}
        subtitle={`${t.history.savedCount} ${history?.length ?? 0}`}
        icon={<History className="h-5 w-5" />}
        badge={<Badge variant="secondary">{history?.length ?? 0}</Badge>}
      />

      <Input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={t.history.filterPlaceholder}
        leftIcon={<Filter className="h-4 w-4" />}
      />

      {isLoading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.06)] p-6 text-center">
          <p className="text-sm font-semibold text-[hsl(var(--foreground))]">
            Не удалось загрузить историю
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()} className="mt-3">
            Повторить
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="history"
          title={searchQuery ? t.history.noMatchTitle : t.history.noHistoryTitle}
          description={searchQuery ? t.history.noMatchSub : t.history.noHistorySub}
        />
      ) : (
        <div className="space-y-8">
          {Object.entries(groups).map(([date, items]) => (
            <section key={date} className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                  {date}
                </span>
                <div className="h-px flex-1 bg-[hsl(var(--border))]" />
              </div>

              <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] divide-y divide-[hsl(var(--border))]">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => repeatSearch(item.query)}
                    className="group flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[hsl(var(--secondary)/0.55)] cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))] group-hover:bg-[hsl(var(--primary)/0.1)] group-hover:text-[hsl(var(--primary))] transition-colors">
                        <Search className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))] transition-colors">
                          {item.query}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[hsl(var(--muted-foreground))]">
                          <Clock className="h-3 w-3" />
                          {timeAgo(item.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[hsl(var(--primary))] opacity-80 group-hover:opacity-100 transition-opacity">
                      <span className="hidden sm:inline">{t.history.repeatSearch}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
