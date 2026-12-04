import { useEffect, useRef } from "react";
import { animateOverlayEnter } from "@/lib/motion";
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
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    animateOverlayEnter(bubbleRef.current);
  }, []);

  return (
    <div
      ref={bubbleRef}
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
    </div>
  );
}
