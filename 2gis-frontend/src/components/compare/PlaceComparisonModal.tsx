"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { useReveal } from "@/hooks/useReveal";
import { Check, Info, Sparkles, Trophy, X } from "lucide-react";
import { Rating } from "@/components/shared/Rating";
import { PriceBadge } from "@/components/shared/PriceBadge";
import type { ComparePlacesResponse, PlaceRecommendation } from "@/types/api";
import { Badge } from "@/components/ui/badge";

interface PlaceComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  places: PlaceRecommendation[];
  comparisonData: ComparePlacesResponse | null;
  isLoading: boolean;
}

function ComparisonPanel({ children }: { children: ReactNode }) {
  const panel = useReveal<HTMLDivElement>("");
  return <div ref={panel} className="flex max-h-[85dvh] flex-col overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-xl">{children}</div>;
}

export function PlaceComparisonModal({
  isOpen,
  onClose,
  places,
  comparisonData,
  isLoading,
}: PlaceComparisonModalProps) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="discover-dialog-overlay fixed inset-0 z-50 bg-black/45" />
        <Dialog.Content className="discover-dialog fixed inset-x-4 top-1/2 z-50 mx-auto max-w-4xl -translate-y-1/2 outline-none">
          <ComparisonPanel>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <Dialog.Title className="text-base font-semibold tracking-tight text-[hsl(var(--foreground))]">
                  AI Сравнение заведений
                </Dialog.Title>
                <Dialog.Description className="text-xs text-[hsl(var(--muted-foreground))]">
                  Сравниваем {places.length} заведений 2GIS по отзывам и критериям
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="min-h-0 flex-1 overflow-y-auto p-5 space-y-5 bg-[hsl(var(--background)/0.5)]">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                  <Sparkles className="h-5 w-5 animate-spin" />
                </div>
                <p className="text-sm font-semibold text-[hsl(var(--foreground))]">
                  Анализируем места с помощью ИИ...
                </p>
                <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                  Изучаем отзывы, атмосферу и критерии выбора
                </p>
              </div>
            ) : comparisonData ? (
              <>
                <div className="rounded-xl border border-[hsl(var(--primary)/0.25)] bg-[hsl(var(--primary)/0.06)] p-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-[hsl(var(--primary))]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--primary))]">
                      ИИ Вердикт
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[hsl(var(--foreground))]">
                    {comparisonData.verdict}
                  </p>
                </div>

                {comparisonData.key_differences.length > 0 && (
                  <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
                    <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                      Ключевые отличия
                    </h4>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {comparisonData.key_differences.map((diff, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-[hsl(var(--foreground))]">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[hsl(var(--primary))]" />
                          <span>{diff}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {places.map((place) => {
                    const compItem = comparisonData.comparisons.find(
                      (c) => c.place_id === place.place_id
                    );
                    const isWinner = comparisonData.winner_place_id === place.place_id;

                    return (
                      <div
                        key={place.place_id}
                        className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all ${
                          isWinner
                            ? "border-[hsl(var(--primary))] bg-[hsl(var(--card))] shadow-sm"
                            : "border-[hsl(var(--border))] bg-[hsl(var(--card))]"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <h3 className="text-sm font-semibold text-[hsl(var(--foreground))]">
                              {place.name}
                            </h3>
                            {isWinner && (
                              <Badge variant="primary" className="shrink-0">
                                <Trophy className="h-3 w-3" />
                                Лидер
                              </Badge>
                            )}
                          </div>

                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <Rating value={place.rating} />
                            <PriceBadge level={place.price_category} />
                          </div>

                          {compItem?.best_for && (
                            <div className="mb-3 rounded-md bg-[hsl(var(--secondary))] px-2.5 py-1 text-[11px] font-medium text-[hsl(var(--primary))]">
                              {compItem.best_for}
                            </div>
                          )}

                          <div className="mb-3 space-y-1.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                              Плюсы
                            </p>
                            {(compItem?.pros || place.pros).map((pro, i) => (
                              <div key={i} className="flex items-start gap-1.5 text-xs text-[hsl(var(--foreground))]">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                <span>{pro}</span>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-1.5">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                              Минусы
                            </p>
                            {(compItem?.cons || place.cons).map((con, i) => (
                              <div key={i} className="flex items-start gap-1.5 text-xs text-[hsl(var(--muted-foreground))]">
                                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                <span>{con}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {place.address && (
                          <p className="mt-3 truncate border-t border-[hsl(var(--border))] pt-2.5 text-[11px] text-[hsl(var(--muted-foreground))]">
                            {place.address}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-sm text-[hsl(var(--muted-foreground))]">
                Не удалось загрузить сравнение. Попробуйте ещё раз.
              </div>
            )}
          </div>
          </ComparisonPanel>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
