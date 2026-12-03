"use client";

import { ArrowUpRight, Coffee, Compass, Heart, Salad, Users, Utensils } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

const CATEGORY_TAGS = [
  { label: "Суши и роллы", prompt: "Лучшие суши и роллы в Астане", icon: Utensils },
  { label: "Кофе и Wi-Fi", prompt: "Тихая кофейня с хорошим Wi-Fi для работы", icon: Coffee },
  { label: "Романтика", prompt: "Романтический ресторан для свидания", icon: Heart },
  { label: "Для компании", prompt: "Ресторан для большой компании друзей", icon: Users },
  { label: "С панорамным видом", prompt: "Панорамный ресторан с красивым видом на город", icon: Compass },
  { label: "Здоровая еда", prompt: "Здоровая еда и полезные обеды", icon: Salad },
];

export function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-2xl space-y-5">
      <div className="flex flex-wrap justify-center gap-1.5">
        {CATEGORY_TAGS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelect(item.prompt)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1.5 text-xs font-medium text-[hsl(var(--foreground))] transition-colors hover:border-[hsl(var(--primary)/0.5)] hover:bg-[hsl(var(--secondary))] cursor-pointer"
            >
              <Icon className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
          {t.chat.tryAsking}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {t.chat.prompts.map((promptText) => (
            <button
              key={promptText}
              type="button"
              onClick={() => onSelect(promptText)}
              className="group flex items-center justify-between gap-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3 text-left text-xs text-[hsl(var(--foreground))] transition-all duration-150 hover:border-[hsl(var(--primary)/0.5)] hover:bg-[hsl(var(--secondary)/0.5)] cursor-pointer"
            >
              <span className="line-clamp-2 leading-relaxed group-hover:text-[hsl(var(--primary))] transition-colors">
                {promptText}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--muted-foreground))] opacity-50 transition-all group-hover:text-[hsl(var(--primary))] group-hover:opacity-100" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
