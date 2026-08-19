"use client";

import { Sparkles, User } from "lucide-react";
import { ChatMessage } from "@/lib/types";
import RecommendationCard from "./RecommendationCard";
import { cn } from "@/lib/utils";

export default function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-secondary-soft text-secondary" : "bg-accent-soft text-accent"
        )}
      >
        {isUser ? <User size={15} /> : <Sparkles size={15} />}
      </div>

      <div className={cn("flex max-w-[85%] flex-col gap-3 sm:max-w-[75%]", isUser && "items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
            isUser
              ? "rounded-tr-sm bg-accent text-accent-foreground"
              : "rounded-tl-sm bg-surface-raised text-foreground"
          )}
        >
          {message.pending ? (
            <span className="flex items-center gap-1.5 text-muted">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
            </span>
          ) : (
            <p className="whitespace-pre-line">{message.text}</p>
          )}
        </div>

        {message.books && message.books.length > 0 && (
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap">
            {message.books.map((book) => (
              <RecommendationCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
