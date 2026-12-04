import { useRef, useEffect } from "react";
import { MapPin } from "lucide-react";
import { useReveal } from "@/hooks/useReveal";
import { useLanguage } from "@/context/LanguageContext";
import type { ChatMessage, PlaceRecommendation } from "@/types/api";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { SuggestedPrompts } from "./SuggestedPrompts";

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onPromptSelect: (prompt: string) => void;
  selectedCompareIds?: string[];
  selectedPlaceId?: string | null;
  onSelectPlace?: (placeId: string) => void;
  onToggleCompare?: (place: PlaceRecommendation) => void;
}

export function ChatWindow({
  messages,
  isLoading,
  onPromptSelect,
  selectedCompareIds,
  selectedPlaceId,
  onSelectPlace,
  onToggleCompare,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const isEmpty = messages.length === 0;
  const emptyRef = useReveal<HTMLDivElement>("[data-welcome]", isEmpty);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto">
      {isEmpty && !isLoading ? (
        <div
          ref={emptyRef}
          className="flex min-h-full flex-col items-center px-4 py-6 text-center sm:px-6"
        >
          <div className="my-auto flex w-full max-w-lg flex-col items-center">
            <div
              data-welcome
              className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--primary))] shadow-2xs"
            >
              <MapPin className="h-5 w-5" />
            </div>
            <h2
              data-welcome
              className="mb-2 text-xl font-bold tracking-tight text-[hsl(var(--foreground))] sm:text-2xl"
            >
              {t.chat.emptyTitle}
            </h2>
            <p
              data-welcome
              className="mb-6 max-w-md text-xs leading-relaxed text-[hsl(var(--muted-foreground))] sm:text-sm"
            >
              {t.chat.emptySub}
            </p>
            <div data-welcome className="w-full">
              <SuggestedPrompts onSelect={onPromptSelect} />
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-5 px-4 py-5 sm:px-6">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              selectedCompareIds={selectedCompareIds}
              selectedPlaceId={selectedPlaceId}
              onSelectPlace={onSelectPlace}
              onToggleCompare={onToggleCompare}
            />
          ))}
          {isLoading && !messages.some((m) => m.isStreaming) && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
