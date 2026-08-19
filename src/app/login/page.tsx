import { Suspense } from "react";
import type { Metadata } from "next";
import LoginContent from "./LoginContent";

export const metadata: Metadata = {
  title: "Sign in — Novella",
  description: "Sign in to sync your library across devices.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-4rem)]" />}>
      <LoginContent />
    </Suspense>
  );
}
