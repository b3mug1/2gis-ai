import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/context/LanguageContext";

export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  const activeTheme = resolvedTheme ?? theme ?? "light";

  const themes = [
    { id: "light" as const, icon: Sun, label: t.theme.light },
    { id: "dark" as const, icon: Moon, label: t.theme.dark },
  ];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] p-0.5 text-xs font-medium",
        className
      )}
      role="group"
      aria-label="Theme switcher"
    >
      {themes.map(({ id, icon: Icon, label }) => {
        const isActive = activeTheme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-label={`${label} theme`}
            aria-pressed={isActive}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 cursor-pointer",
              isActive
                ? "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] shadow-2xs"
                : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
