"use client";

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import type { ChatMessage, PlaceRecommendation } from "@/types/api";
import { UserMessage } from "./UserMessage";
import { AIMessage } from "./AIMessage";

interface MessageBubbleProps {
  message: ChatMessage;
  selectedCompareIds?: string[];
  selectedPlaceId?: string | null;
  onSelectPlace?: (placeId: string) => void;
  onToggleCompare?: (place: PlaceRecommendation) => void;
}

export function MessageBubble({
  message,
  selectedCompareIds,
  selectedPlaceId,
  onSelectPlace,
  onToggleCompare,
}: MessageBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "flex w-full",
        message.role === "user" ? "justify-end" : "justify-start"
      )}
    >
      {message.role === "user" ? (
        <UserMessage message={message} />
      ) : (
        <AIMessage
          message={message}
          selectedCompareIds={selectedCompareIds}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={onSelectPlace}
          onToggleCompare={onToggleCompare}
        />
      )}
    </motion.div>
  );
}
