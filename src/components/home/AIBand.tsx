import Link from "next/link";
import { Sparkles, ScanLine, MessagesSquare, ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const CAPABILITIES = [
  {
    icon: MessagesSquare,
    title: "Describe a mood",
    body: "Tell it what you feel like reading and it works backwards to real titles in the catalogue.",
  },
  {
    icon: Sparkles,
    title: "Build on what you own",
    body: "It reads your shelf, so “more like the ones I loved” is a question it can actually answer.",
  },
  {
    icon: ScanLine,
    title: "Point a camera at it",
    body: "Photograph a cover in a shop or on a friend's shelf and get the title back in seconds.",
  },
];

/**
 * The AI librarian is the one thing here that no other book site does, and it
 * was reachable only through a floating button and a nav link. This gives it a
 * moment on the page and explains it, rather than assuming "AI Assistant" in a
 * nav bar is self-evident.
 */
export default function AIBand() {
  return (
    <section className="paper-grain relative overflow-hidden border-y border-border bg-accent-soft/45">
      <div className="shell relative py-12 sm:py-16">
        <Reveal>
          <div className="max-w-xl">
            <p className="eyebrow text-accent">The reading companion</p>
            <h2 className="mt-2.5 font-display text-title font-semibold tracking-tight text-balance sm:text-h1">
              A librarian who has read everything.
            </h2>
            <p className="mt-3 text-lede text-muted text-pretty">
              Ask in your own words. Every recommendation comes back as a real book from the
              catalogue — never an invented title.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            {CAPABILITIES.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-md border border-border bg-surface p-5 shadow-e1 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-e2"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-accent-soft text-accent">
                  <Icon size={17} strokeWidth={1.75} />
                </div>
                <h3 className="mt-3.5 font-display text-h3 font-semibold leading-snug">{title}</h3>
                <p className="mt-1.5 text-meta leading-relaxed text-muted text-pretty">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href="/ai"
              className="group inline-flex h-12 items-center gap-2 rounded-md bg-accent px-6 text-body font-medium text-accent-foreground shadow-e1 transition-[filter,box-shadow] duration-200 hover:shadow-e2 hover:brightness-[1.08] active:brightness-95"
            >
              <Sparkles size={17} />
              Start a conversation
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
