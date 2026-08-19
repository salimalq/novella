"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookHeart, Menu, X, Sparkles } from "lucide-react";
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
  const [mounted, setMounted] = useState(false);
  const myBooksCount = useLibraryStore((s) => s.myBooks.length);
  const wantToReadCount = useLibraryStore((s) => s.wantToRead.length);

  useEffect(() => setMounted(true), []);
  useEffect(() => setMobileOpen(false), [pathname]);

  const countFor = (label: string) => {
    if (!mounted) return null;
    if (label === "My Books") return myBooksCount || null;
    if (label === "Want to Read") return wantToReadCount || null;
    return null;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <BookHeart size={24} className="text-accent" strokeWidth={2} />
          <span className="font-display text-xl font-semibold tracking-tight">Novella</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            const count = countFor(link.label);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-raised hover:text-foreground"
                )}
              >
                {link.label === "AI Assistant" && <Sparkles size={14} />}
                {link.label}
                {count ? (
                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden md:block w-full max-w-xs">
          <SearchBar />
        </div>

        <div className="ml-auto md:ml-0 flex items-center gap-1.5">
          <ThemeToggle />
          <AccountMenu />
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-surface-raised lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border px-4 pb-4 pt-3 lg:hidden">
          <div className="mb-3 md:hidden">
            <SearchBar mobile />
          </div>
          <nav className="flex flex-col gap-1">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              const count = countFor(link.label);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium",
                    active ? "bg-accent-soft text-accent" : "text-foreground hover:bg-surface-raised"
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    {link.label === "AI Assistant" && <Sparkles size={14} />}
                    {link.label}
                  </span>
                  {count ? (
                    <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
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
