"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SPRING_SOFT } from "@/lib/motion";

export default function FloatingAIButton() {
  const pathname = usePathname();
  if (pathname === "/ai") return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, ...SPRING_SOFT }}
      className="fixed bottom-5 right-5 z-40 sm:bottom-7 sm:right-7"
    >
      <Link
        href="/ai"
        className="group flex items-center gap-2 rounded-full bg-accent px-4 py-3.5 text-accent-foreground shadow-e3 transition-transform duration-200 hover:scale-105 active:scale-95"
        aria-label="Ask the AI librarian"
      >
        <Sparkles size={19} className="shrink-0" />
        <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-meta font-medium transition-all duration-300 group-hover:max-w-xs sm:inline-block">
          Ask the AI
        </span>
      </Link>
    </motion.div>
  );
}
