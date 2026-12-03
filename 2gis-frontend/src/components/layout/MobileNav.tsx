import { Link, useLocation } from "react-router-dom";
import { Bookmark, History, Home, MessageSquare, Settings } from "lucide-react";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/context/LanguageContext";

export function MobileNav() {
  const location = useLocation();
  const pathname = location.pathname;
  const { t } = useLanguage();

  const navItems = [
    { href: "/", icon: Home, label: t.sidebar.home },
    { href: "/chat", icon: MessageSquare, label: t.sidebar.chat },
    { href: "/favorites", icon: Bookmark, label: t.sidebar.favorites },
    { href: "/history", icon: History, label: t.sidebar.history },
    { href: "/settings", icon: Settings, label: t.sidebar.settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[hsl(var(--border))] bg-[hsl(var(--card)/0.96)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-1 py-1.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              to={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[10px] font-medium transition-colors min-w-0",
                active
                  ? "text-[hsl(var(--primary))] font-semibold"
                  : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "stroke-[2.2px] text-[hsl(var(--primary))]" : "stroke-[1.75px]"
                )}
              />
              <span className="truncate max-w-full">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
