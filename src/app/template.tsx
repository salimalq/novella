"use client";

import { motion } from "framer-motion";
import { DUR, EASE_OUT } from "@/lib/motion";

/**
 * Next gives templates a fresh key per route, so this animates on every
 * navigation. Deliberately enter-only and short — a page that has to finish
 * animating before it feels "arrived" reads as slow, not polished.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR.slow, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
