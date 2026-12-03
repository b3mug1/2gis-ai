import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bookmark,
  History,
  Home,
  LogOut,
  MapPin,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { useAuth } from "@/features/auth/AuthContext";
import { toast } from "@/components/ui/toaster";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const pathname = location.pathname;
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { href: "/", icon: Home, label: t.sidebar.home },
    { href: "/chat", icon: MessageSquare, label: t.sidebar.chat },
    { href: "/history", icon: History, label: t.sidebar.history },
    { href: "/favorites", icon: Bookmark, label: t.sidebar.favorites },
    { href: "/profile", icon: User, label: t.sidebar.profile },
    { href: "/settings", icon: Settings, label: t.sidebar.settings },
  ];

  if (user?.role === "admin") {
    navItems.push({ href: "/admin", icon: ShieldCheck, label: "Admin" });
  }

  async function handleLogout() {
    await logout();
    toast.info(t.settings.signedOut);
    navigate("/login");
  }

  return (
    <aside
      className={cn(
        "relative z-30 hidden h-dvh shrink-0 flex-col border-r border-[hsl(var(--border))] bg-[hsl(var(--sidebar-bg))] transition-[width] duration-200 ease-out md:flex sticky top-0 select-none",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-[hsl(var(--border))] px-3">
        <Link
          to="/"
          className={cn(
            "flex items-center gap-2.5 min-w-0 transition-opacity hover:opacity-85",
            collapsed && "mx-auto justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-2xs">
            <MapPin className="h-4 w-4" />
          </div>

          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold tracking-tight text-[hsl(var(--foreground))] truncate">
                City Guide <span className="text-[hsl(var(--primary))]">AI</span>
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
                2GIS Astana
              </span>
            </div>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] cursor-pointer"
            title="Свернуть панель"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-3">
        {!collapsed && (
          <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground)/0.75)]">
            Навигация
          </p>
        )}

        <nav className="space-y-0.5" aria-label="Primary navigation">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                to={href}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                  collapsed && "justify-center px-0 py-2.5",
                  active
                    ? "bg-[hsl(var(--primary)/0.08)] text-[hsl(var(--primary))] font-semibold"
                    : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    active
                      ? "text-[hsl(var(--primary))] stroke-[2.1]"
                      : "text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--foreground))] stroke-[1.75]"
                  )}
                />

                {!collapsed && <span className="truncate">{label}</span>}

                {active && !collapsed && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[hsl(var(--primary))]" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-[hsl(var(--border))] p-2.5">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] cursor-pointer"
              title="Развернуть панель"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => navigate("/profile")}
                title={user.full_name}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] text-xs font-semibold text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary)/0.4)] transition-colors cursor-pointer"
              >
                {user.full_name.charAt(0).toUpperCase()}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/login")}
                title="Войти"
                aria-label="Sign in"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] cursor-pointer"
              >
                <User className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : user ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-2">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer group"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[hsl(var(--secondary))] text-xs font-semibold text-[hsl(var(--foreground))] border border-[hsl(var(--border))]">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))] transition-colors">
                  {user.full_name}
                </p>
                <p className="truncate text-[11px] text-[hsl(var(--muted-foreground))]">{user.email}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--destructive)/0.1)] hover:text-[hsl(var(--destructive))] cursor-pointer"
              title={t.sidebar.logout}
              aria-label="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => navigate("/login")}
            className="w-full"
          >
            <User className="h-3.5 w-3.5" />
            <span>Войти в аккаунт</span>
          </Button>
        )}
      </div>
    </aside>
  );
}
