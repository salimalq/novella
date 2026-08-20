"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Keeps Tab inside a dialog while it is open, moves focus into it on open, and
 * returns focus to whatever opened it on close.
 *
 * The book sheet declared `aria-modal="true"` without any of this, which is
 * the worst of both worlds: assistive tech is told the rest of the page is
 * inert while Tab walks straight out into the shelf behind the overlay, with
 * no way back and no visible focus.
 *
 * Queried on each Tab rather than cached, because the sheet's contents change
 * under it — the synopsis skeleton and the buy links both resolve after open.
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T>(null);
  const restoreTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;

    restoreTo.current = document.activeElement as HTMLElement | null;

    const container = ref.current;
    if (!container) return;

    // Focus the container itself rather than the first control: landing on
    // "Close" reads the button, whereas the dialog reads its own label first.
    container.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (items.length === 0) {
        e.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;

      if (e.shiftKey && (current === first || current === container)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // Guard the restore: the trigger can be gone by now (a search result
      // that was replaced, a card removed from a shelf).
      const target = restoreTo.current;
      if (target && document.contains(target)) target.focus({ preventScroll: true });
    };
  }, [active]);

  return ref;
}
