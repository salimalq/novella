"use client";

import { motion } from "framer-motion";
import { BookHeart, User } from "lucide-react";
import { ChatMessage } from "@/lib/types";
import RecommendationCard from "./RecommendationCard";
import { DUR, EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR.slow, ease: EASE_OUT }}
      className={cn("flex gap-3", isUser && "flex-row-reverse")}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-e1",
          isUser ? "bg-surface-raised text-muted" : "bg-accent-soft text-accent"
        )}
        aria-hidden="true"
      >
        {isUser ? <User size={14} /> : <BookHeart size={15} />}
      </div>

      <div className={cn("flex max-w-[85%] flex-col gap-3.5 sm:max-w-[80%]", isUser && "items-end")}>
        <div
          className={cn(
            "rounded-md px-4 py-3 text-meta leading-relaxed",
            isUser
              ? "rounded-tr-sm bg-accent text-accent-foreground"
              : "rounded-tl-sm bg-surface-raised text-foreground"
          )}
        >
          {message.pending ? (
            <span className="flex items-center gap-1.5 py-0.5 text-muted" aria-label="Thinking">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
            </span>
          ) : (
            <p className="whitespace-pre-line text-pretty">{message.text}</p>
          )}
        </div>

        {message.books && message.books.length > 0 && (
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap">
            {message.books.map((book, i) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: DUR.slow, ease: EASE_OUT, delay: 0.08 + i * 0.06 }}
                className="w-full sm:w-auto"
              >
                <RecommendationCard book={book} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
