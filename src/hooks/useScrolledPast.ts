"use client";

import { useEffect, useState } from "react";

/**
 * True once the page has scrolled beyond `threshold`.
 *
 * Reads are coalesced into a single rAF callback so a fast flick fires one
 * measurement per frame instead of one per scroll event, and state is only
 * set when the boolean actually flips — crossing 400px does not need to
 * re-render the header on every pixel after it.
 */
export function useScrolledPast(threshold: number): boolean {
  const [past, setPast] = useState(false);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      setPast(window.scrollY > threshold);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    // Run once on mount: the page may be restored mid-scroll on a back
    // navigation, and the header should already be in its settled state.
    measure();

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [threshold]);

  return past;
}
