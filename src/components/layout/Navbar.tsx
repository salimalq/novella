"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookHeart, Menu, X, Sparkles, Search } from "lucide-react";
import SearchBar from "./SearchBar";
import ThemeToggle from "./ThemeToggle";
import AccountMenu from "@/components/auth/AccountMenu";
import { useLibraryStore } from "@/store/library-store";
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
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-sm">
          <BookHeart size={23} className="text-accent" strokeWidth={2} />
          <span className="font-display text-[1.3rem] font-semibold tracking-tight">Novella</span>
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
                {/* Underline reads as "you are here" more clearly than a filled pill. */}
                {active && (
                  <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden w-full max-w-xs md:block">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-raised hover:text-foreground md:hidden"
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>

          <ThemeToggle />
          <AccountMenu />

          <button
            className="flex h-10 w-10 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-raised hover:text-foreground lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Search is one tap away on mobile instead of buried in the menu. */}
      {searchOpen && (
        <div className="border-t border-border px-4 py-3 md:hidden">
          <SearchBar mobile autoFocus />
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-border px-4 pb-4 pt-3 lg:hidden">
          <nav className="flex flex-col gap-0.5">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              const count = countFor(link.label);
              return (
                <Link
                  key={link.href}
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
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
