"use client";

import { usePathname } from "next/navigation";

/**
 * The AI page is a fixed-height chat surface — a footer below it would sit
 * under a viewport-tall column and never be reached in normal use. This hides
 * it there only.
 *
 * A client wrapper rather than a client Footer: the footer itself stays a
 * server component, so its markup never ships as JavaScript.
 */
export default function FooterGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/ai") return null;
  return <>{children}</>;
}
