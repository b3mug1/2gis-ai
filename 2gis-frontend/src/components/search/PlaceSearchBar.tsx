import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Clock3, Loader2, Search, X } from "lucide-react";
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
  clearLabel: string;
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
  clearLabel,
  quickPrompts,
}: PlaceSearchBarProps) {
  const [focused, setFocused] = useState(false);
  const suggestionsId = useId();
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showDropdown = focused && (suggestions.length > 0 || isSuggestLoading);
  const activeIndex = highlighted === null ? -1 : suggestions.indexOf(highlighted);

  useEffect(() => {
    if (showDropdown && dropdownRef.current) {
      animateOverlayEnter(dropdownRef.current);
    }
  }, [showDropdown, suggestions.length]);

  return (
    <div className="w-full max-w-3xl space-y-3.5">
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false);
            setHighlighted(null);
          }
        }}
      >
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const query = showDropdown && activeIndex >= 0 ? suggestions[activeIndex] : value.trim();
            if (query) {
              setFocused(false);
              setHighlighted(null);
              onSubmit(query);
            }
          }}
          className={cn(
            "flex min-h-16 items-center gap-2 rounded-2xl border bg-[hsl(var(--card))] py-2 pl-3 pr-2 transition-[border-color,box-shadow] duration-200 sm:gap-3 sm:pl-5",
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
            onChange={(e) => {
              setHighlighted(null);
              setFocused(true);
              onChange(e.target.value);
            }}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setFocused(false);
                setHighlighted(null);
              }
              if ((e.key === "ArrowDown" || e.key === "ArrowUp") && suggestions.length && !e.nativeEvent.isComposing) {
                e.preventDefault();
                setFocused(true);
                const next = e.key === "ArrowDown"
                  ? (activeIndex + 1) % suggestions.length
                  : (activeIndex <= 0 ? suggestions.length - 1 : activeIndex - 1);
                setHighlighted(suggestions[next]);
              }
            }}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? suggestionsId : undefined}
            aria-activedescendant={showDropdown && activeIndex >= 0 ? `${suggestionsId}-${activeIndex}` : undefined}
            aria-label={actionLabel}
            placeholder={placeholder}
            enterKeyHint="search"
            className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none"
          />

          {value.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setHighlighted(null);
                inputRef.current?.focus();
              }}
              aria-label={clearLabel}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          )}

          <button
            type="submit"
            aria-label={actionLabel}
            disabled={!value.trim()}
            className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[hsl(var(--primary))] px-4 text-sm font-semibold text-[hsl(var(--primary-foreground))] transition-colors hover:bg-[hsl(var(--primary)/0.92)] disabled:cursor-not-allowed disabled:opacity-60"
          >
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

            <div id={suggestionsId} role="listbox" aria-label={actionLabel} aria-busy={isSuggestLoading}>
            {suggestions.map((item, index) => (
              <div
                key={item}
                id={`${suggestionsId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFocused(false);
                  setHighlighted(null);
                  onSubmit(item);
                }}
                className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))] aria-selected:bg-[hsl(var(--secondary))]"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))]">
                  <Search size={14} aria-hidden="true" />
                </span>
                <span className="truncate">{item}</span>
              </div>
            ))}
            </div>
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
              className="inline-flex min-h-10 min-w-0 max-w-full cursor-pointer items-center gap-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1 text-xs font-medium text-[hsl(var(--muted-foreground))] transition-colors hover:border-[hsl(var(--primary)/0.4)] hover:text-[hsl(var(--foreground))]"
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
