import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Clock3, Loader2, Search, Sparkles, X } from "lucide-react";
import { animateOverlayEnter } from "@/lib/motion";
import { cn } from "@/utils/cn";

interface PlaceSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  placeholder: string;
  actionLabel: string;
  suggestions: string[];
  isSuggestLoading: boolean;
  suggestLoadingLabel: string;
  quickPrompts: { text: string; isHistory?: boolean }[];
}

export function PlaceSearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  actionLabel,
  suggestions,
  isSuggestLoading,
  suggestLoadingLabel,
  quickPrompts,
}: PlaceSearchBarProps) {
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showDropdown = focused && (suggestions.length > 0 || isSuggestLoading);

  useEffect(() => {
    if (showDropdown && dropdownRef.current) {
      animateOverlayEnter(dropdownRef.current);
    }
  }, [showDropdown, suggestions.length]);

  return (
    <div className="w-full max-w-3xl space-y-3.5">
      <div
        ref={wrapperRef}
        className="relative z-30"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false);
          }
        }}
      >
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) {
              setFocused(false);
              onSubmit(value.trim());
            }
          }}
          className={cn(
            "flex items-center gap-2 sm:gap-3 min-h-[58px] sm:min-h-[64px] pl-4 sm:pl-5 pr-2 py-2 rounded-full border bg-[hsl(var(--card))] transition-all duration-200",
            focused
              ? "border-[hsl(var(--primary))] shadow-[0_8px_28px_rgba(0,0,0,0.10),0_0_0_3px_hsl(var(--primary)/0.14)]"
              : "border-[hsl(var(--border))] shadow-[0_3px_14px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.09)]"
          )}
        >
          <Search
            size={20}
            aria-hidden="true"
            className={cn(
              "shrink-0 transition-colors duration-150",
              focused ? "text-[hsl(var(--primary))]" : "text-[hsl(var(--muted-foreground))]"
            )}
          />

          <input
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setFocused(false);
                inputRef.current?.blur();
              }
            }}
            aria-label={actionLabel}
            placeholder={placeholder}
            enterKeyHint="search"
            className="flex-1 min-w-0 min-h-[42px] bg-transparent text-sm sm:text-base text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none"
          />

          {value.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                inputRef.current?.focus();
              }}
              aria-label="Очистить"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          )}

          <button
            type="submit"
            disabled={!value.trim()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[48px] px-4 sm:px-5 rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs hover:bg-[hsl(var(--primary)/0.92)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
          >
            <Sparkles size={15} aria-hidden="true" className="hidden sm:block" />
            <span className="hidden sm:inline">{actionLabel}</span>
            <ArrowRight size={17} aria-hidden="true" className="sm:hidden" />
          </button>
        </form>

        {showDropdown && (
          <div
            ref={dropdownRef}
            className="absolute left-0 right-0 top-[calc(100%+8px)] rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-2 shadow-[var(--discover-shadow-elevated)]"
          >
            {isSuggestLoading && (
              <div
                role="status"
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-[hsl(var(--muted-foreground))]"
              >
                <Loader2 size={15} className="animate-spin text-[hsl(var(--primary))]" />
                <span>{suggestLoadingLabel}</span>
              </div>
            )}

            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFocused(false);
                  onSubmit(item);
                }}
                className="flex w-full items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl text-left text-sm font-medium text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))] transition-colors cursor-pointer"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))]">
                  <Search size={14} aria-hidden="true" />
                </span>
                <span className="truncate">{item}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {quickPrompts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {quickPrompts.map((prompt, index) => (
            <button
              key={`${prompt.text}-${index}`}
              type="button"
              onClick={() => onSubmit(prompt.text)}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-xs font-medium text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary)/0.4)] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary)/0.7)] transition-all cursor-pointer"
            >
              {prompt.isHistory ? (
                <Clock3 size={12} aria-hidden="true" className="shrink-0 text-[hsl(var(--primary))]" />
              ) : (
                <ArrowUpRight size={12} aria-hidden="true" className="shrink-0 text-[hsl(var(--muted-foreground))]" />
              )}
              <span className="truncate max-w-[240px] sm:max-w-none">{prompt.text}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
