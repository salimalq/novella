"use client";

import { useState } from "react";
import { MessageCircle, ScanSearch } from "lucide-react";
import AIChat from "@/components/ai/AIChat";
import ImageBookScanner from "@/components/ai/ImageBookScanner";
import { cn } from "@/lib/utils";

export default function AIPage() {
  const [tab, setTab] = useState<"chat" | "scan">("chat");

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col">
      <div className="border-b border-border px-4 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-2xl gap-1">
          <button
            onClick={() => setTab("chat")}
            className={cn(
              "flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-meta font-medium transition-colors",
              tab === "chat" ? "border-accent text-accent" : "border-transparent text-muted hover:text-foreground"
            )}
          >
            <MessageCircle size={15} /> Chat
          </button>
          <button
            onClick={() => setTab("scan")}
            className={cn(
              "flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-meta font-medium transition-colors",
              tab === "scan" ? "border-accent text-accent" : "border-transparent text-muted hover:text-foreground"
            )}
          >
            <ScanSearch size={15} /> Scan a Cover
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        {tab === "chat" ? (
          <AIChat />
        ) : (
          <div className="h-full overflow-y-auto">
            <ImageBookScanner />
          </div>
        )}
      </div>
    </div>
  );
}
