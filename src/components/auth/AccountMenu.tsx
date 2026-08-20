"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { User as UserIcon, BookMarked, BookPlus, Settings, LogOut } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { popover } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function AccountMenu() {
  const { user, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (loading) {
    return <div className="h-10 w-10 shrink-0 animate-shimmer rounded-full" />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-border px-3 text-meta font-medium transition-colors hover:bg-surface-raised"
      >
        <UserIcon size={15} /> Sign in
      </Link>
    );
  }

  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const name = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "Account";

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Account menu"
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-1 ring-border transition-shadow hover:ring-accent"
      >
        {avatarUrl ? (
          <Image src={avatarUrl} alt={name} width={36} height={36} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-accent-soft text-accent">
            <UserIcon size={16} />
          </div>
        )}
      </button>

      <AnimatePresence>
      {open && (
        <motion.div
          variants={popover}
          initial="hidden"
          animate="show"
          exit="exit"
          style={{ transformOrigin: "top right" }}
          className={cn(
            "absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-md border border-border bg-surface py-1.5 shadow-e3"
          )}
        >
          <div className="border-b border-border px-3.5 py-2.5">
            <p className="truncate text-meta font-medium">{name}</p>
            {user.email && <p className="truncate text-micro text-muted">{user.email}</p>}
          </div>

          <MenuLink href="/settings#profile" icon={<UserIcon size={15} />} onClick={() => setOpen(false)}>
            My Profile
          </MenuLink>
          <MenuLink href="/my-books" icon={<BookMarked size={15} />} onClick={() => setOpen(false)}>
            My Books
          </MenuLink>
          <MenuLink href="/want-to-read" icon={<BookPlus size={15} />} onClick={() => setOpen(false)}>
            Want to Read
          </MenuLink>
          <MenuLink href="/settings" icon={<Settings size={15} />} onClick={() => setOpen(false)}>
            Settings
          </MenuLink>

          <button
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-meta text-danger hover:bg-surface-raised"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

function MenuLink({
  href,
  icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2.5 px-3.5 py-2 text-meta text-foreground hover:bg-surface-raised"
    >
      {icon} {children}
    </Link>
  );
}
