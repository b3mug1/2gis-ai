import { Bookmark, Compass, History, Moon, Search, Settings, Shield, Sun, UserRound } from "lucide-react";
import { NavLink } from "react-router-dom";
import { BrandMark } from "@/components/shared/BrandMark";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/features/auth/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export function DiscoveryHeader() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
  const links = [
    { to: "/", icon: Compass, label: t.sidebar.home },
    { to: "/chat", icon: Search, label: t.sidebar.chat },
    { to: "/favorites", icon: Bookmark, label: t.sidebar.favorites },
    { to: "/history", icon: History, label: t.sidebar.history },
    ...(user ? [{ to: "/settings", icon: Settings, label: t.sidebar.settings }] : []),
    ...(user?.role === "admin" ? [{ to: "/admin", icon: Shield, label: "Admin" }] : []),
  ];

  return (
    <header className="discover-header">
      <div className="discover-container discover-nav">
        <NavLink to="/" end className="discover-brand" aria-label="QalaMap">
          <BrandMark className="size-9 shrink-0" /> <span>QalaMap</span>
        </NavLink>
        <nav className="discover-nav-links" aria-label={t.sidebar.home}>
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end className="discover-nav-link" aria-label={label} title={label}>
              <Icon size={17} aria-hidden="true" /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="discover-account">
          <ThemeSwitcher className="discover-theme" />
          <button type="button" className="discover-avatar discover-mobile-theme" aria-label={t.theme[nextTheme]} onClick={() => setTheme(nextTheme)}>
            {nextTheme === "light" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <NavLink className="discover-avatar" to={user ? "/profile" : "/login"} aria-label={user ? t.sidebar.profile : t.login.signIn}>
            {user ? user.full_name.charAt(0).toUpperCase() : <UserRound size={17} />}
          </NavLink>
        </div>
      </div>
    </header>
  );
}
