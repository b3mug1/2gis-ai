"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy, Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";
import type { ChatMessage, PlaceRecommendation } from "@/types/api";
import { SearchResults } from "@/components/search/SearchResults";
import { timeAgo } from "@/utils/format";

interface AIMessageProps {
  message: ChatMessage;
  selectedCompareIds?: string[];
  selectedPlaceId?: string | null;
  onSelectPlace?: (placeId: string) => void;
  onToggleCompare?: (place: PlaceRecommendation) => void;
}

function useStreamText(fullText: string, isStreaming: boolean) {
  const [streamedLen, setStreamedLen] = useState(isStreaming ? 0 : fullText.length);

  useEffect(() => {
    if (!isStreaming) return;
    let i = 0;
    const interval = setInterval(() => {
      i += 4;
      setStreamedLen(Math.min(i, fullText.length));
      if (i >= fullText.length) clearInterval(interval);
    }, 16);

    return () => clearInterval(interval);
  }, [fullText, isStreaming]);

  const displayed = isStreaming ? fullText.slice(0, streamedLen) : fullText;
  const done = !isStreaming || streamedLen >= fullText.length;
  return { displayed, done };
}

export function AIMessage({
  message,
  selectedCompareIds,
  selectedPlaceId,
  onSelectPlace,
  onToggleCompare,
}: AIMessageProps) {
  const { displayed, done } = useStreamText(message.content, message.isStreaming ?? false);
  const [copied, setCopied] = useState(false);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="flex w-full items-start gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-2xs">
        <Sparkles className="h-3.5 w-3.5" />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        {displayed && (
          <div className="group relative">
            <div
              className={cn(
                "rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3 text-[hsl(var(--foreground))] shadow-2xs",
                "chat-prose",
                !done && message.isStreaming && "typing-cursor"
              )}
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const isBlock = match != null;
                    return isBlock ? (
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-lg text-xs"
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {displayed}
              </ReactMarkdown>
            </div>

            {done && (
              <button
                type="button"
                onClick={copyText}
                className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] opacity-0 transition-opacity group-hover:opacity-100 hover:text-[hsl(var(--foreground))] cursor-pointer"
                aria-label="Copy response"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            )}
          </div>
        )}

        {done && message.searchResponse && (
          <SearchResults
            data={message.searchResponse}
            selectedCompareIds={selectedCompareIds}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={onSelectPlace}
            onToggleCompare={onToggleCompare}
          />
        )}

        <span className="block px-0.5 text-[10px] text-[hsl(var(--muted-foreground))]">
          {timeAgo(message.timestamp.toISOString())}
        </span>
      </div>
    </div>
  );
}
