"use client";

import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ChatMessage, PlaceRecommendation } from "@/types/api";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { SuggestedPrompts } from "./SuggestedPrompts";
import { MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const isEmpty = messages.length === 0;

  return (
    <div className="flex-1 overflow-y-auto">
      {isEmpty && !isLoading ? (
        <div className="flex h-full min-h-[420px] flex-col items-center justify-center px-4 py-8 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--primary))] shadow-2xs"
          >
            <MapPin className="h-5 w-5" />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            className="mb-2 text-xl font-semibold tracking-tight text-[hsl(var(--foreground))] sm:text-2xl"
          >
            {t.chat.emptyTitle}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mb-6 max-w-md text-xs leading-relaxed text-[hsl(var(--muted-foreground))] sm:text-sm"
          >
            {t.chat.emptySub}
          </motion.p>
          <SuggestedPrompts onSelect={onPromptSelect} />
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-5 px-4 py-5 sm:px-6">
          <AnimatePresence initial={false}>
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
          </AnimatePresence>
          {isLoading && !messages.some((m) => m.isStreaming) && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
