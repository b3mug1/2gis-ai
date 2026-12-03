import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  LogOut,
  Mail,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useHistory } from "@/hooks/useHistory";
import { useStatistics } from "@/hooks/useStatistics";
import { Skeleton } from "@/components/shared/Skeleton";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, timeAgo } from "@/utils/format";
import { useLanguage } from "@/context/LanguageContext";
import { toast } from "@/components/ui/toaster";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data: history, isLoading: histLoading } = useHistory();
  const { data: favorites, isLoading: favsLoading } = useFavorites();
  const { data: stats, isLoading: statsLoading } = useStatistics();
  const { t } = useLanguage();

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Skeleton className="h-40 w-80 rounded-xl" />
      </div>
    );
  }

  const totalSearches = history?.length ?? 0;
  const totalFavorites = favorites?.length ?? 0;
  const totalTrackedSearches = (stats ?? []).reduce((sum, day) => sum + day.total_searches, 0);
  const successfulSearches = (stats ?? []).reduce((sum, day) => sum + day.successful_searches, 0);
  const successRate =
    totalTrackedSearches > 0 ? Math.round((successfulSearches / totalTrackedSearches) * 100) : null;

  async function handleLogout() {
    await logout();
    toast.info(t.settings.signedOut);
    navigate("/login");
  }

  function handleRepeatSearch(q: string) {
    navigate(`/chat?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      <PageHeader
        title={t.profile.title}
        subtitle={t.profile.subtitle}
        actions={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => navigate("/settings")}>
              <Settings className="h-3.5 w-3.5" />
              <span>{t.sidebar.settings}</span>
            </Button>
            <Button type="button" variant="destructiveOutline" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.sidebar.logout}</span>
            </Button>
          </>
        }
      />

      {/* User Identity Card */}
      <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-xl font-semibold text-[hsl(var(--primary-foreground))]">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[hsl(var(--card))] bg-emerald-500" />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold tracking-tight text-[hsl(var(--foreground))]">
                  {user.full_name}
                </h2>
                <Badge variant={user.role === "admin" ? "warning" : "default"}>
                  <Shield className="h-3 w-3" />
                  {user.role === "admin" ? "Admin" : "Пользователь"}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[hsl(var(--muted-foreground))]">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  {user.email}
                </span>
                {user.created_at && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Регистрация: {formatDate(user.created_at)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {user.role === "admin" && (
            <Link to="/admin" className="shrink-0 self-start sm:self-center">
              <Button type="button" variant="primary" size="sm">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Панель Администратора</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 divide-y divide-[hsl(var(--border))] border-y border-[hsl(var(--border))] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-4 sm:pl-0">
          <div className="mb-2.5 flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">{t.profile.totalQueries}</span>
            <Search className="h-4 w-4 text-[hsl(var(--primary))]" />
          </div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-[hsl(var(--foreground))]">
            {totalSearches}
          </p>
          <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">{t.history.title}</p>
        </div>

        <div className="p-4">
          <div className="mb-2.5 flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">{t.profile.savedPlaces}</span>
            <Bookmark className="h-4 w-4 text-[hsl(var(--primary))]" />
          </div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-[hsl(var(--foreground))]">
            {favsLoading ? "…" : totalFavorites}
          </p>
          <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">{t.favorites.title}</p>
        </div>

        <div className="p-4">
          <div className="mb-2.5 flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">{t.profile.matchScore}</span>
            <Sparkles className="h-4 w-4 text-[hsl(var(--primary))]" />
          </div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-[hsl(var(--foreground))]">
            {statsLoading ? "…" : successRate == null ? "—" : `${successRate}%`}
          </p>
          <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">{t.profile.searchSuccessSub}</p>
        </div>

        <div className="p-4 sm:pr-0">
          <div className="mb-2.5 flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">{t.profile.daysActive}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-[hsl(var(--foreground))]">
            {statsLoading ? "…" : stats ? stats.length : "—"}
          </p>
          <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">{t.profile.daysActive}</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[hsl(var(--primary))]" />
            <h3 className="text-sm font-semibold text-[hsl(var(--foreground))]">
              {t.profile.recentActivity}
            </h3>
          </div>

          <Link
            to="/history"
            className="inline-flex items-center gap-1 text-xs font-medium text-[hsl(var(--primary))] hover:underline"
          >
            <span>Смотреть всю историю</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="p-2">
          {histLoading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : (history?.length ?? 0) === 0 ? (
            <div className="py-10 text-center">
              <Search className="mx-auto mb-2 h-7 w-7 text-[hsl(var(--muted-foreground)/0.5)]" />
              <p className="text-xs text-[hsl(var(--muted-foreground))]">{t.profile.noActivity}</p>
            </div>
          ) : (
            <div className="divide-y divide-[hsl(var(--border))]">
              {history!.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="group flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-[hsl(var(--secondary)/0.5)] rounded-lg"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--foreground))] transition-colors">
                      <Search className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[hsl(var(--foreground))]">
                        {item.query}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[hsl(var(--muted-foreground))]">
                        <Clock className="h-3 w-3" />
                        {timeAgo(item.created_at)}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => handleRepeatSearch(item.query)}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span className="hidden sm:inline">Повторить</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
