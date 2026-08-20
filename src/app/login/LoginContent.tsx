"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BookHeart, Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useAuth } from "@/components/auth/AuthProvider";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.98v2.33A9 9 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.95 10.7A5.4 5.4 0 0 1 3.66 9c0-.59.1-1.17.29-1.7V4.97H.98A9 9 0 0 0 0 9c0 1.45.35 2.83.98 4.03l2.97-2.33z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .98 4.97l2.97 2.33C4.66 5.17 6.65 3.58 9 3.58z"
      />
    </svg>
  );
}

export default function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const configured = isSupabaseConfigured();
  const authError = searchParams.get("error");

  useEffect(() => {
    if (!authLoading && user) router.replace("/");
  }, [authLoading, user, router]);

  const handleGoogleSignIn = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSigningIn(true);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm text-center">
        <Link href="/" className="mb-8 inline-flex items-center gap-2">
          <BookHeart size={28} className="text-accent" strokeWidth={2} />
          <span className="font-display text-h2 font-semibold tracking-tight">Novella</span>
        </Link>

        <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-tight text-balance sm:text-h1">
          Your personal library, everywhere.
        </h1>
        <p className="mx-auto mt-3.5 max-w-sm text-body leading-relaxed text-muted text-pretty">
          Sign in to keep your books and reading lists in sync across every device.
        </p>

        <div className="mt-9">
          {!configured ? (
            <div className="rounded-md border border-dashed border-border bg-surface-raised p-4 text-meta leading-relaxed text-muted">
              Cloud sign-in isn&apos;t configured yet for this site. Your library still works locally on this
              device — see{" "}
              <code className="rounded-sm bg-background px-1.5 py-0.5 text-micro">.env.local.example</code>{" "}
              to enable accounts.
            </div>
          ) : (
            <button
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-5 text-meta font-medium shadow-e1 transition-[background-color,box-shadow,transform] duration-200 hover:bg-surface-raised hover:shadow-e2 active:scale-[0.985] disabled:opacity-60"
            >
              {signingIn ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
              Continue with Google
            </button>
          )}

          {authError && (
            <p className="mt-4 text-meta text-danger">
              Something went wrong signing you in. Please try again.
            </p>
          )}
        </div>

        <Link
          href="/"
          className="mt-9 inline-block rounded-sm text-meta font-medium text-muted transition-colors hover:text-accent"
        >
          Continue without an account
        </Link>
      </div>
    </div>
  );
}
