"use client";

import { MotionConfig } from "framer-motion";

/**
 * `reducedMotion="user"` makes Framer skip transform/layout animation for
 * anyone with prefers-reduced-motion set, keeping only opacity. The CSS side
 * of the same guarantee lives in globals.css.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
