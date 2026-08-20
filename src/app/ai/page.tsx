"use client";

import { useState } from "react";
import { MessageCircle, ScanSearch } from "lucide-react";
import AIChat from "@/components/ai/AIChat";
import ImageBookScanner from "@/components/ai/ImageBookScanner";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "chat", label: "Chat", icon: MessageCircle },
  { value: "scan", label: "Scan a Cover", icon: ScanSearch },
] as const;

type Tab = (typeof TABS)[number]["value"];

export default function AIPage() {
  const [tab, setTab] = useState<Tab>("chat");

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col">
      {/* A segmented control, matching Discover and the library shelves. These
          were underline tabs — the only control of their kind on the site, and
          the odd one out in every screenshot. */}
      <div className="paper-grain border-b border-border bg-surface-sunken">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div
            role="tablist"
            aria-label="AI tools"
            className="inline-flex rounded-md border border-border bg-surface p-1 shadow-e1"
          >
            {TABS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-2 text-meta font-medium transition-colors",
                  tab === value
                    ? "bg-accent text-accent-foreground shadow-e1"
                    : "text-muted hover:bg-surface-raised hover:text-foreground"
                )}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          <p className="hidden text-micro text-muted sm:block">Real titles, never invented</p>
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
