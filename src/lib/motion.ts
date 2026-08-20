import type { Variants } from "framer-motion";

/**
 * One source of truth for motion timing so every surface feels like the same
 * product. Durations stay inside the 150–350ms band — long enough to read as
 * deliberate, short enough that navigation never feels gated on animation.
 */
export const DUR = {
  /** Hover, press, icon state changes. */
  fast: 0.15,
  /** Dropdowns, popovers, most UI state. */
  base: 0.22,
  /** Modals, page transitions, larger surfaces. */
  slow: 0.32,
} as const;

/** Decelerating curve — things arrive quickly then settle. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
/** Symmetric curve for elements that move both ways. */
export const EASE_IN_OUT: [number, number, number, number] = [0.4, 0, 0.2, 1];

/** Springs for physical, tactile surfaces (sheets, indicators). */
export const SPRING = { type: "spring", stiffness: 380, damping: 34 } as const;
export const SPRING_SOFT = { type: "spring", stiffness: 260, damping: 28 } as const;

/** Standard entrance: fade with a short lift. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EASE_OUT } },
};

/** Container that reveals its children in sequence. */
export const staggerParent = (stagger = 0.05, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

/** Dropdowns / popovers — anchored, so they scale from their edge. */
export const popover: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: DUR.base, ease: EASE_OUT } },
  exit: { opacity: 0, y: -4, scale: 0.98, transition: { duration: DUR.fast, ease: EASE_IN_OUT } },
};

/**
 * Per-item entrance delay for large grids. Capped so the last card in a long
 * list never waits noticeably — the stagger is polish, not a queue.
 */
export function staggerDelay(index: number, step = 0.035, cap = 0.28): number {
  return Math.min(index * step, cap);
}
