"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Reveals a *section* as it scrolls into view — applied at container level
 * (one observer per shelf) rather than per card, so a 15-shelf page costs
 * 15 observers instead of 200+ animated nodes.
 *
 * Deliberately built on a plain IntersectionObserver with a latch and a
 * fail-safe timer. A scroll reveal that can strand content at opacity 0 is
 * far worse than no reveal at all, so this can only ever end up visible:
 * the observer disconnects after firing once, and if it somehow never fires
 * (layout shifting under a fast scroll, observer never scheduled) the
 * timeout shows the content anyway.
 *
 * Uses the CSS keyframe rather than Framer so the global
 * prefers-reduced-motion rule in globals.css applies without extra wiring.
 */
export default function Reveal({ children, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    // Viewport-checked rather than blanket: a plain timer would reveal every
    // section on the page after N ms and neuter the scroll effect entirely.
    // This only rescues content that is already on screen but still hidden.
    const failSafe = setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) setShown(true);
    }, 1200);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          clearTimeout(failSafe);
          io.disconnect();
        }
      },
      // Triggers just before the section reaches the fold, so the reveal is
      // finishing as it arrives rather than starting once it's already there.
      { threshold: 0.05, rootMargin: "0px 0px 8% 0px" }
    );

    io.observe(el);
    return () => {
      clearTimeout(failSafe);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={cn(shown ? "animate-card-in" : "opacity-0", className)}>
      {children}
    </div>
  );
}
