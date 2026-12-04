import { useEffect, useId, useRef, useState } from "react";
import {
  Bookmark,
  Compass,
  History,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { BrandMark } from "@/components/shared/BrandMark";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/features/auth/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { animateOverlayEnter } from "@/lib/motion";
import { cn } from "@/utils/cn";

export function DiscoveryHeader() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const menuLabel = {
    ru: mobileMenuOpen ? "Закрыть меню" : "Открыть меню",
    en: mobileMenuOpen ? "Close menu" : "Open menu",
    kz: mobileMenuOpen ? "Мәзірді жабу" : "Мәзірді ашу",
  }[language];
  const nextTheme = resolvedTheme === "dark" ? "light" : "dark";

  const links = [
    { to: "/", icon: Compass, label: t.sidebar.home },
    { to: "/chat", icon: Search, label: t.sidebar.chat },
    { to: "/favorites", icon: Bookmark, label: t.sidebar.favorites },
    { to: "/history", icon: History, label: t.sidebar.history },
    ...(user ? [{ to: "/settings", icon: Settings, label: t.sidebar.settings }] : []),
    ...(user?.role === "admin" ? [{ to: "/admin", icon: Shield, label: "Admin" }] : []),
  ];

  useEffect(() => {
    if (mobileMenuOpen && mobileMenuRef.current) {
      animateOverlayEnter(mobileMenuRef.current);
    }
  }, [mobileMenuOpen]);

  return (
    <header className="discover-header" onKeyDown={(event) => {
      if (event.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
        toggleRef.current?.focus();
      }
    }}>
      <div className="discover-container flex h-16 sm:h-[72px] items-center justify-between gap-3">
        {/* Brand */}
        <NavLink
          to="/"
          end
          className="inline-flex items-center gap-2.5 shrink-0 text-lg sm:text-xl font-bold tracking-[-0.04em] text-[hsl(var(--foreground))] hover:opacity-90 transition-opacity"
          aria-label="QalaMap"
        >
          <BrandMark className="size-8 sm:size-9 shrink-0" />
          <span>QalaMap</span>
        </NavLink>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-1" aria-label={t.sidebar.home}>
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all duration-150",
                  isActive
                    ? "bg-[hsl(var(--secondary))] text-[hsl(var(--foreground))]"
                    : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary)/0.7)] hover:text-[hsl(var(--foreground))]"
                )
              }
            >
              <Icon size={16} aria-hidden="true" className="shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:block">
            <LanguageSwitcher />
          </div>

          <ThemeSwitcher className="hidden sm:inline-flex" />

          <button
            type="button"
            onClick={() => setTheme(nextTheme)}
            aria-label={t.theme[nextTheme]}
            className="sm:hidden inline-flex size-10 items-center justify-center rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))] transition-colors cursor-pointer"
          >
            {nextTheme === "light" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Airbnb-style Account Pill */}
          <NavLink
            to={user ? "/profile" : "/login"}
            aria-label={user ? t.sidebar.profile : t.login.signIn}
            className="inline-flex items-center justify-center sm:justify-start gap-2 size-10 sm:w-auto sm:h-auto sm:min-h-[42px] sm:pl-3 sm:pr-1.5 sm:py-1 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] shadow-2xs hover:shadow-sm transition-all shrink-0"
          >
            <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate">
              {user ? user.full_name.split(" ")[0] : t.login.signIn}
            </span>
            <span className="flex size-8 items-center justify-center rounded-full bg-[hsl(var(--foreground))] text-[hsl(var(--background))] text-xs font-bold shrink-0">
              {user ? user.full_name.charAt(0).toUpperCase() : <UserRound size={15} />}
            </span>
          </NavLink>

          {/* Mobile Menu Toggle */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={menuLabel}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? menuId : undefined}
            className="xl:hidden inline-flex size-11 items-center justify-center rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Navigation */}
      {mobileMenuOpen && (
        <div
          id={menuId}
          ref={mobileMenuRef}
          className="xl:hidden border-t border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 py-3 space-y-2 shadow-lg"
        >
          <nav className="grid grid-cols-2 gap-1.5" aria-label={t.sidebar.home}>
            {links.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]"
                      : "text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]"
                  )
                }
              >
                <Icon size={17} aria-hidden="true" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="pt-2 border-t border-[hsl(var(--border))] flex items-center justify-between">
            <span className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
              {t.settings.language}
            </span>
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  );
}
