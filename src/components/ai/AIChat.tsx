"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, RotateCcw } from "lucide-react";
import { ChatMessage } from "@/lib/types";
import ChatBubble from "./ChatBubble";
import Button from "@/components/ui/Button";
import { useLibraryStore } from "@/store/library-store";

const SUGGESTED_PROMPTS = [
  "What should I read next?",
  "Find me a mystery with a surprising ending.",
  "I loved Harry Potter — give me books with a similar feeling but darker.",
  "Books similar to what I've read",
  "I want a short fantasy book.",
];

function uid() {
  return Math.random().toString(36).slice(2);
}

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [configError, setConfigError] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const myBooks = useLibraryStore((s) => s.myBooks);
  const wantToRead = useLibraryStore((s) => s.wantToRead);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMessage: ChatMessage = { id: uid(), role: "user", text: trimmed };
    const pendingId = uid();
    const nextHistory = [...messages, userMessage];

    setMessages([...nextHistory, { id: pendingId, role: "assistant", text: "", pending: true }]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          library:
            myBooks.length > 0 || wantToRead.length > 0
              ? {
                  myBooks: myBooks.map((e) => ({ title: e.book.title, authors: e.book.authors })),
                  wantToRead: wantToRead.map((e) => ({ title: e.book.title, authors: e.book.authors })),
                }
              : undefined,
        }),
      });

      if (res.status === 503) {
        setConfigError(true);
        setMessages(nextHistory);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error);
      }

      const data = await res.json();
      setMessages([
        ...nextHistory,
        { id: pendingId, role: "assistant", text: data.reply, books: data.books ?? [] },
      ]);
    } catch (err) {
      setMessages([
        ...nextHistory,
        {
          id: pendingId,
          role: "assistant",
          text:
            err instanceof Error && err.message
              ? err.message
              : "Something went wrong reaching the AI assistant. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent shadow-e1">
              <Sparkles size={24} />
            </div>
            <h2 className="font-display text-h2 font-semibold tracking-tight">Your reading companion</h2>
            <p className="mt-2.5 max-w-md text-body leading-relaxed text-muted text-pretty">
              Describe a mood, a plot, or a book you loved. Every recommendation is a real book
              from the catalogue — never invented.
            </p>

            <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  className="group rounded-md border border-border bg-surface px-4 py-3 text-left text-meta text-muted shadow-e1 transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:text-foreground"
                >
                  <span className="mr-1.5 text-accent opacity-60 transition-opacity group-hover:opacity-100">
                    &ldquo;
                  </span>
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-7">
            {messages.map((m) => (
              <ChatBubble key={m.id} message={m} />
            ))}
            {configError && (
              <div className="rounded-md border border-dashed border-border bg-surface-raised p-4 text-meta text-muted">
                The AI assistant isn&apos;t configured yet. Add a{" "}
                <code className="rounded-sm bg-background px-1.5 py-0.5 text-micro">GROQ_API_KEY</code> to{" "}
                <code className="rounded-sm bg-background px-1.5 py-0.5 text-micro">.env.local</code> to enable it.
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-border bg-background px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-2xl">
          {messages.length > 0 && (
            <button
              onClick={() => {
                setMessages([]);
                setConfigError(false);
              }}
              className="mb-2.5 flex items-center gap-1.5 rounded-sm text-micro font-medium text-muted transition-colors hover:text-accent"
            >
              <RotateCcw size={12} /> Start a new conversation
            </button>
          )}
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask for a recommendation…"
              rows={1}
              aria-label="Message the AI librarian"
              className="max-h-32 flex-1 resize-none rounded-md border border-border bg-surface px-4 py-3 text-meta outline-none transition-[box-shadow,border-color] focus:border-accent/40 focus:shadow-e2"
            />
            <Button type="submit" size="icon" disabled={sending || !input.trim()} aria-label="Send message">
              <Send size={16} />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
