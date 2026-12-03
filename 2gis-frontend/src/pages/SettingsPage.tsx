import { useEffect, useState, type ElementType, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Bug,
  FileText,
  Globe,
  LogOut,
  Moon,
  PencilLine,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { useAuth } from "@/features/auth/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { queryClient } from "@/lib/queryClient";
import { toast } from "@/components/ui/toaster";
import { useLanguage } from "@/context/LanguageContext";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

const APP_VERSION = "0.1.0";
const NOTIFICATIONS_KEY = "settings_notifications_nearby";

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
      <div className="border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.4)] px-5 py-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
          {title}
        </h2>
      </div>
      <div className="divide-y divide-[hsl(var(--border))]">{children}</div>
    </section>
  );
}

function SettingsRow({
  icon: Icon,
  label,
  description,
  action,
}: {
  icon: ElementType;
  label: string;
  description?: string;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-[hsl(var(--secondary)/0.3)] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[hsl(var(--foreground))]">{label}</p>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="shrink-0 self-end sm:self-center">{action}</div>
    </div>
  );
}

function Toggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors duration-150 cursor-pointer",
        enabled
          ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]"
          : "border-[hsl(var(--border))] bg-[hsl(var(--secondary))]"
      )}
      aria-label={label}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-150",
          enabled ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}

export function SettingsPage() {
  const { logout } = useAuth();
  const { lowLight, setLowLight } = useTheme();
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [clearConfirm, setClearConfirm] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(NOTIFICATIONS_KEY) === "1";
  });
  const [policyExpanded, setPolicyExpanded] = useState(false);

  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_KEY, notificationsEnabled ? "1" : "0");
  }, [notificationsEnabled]);

  async function handleLogout() {
    await logout();
    toast.info(t.settings.signedOut);
    navigate("/login", { replace: true });
  }

  function clearCache() {
    queryClient.clear();
    toast.success(t.settings.cacheCleared);
    setClearConfirm(false);
  }

  function openMail(subject: string) {
    const mailto = `mailto:support@cityguide.ai?subject=${encodeURIComponent(subject)}`;
    window.location.href = mailto;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      <PageHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        icon={<Settings className="h-5 w-5" />}
      />

      <div className="space-y-5">
        <SettingsSection title={t.settings.appearance}>
          <SettingsRow
            icon={Moon}
            label={t.settings.visualTheme}
            description={t.settings.visualThemeSub}
            action={<ThemeSwitcher />}
          />
          <SettingsRow
            icon={Wand2}
            label={t.settings.lowLight}
            description={t.settings.lowLightSub}
            action={<Toggle enabled={lowLight} onChange={setLowLight} label={t.settings.lowLight} />}
          />
        </SettingsSection>

        <SettingsSection title={t.settings.localization}>
          <SettingsRow
            icon={Globe}
            label={t.settings.language}
            description={t.settings.languageSub}
            action={
              <div className="inline-flex items-center rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] p-0.5">
                {(
                  [
                    { code: "ru", label: "Русский" },
                    { code: "en", label: "English" },
                    { code: "kz", label: "Қазақша" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    className={cn(
                      "rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      language === item.code
                        ? "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] shadow-2xs"
                        : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            }
          />
        </SettingsSection>

        <SettingsSection title={t.settings.notifications}>
          <SettingsRow
            icon={Bell}
            label={t.settings.notificationsNearby}
            description={t.settings.notificationsNearbySub}
            action={
              <Toggle
                enabled={notificationsEnabled}
                onChange={setNotificationsEnabled}
                label={t.settings.notificationsNearby}
              />
            }
          />
        </SettingsSection>

        <SettingsSection title={t.settings.dataStorage}>
          <SettingsRow
            icon={Trash2}
            label={t.settings.clearCache}
            description={t.settings.clearCacheSub}
            action={
              clearConfirm ? (
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="xs" onClick={() => setClearConfirm(false)}>
                    {t.settings.cancel}
                  </Button>
                  <Button type="button" variant="destructiveOutline" size="xs" onClick={clearCache}>
                    {t.settings.confirm}
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="outline" size="xs" onClick={() => setClearConfirm(true)}>
                  {t.settings.clearCache}
                </Button>
              )
            }
          />
        </SettingsSection>

        <SettingsSection title={t.settings.account}>
          <SettingsRow
            icon={ShieldCheck}
            label={t.settings.changePassword}
            description={t.settings.changePasswordSub}
            action={
              <Button type="button" variant="outline" size="xs" onClick={() => navigate("/profile")}>
                {t.settings.changePassword}
              </Button>
            }
          />
          <SettingsRow
            icon={LogOut}
            label={t.settings.signOut}
            description={t.settings.signOutSub}
            action={
              <Button type="button" variant="destructiveOutline" size="xs" onClick={handleLogout}>
                {t.settings.signOut}
              </Button>
            }
          />
        </SettingsSection>

        <SettingsSection title={t.settings.support}>
          <SettingsRow
            icon={PencilLine}
            label={t.settings.sendFeedback}
            description={t.settings.sendFeedbackSub}
            action={
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => openMail("Feedback - City Guide AI")}
              >
                {t.settings.openEmail}
              </Button>
            }
          />
          <SettingsRow
            icon={Bug}
            label={t.settings.reportBug}
            description={t.settings.reportBugSub}
            action={
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => openMail("Bug Report - City Guide AI")}
              >
                {t.settings.openEmail}
              </Button>
            }
          />
          <SettingsRow
            icon={FileText}
            label={t.settings.privacyPolicy}
            description={t.settings.privacyPolicySub}
            action={
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setPolicyExpanded((v) => !v)}
              >
                {policyExpanded ? t.settings.hide : t.settings.open}
              </Button>
            }
          />

          {policyExpanded && (
            <div className="bg-[hsl(var(--secondary)/0.35)] px-5 py-4">
              <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                <p className="font-semibold text-[hsl(var(--foreground))]">
                  {t.settings.policyBriefTitle}
                </p>
                <p className="mt-1.5">{t.settings.policyBriefText}</p>
              </div>
            </div>
          )}
        </SettingsSection>

        <SettingsSection title={t.settings.aboutApp}>
          <SettingsRow
            icon={Sparkles}
            label={t.settings.appVersion}
            description={t.settings.appVersionSub}
            action={<Badge variant="default">v{APP_VERSION}</Badge>}
          />
        </SettingsSection>
      </div>
    </div>
  );
}
