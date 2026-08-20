"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BookHeart, Menu, X, Sparkles, Search } from "lucide-react";
import SearchBar from "./SearchBar";
import ThemeToggle from "./ThemeToggle";
import AccountMenu from "@/components/auth/AccountMenu";
import { useLibraryStore } from "@/store/library-store";
import { useScrolledPast } from "@/hooks/useScrolledPast";
import { DUR, EASE_OUT, EASE_IN_OUT, SPRING, SPRING_SOFT } from "@/lib/motion";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/my-books", label: "My Books" },
  { href: "/want-to-read", label: "Want to Read" },
  { href: "/ai", label: "AI Assistant" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  // The hero owns the search field until it scrolls away; past that point the
  // header takes over. Elsewhere there is no hero, so the header search is
  // present from the top.
  const isHome = pathname === "/";
  const scrolledPastHero = useScrolledPast(340);
  const showHeaderSearch = !isHome || scrolledPastHero;

  const myBooksCount = useLibraryStore((s) => s.myBooks.length);
  const wantToReadCount = useLibraryStore((s) => s.wantToRead.length);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const countFor = (label: string) => {
    if (!mounted) return null;
    if (label === "My Books") return myBooksCount || null;
    if (label === "Want to Read") return wantToReadCount || null;
    return null;
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md",
        "transition-shadow duration-300",
        scrolledPastHero && "shadow-e1"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-sm">
          <BookHeart size={23} className="text-accent" strokeWidth={2} />
          <span className="font-display text-h3 font-semibold tracking-tight">Novella</span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            const count = countFor(link.label);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-sm px-3 py-2 text-meta font-medium transition-colors",
                  active ? "text-accent" : "text-muted hover:text-foreground"
                )}
              >
                {link.label === "AI Assistant" && <Sparkles size={13} />}
                {link.label}
                {count ? (
                  <span className="rounded-full bg-accent-soft px-1.5 py-px text-micro font-semibold text-accent">
                    {count}
                  </span>
                ) : null}
                {/* Shared layoutId slides the indicator between items rather
                    than cutting, so the nav reads as one continuous control. */}
                {active && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={SPRING}
                    className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Hands off from the hero: the field rises from below and slides in
            from the left to land in its header slot, so the search the reader
            was just looking at reads as having travelled up here rather than
            a second one appearing. The slot keeps its width the whole time,
            so nothing around it moves when the field arrives. */}
        <motion.div
          className="ml-auto hidden w-full max-w-xs md:block"
          animate={
            showHeaderSearch
              ? { opacity: 1, x: 0, y: 0, scale: 1 }
              : { opacity: 0, x: -28, y: 12, scale: 0.94 }
          }
          initial={false}
          transition={SPRING_SOFT}
          style={{ pointerEvents: showHeaderSearch ? "auto" : "none" }}
          // Keeps the field out of the tab order while it is invisible —
          // pointer-events alone still leaves it reachable by keyboard.
          inert={!showHeaderSearch}
        >
          <SearchBar />
        </motion.div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-raised hover:text-foreground md:hidden"
          >
            {/* Rotating the swap makes the open/close pair read as one control. */}
            <motion.span
              key={searchOpen ? "close" : "open"}
              initial={{ rotate: -70, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: DUR.base, ease: EASE_OUT }}
              className="inline-flex"
            >
              {searchOpen ? <X size={18} /> : <Search size={18} />}
            </motion.span>
          </button>

          <ThemeToggle />
          <AccountMenu />

          <button
            className="flex h-10 w-10 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-raised hover:text-foreground lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            <motion.span
              key={mobileOpen ? "close" : "open"}
              initial={{ rotate: -70, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: DUR.base, ease: EASE_OUT }}
              className="inline-flex"
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </motion.span>
          </button>
        </div>
      </div>

      {/* Search is one tap away on mobile instead of buried in the menu. */}
      <AnimatePresence initial={false}>
        {searchOpen && (
          <motion.div
            key="mobile-search"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: DUR.base, ease: EASE_IN_OUT }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <div className="px-4 py-3">
              <SearchBar mobile autoFocus />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: DUR.base, ease: EASE_IN_OUT }}
            className="overflow-hidden border-t border-border lg:hidden"
          >
            <nav className="flex flex-col gap-0.5 px-4 pb-4 pt-3">
              {LINKS.map((link, i) => {
                const active = pathname === link.href;
                const count = countFor(link.label);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: DUR.base, ease: EASE_OUT, delay: 0.04 + i * 0.035 }}
                  >
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-md px-3 py-3 text-meta font-medium transition-colors",
                        active ? "bg-accent-soft text-accent" : "text-foreground hover:bg-surface-raised"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {link.label === "AI Assistant" && <Sparkles size={14} />}
                        {link.label}
                      </span>
                      {count ? (
                        <span className="rounded-full bg-accent px-1.5 py-px text-micro font-semibold text-accent-foreground">
                          {count}
                        </span>
                      ) : null}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
