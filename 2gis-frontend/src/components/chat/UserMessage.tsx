"use client";

import { timeAgo } from "@/utils/format";
import type { ChatMessage } from "@/types/api";
import { useAuth } from "@/features/auth/AuthContext";

interface UserMessageProps {
  message: ChatMessage;
}

export function UserMessage({ message }: UserMessageProps) {
  const { user } = useAuth();
  const initial = user?.full_name?.charAt(0)?.toUpperCase() ?? "U";

  return (
    <div className="flex max-w-[82%] items-end gap-2.5">
      <div className="flex flex-col items-end gap-1">
        <div className="rounded-xl bg-[hsl(var(--primary))] px-3.5 py-2.5 text-sm font-medium leading-relaxed text-[hsl(var(--primary-foreground))] shadow-2xs">
          {message.content}
        </div>
        <span className="px-0.5 text-[10px] text-[hsl(var(--muted-foreground))]">
          {timeAgo(message.timestamp.toISOString())}
        </span>
      </div>
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] text-xs font-semibold text-[hsl(var(--foreground))]">
        {initial}
      </div>
    </div>
  );
}
