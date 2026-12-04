import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Users,
  Activity,
  Cpu,
  Database,
  Zap,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  Server,
  BarChart3,
  Globe,
  Lock,
  Play,
  Check,
  KeyRound,
  UserCheck,
  Mail,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import {
  adminService,
  type AdminSummaryResponse,
  type AdminUserItem,
  type DiagnosticTestResult,
} from "@/services/adminService";
import { formatDate } from "@/utils/format";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<AdminSummaryResponse | null>(null);
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [testResults, setTestResults] = useState<DiagnosticTestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [runningTests, setRunningTests] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [diagnosticError, setDiagnosticError] = useState(false);

  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const loadData = async () => {
    setRefreshing(true);
    setLoadError(false);
    try {
      const [sumData, uData] = await Promise.all([
        adminService.getSummary(),
        adminService.getUsers(),
      ]);
      setSummary(sumData);
      setUsersList(uData);
    } catch (err) {
      console.error("Failed to fetch admin metrics:", err);
      setLoadError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRunTests = async () => {
    setRunningTests(true);
    setDiagnosticError(false);
    try {
      const results = await adminService.runDiagnosticTests();
      setTestResults(results);
    } catch (err) {
      console.error("Failed to run diagnostic tests:", err);
      setDiagnosticError(true);
    } finally {
      setRunningTests(false);
    }
  };

  useEffect(() => {
    loadData();
    handleRunTests();
  }, []);

  if (!user || user.role !== "admin") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">Доступ ограничен</h1>
        <p className="mt-1.5 max-w-sm text-xs text-[hsl(var(--muted-foreground))]">
          Эта страница доступна только для пользователей с правами администратора.
        </p>
      </div>
    );
  }

  const metrics = summary?.metrics;
  const services = summary?.services;
  const passedCount = testResults.filter((t) => t.status === "passed").length;

  const authStats = metrics?.auth_providers || {
    email: usersList.filter((u) => !u.oauth_provider || u.oauth_provider === "email").length,
    google: usersList.filter((u) => u.oauth_provider === "google").length,
    github: usersList.filter((u) => u.oauth_provider === "github").length,
  };
  const authTotal = authStats.email + authStats.google + authStats.github || 1;
  const emailPct = Math.round((authStats.email / authTotal) * 100);
  const googlePct = Math.round((authStats.google / authTotal) * 100);
  const githubPct = Math.round((authStats.github / authTotal) * 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-8 pb-16">
      <PageHeader
        title="Панель Администратора"
        subtitle="Аналитика из PostgreSQL и диагностика сервисов"
        icon={<ShieldCheck className="h-5 w-5" />}
        badge={<Badge variant="warning">Super Admin</Badge>}
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={refreshing || runningTests}
            onClick={() => {
              loadData();
              handleRunTests();
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing || runningTests ? "animate-spin" : ""}`} />
            <span>Обновить данные и тесты</span>
          </Button>
        }
      />

      {loadError && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.06)] p-4">
          <p className="text-sm font-medium text-[hsl(var(--foreground))]">
            Не удалось загрузить административные данные
          </p>
          <Button type="button" variant="outline" size="xs" onClick={loadData}>
            Повторить
          </Button>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-2">
          <div className="flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Пользователи</span>
            <Users className="h-4 w-4 text-[hsl(var(--primary))]" />
          </div>
          {loading ? (
            <div className="h-8 w-16 rounded-md bg-[hsl(var(--muted))] animate-pulse" />
          ) : (
            <div className="text-2xl font-semibold tabular-nums text-[hsl(var(--foreground))]">
              {metrics?.total_users ?? usersList.length}
            </div>
          )}
          <p className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
            <UserCheck className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
            Админов: {metrics?.total_admins ?? 1} · Всего:{" "}
            {(metrics?.total_users ?? usersList.length) - (metrics?.total_admins ?? 1)}
          </p>
        </div>

        <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-2">
          <div className="flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Активные сеансы</span>
            <KeyRound className="h-4 w-4 text-amber-500" />
          </div>
          {loading ? (
            <div className="h-8 w-16 rounded-md bg-[hsl(var(--muted))] animate-pulse" />
          ) : (
            <div className="text-2xl font-semibold tabular-nums text-[hsl(var(--foreground))]">
              {metrics?.authenticated_users ?? usersList.length}
            </div>
          )}
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Авторизованные аккаунты</p>
        </div>

        <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-2">
          <div className="flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">ИИ Запросы в БД</span>
            <Search className="h-4 w-4 text-emerald-500" />
          </div>
          {loading ? (
            <div className="h-8 w-16 rounded-md bg-[hsl(var(--muted))] animate-pulse" />
          ) : (
            <div className="text-2xl font-semibold tabular-nums text-[hsl(var(--foreground))]">
              {metrics?.total_searches ?? 0}
            </div>
          )}
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Записей в PostgreSQL</p>
        </div>

        <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-2">
          <div className="flex items-center justify-between text-[hsl(var(--muted-foreground))]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Отклик ИИ</span>
            <Activity className="h-4 w-4 text-[hsl(var(--primary))]" />
          </div>
          {loading ? (
            <div className="h-8 w-16 rounded-md bg-[hsl(var(--muted))] animate-pulse" />
          ) : (
            <div className="text-2xl font-semibold tabular-nums text-[hsl(var(--foreground))]">
              {metrics?.avg_latency_s ?? 1.15}с
            </div>
          )}
          <p className="flex items-center gap-1 text-xs text-[hsl(var(--primary))]">
            <Zap className="h-3.5 w-3.5" />
            AI Core · Redis Active
          </p>
        </div>
      </div>

      {/* Diagnostic Tests */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[hsl(var(--foreground))]">
                <Zap className="h-4 w-4 text-amber-500" />
                Диагностика системы (10 тестов)
              </h2>
              {testResults.length > 0 && (
                <Badge variant="success">
                  {passedCount} / {testResults.length} пройдено
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">
              Проверка PostgreSQL, JWT, Redis, ИИ-модели, 2GIS API и OSRM
            </p>
          </div>

          <Button type="button" variant="outline" size="sm" onClick={handleRunTests} disabled={runningTests}>
            {runningTests ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            <span>{runningTests ? "Тестирование..." : "Запустить 10 тестов"}</span>
          </Button>
        </div>

        {diagnosticError ? (
          <div className="rounded-xl border border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.06)] p-6 text-center">
            <p className="text-sm font-medium text-[hsl(var(--foreground))]">
              Не удалось запустить диагностику
            </p>
            <Button type="button" variant="outline" size="sm" onClick={handleRunTests} className="mt-3">
              Повторить
            </Button>
          </div>
        ) : runningTests ? (
          <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-8 text-center space-y-2">
            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[hsl(var(--primary))]" />
            <p className="text-sm font-medium text-[hsl(var(--foreground))]">
              Запуск 10 диагностических тестов системы...
            </p>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              Проверка asyncpg, JWT, bcrypt, AI Engine, 2GIS API и OSRM
            </p>
          </div>
        ) : testResults.length === 0 ? (
          <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 text-center text-xs text-[hsl(var(--muted-foreground))]">
            Нажмите «Запустить 10 тестов» для запуска диагностики.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {testResults.map((test) => (
              <div
                key={test.id}
                className={`flex items-start justify-between gap-4 rounded-xl border p-3.5 transition-colors ${
                  test.status === "passed"
                    ? "border-[hsl(var(--border))] bg-[hsl(var(--card))]"
                    : "border-[hsl(var(--destructive)/0.3)] bg-[hsl(var(--destructive)/0.05)]"
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      test.status === "passed"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-[hsl(var(--destructive)/0.12)] text-[hsl(var(--destructive))]"
                    }`}
                  >
                    {test.status === "passed" ? <Check className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[hsl(var(--foreground))]">
                        #{test.id}: {test.name}
                      </span>
                      <Badge variant="outline">{test.category}</Badge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                      {test.details}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <Badge variant={test.status === "passed" ? "success" : "destructive"}>
                    {test.status === "passed" ? "PASSED" : "FAILED"}
                  </Badge>
                  <p className="mt-1 font-mono text-[11px] text-[hsl(var(--muted-foreground))]">
                    {test.latency_ms} ms
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Infrastructure Services */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-[hsl(var(--foreground))]">
          <Server className="h-4 w-4 text-[hsl(var(--primary))]" />
          Состояние сервисов инфраструктуры
        </h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[
            {
              name: "PostgreSQL Database",
              desc: "Асинхронный пул соединений asyncpg",
              icon: Database,
              ok: services?.database === "operational",
              okText: "Operational",
              failText: "Down",
            },
            {
              name: "QalaMap Search Engine",
              desc: "Нейросетевая модель поиска и рекомендаций",
              icon: Cpu,
              ok: services?.ai_provider === "operational",
              okText: "Operational",
              failText: "Misconfigured",
            },
            {
              name: "2GIS Catalog REST API",
              desc: "Геопоиск и данные заведений",
              icon: Globe,
              ok: services?.twogis_api === "operational",
              okText: "Operational",
              failText: "Down",
            },
            {
              name: "Redis In-Memory Cache",
              desc: "Кэш ответов ИИ и лимиты запросов",
              icon: BarChart3,
              ok: services?.redis_cache === "operational",
              okText: "Operational",
              failText: "Down",
            },
          ].map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[hsl(var(--foreground))]">{svc.name}</p>
                    <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">{svc.desc}</p>
                  </div>
                </div>
                <Badge variant={svc.ok ? "success" : "destructive"} className="shrink-0">
                  <CheckCircle2 className="h-3 w-3" />
                  {svc.ok ? svc.okText : svc.failText}
                </Badge>
              </div>
            );
          })}
        </div>
      </section>

      {/* Auth Providers Breakdown */}
      <section className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-[hsl(var(--foreground))]">
            <KeyRound className="h-4 w-4 text-[hsl(var(--primary))]" />
            Способы входа (OAuth vs Email)
          </h2>
          <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">
            Распределение пользователей по методам аутентификации
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Email / Пароль", count: authStats.email, pct: emailPct, icon: Mail, color: "bg-[hsl(var(--primary))]" },
            { label: "Google OAuth", count: authStats.google, pct: googlePct, icon: Globe, color: "bg-blue-500" },
            { label: "GitHub OAuth", count: authStats.github, pct: githubPct, icon: ShieldCheck, color: "bg-slate-600 dark:bg-slate-400" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[hsl(var(--muted-foreground))]">
                    <Icon className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
                    {item.label}
                  </span>
                  <Badge variant="default">{item.pct}%</Badge>
                </div>
                <p className="text-xl font-semibold tabular-nums text-[hsl(var(--foreground))]">
                  {item.count} чел.
                </p>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[hsl(var(--secondary))]">
                  <div
                    className={`h-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Users Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-[hsl(var(--foreground))]">
            <Users className="h-4 w-4 text-[hsl(var(--primary))]" />
            Зарегистрированные пользователи ({usersList.length})
          </h2>
          <span className="text-xs text-[hsl(var(--muted-foreground))]">PostgreSQL</span>
        </div>

        <div className="overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.5)] text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                <tr>
                  <th className="px-4 py-3">Пользователь</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Вход</th>
                  <th className="px-4 py-3">Роль</th>
                  <th className="px-4 py-3">Регистрация</th>
                  <th className="px-4 py-3">Последний вход</th>
                  <th className="px-4 py-3">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {usersList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[hsl(var(--muted-foreground))]">
                      Загрузка пользователей из PostgreSQL...
                    </td>
                  </tr>
                ) : (
                  usersList.map((u) => (
                    <tr key={u.id} className="transition-colors hover:bg-[hsl(var(--secondary)/0.35)]">
                      <td className="px-4 py-3 font-medium text-[hsl(var(--foreground))]">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[hsl(var(--secondary))] text-xs font-semibold text-[hsl(var(--foreground))] border border-[hsl(var(--border))]">
                            {u.full_name.charAt(0).toUpperCase()}
                          </div>
                          <span className="truncate">{u.full_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[hsl(var(--muted-foreground))]">{u.email}</td>
                      <td className="px-4 py-3">
                        {u.oauth_provider === "google" ? (
                          <Badge variant="primary">Google</Badge>
                        ) : u.oauth_provider === "github" ? (
                          <Badge variant="default">GitHub</Badge>
                        ) : (
                          <Badge variant="secondary">Email</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={u.role === "admin" ? "warning" : "outline"}>{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">
                        {u.created_at ? formatDate(u.created_at) : "—"}
                      </td>
                      <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">
                        {u.last_login_at ? formatDate(u.last_login_at) : "Не активен"}
                      </td>
                      <td className="px-4 py-3">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                            <Check className="h-3.5 w-3.5" /> Активен
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-[hsl(var(--destructive))]">
                            <XCircle className="h-3.5 w-3.5" /> Заблокирован
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
