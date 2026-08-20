"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { DUR, EASE_OUT } from "@/lib/motion";

export default function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("novella-theme", next ? "dark" : "light");
    setDark(next);
  };

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark ?? false}
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-raised hover:text-foreground"
    >
      {/* Matches the rotate-swap the nav's menu and search buttons already use,
          so every icon that toggles on this bar behaves the same way. The
          height is fixed either way, so nothing shifts before hydration. */}
      {dark === null ? null : (
        <motion.span
          key={dark ? "sun" : "moon"}
          initial={{ rotate: -70, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: DUR.base, ease: EASE_OUT }}
          className="inline-flex"
        >
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </motion.span>
      )}
    </button>
  );
}
