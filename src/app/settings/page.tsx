"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Loader2, User as UserIcon } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import Button from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import PageHeader from "@/components/layout/PageHeader";

export default function SettingsPage() {
  const { user, loading, configured } = useAuth();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to delete account");
      }
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete account");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 size={20} className="animate-spin text-muted" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={<UserIcon size={26} strokeWidth={1.5} />}
          title="You're not signed in"
          description={
            configured
              ? "Sign in to view your account settings."
              : "Cloud accounts aren't configured for this site yet."
          }
          action={
            configured && (
              <Link href="/login">
                <Button variant="primary">Sign in</Button>
              </Link>
            )
          }
        />
      </div>
    );
  }

  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const name = (user.user_metadata?.full_name as string | undefined) ?? "Reader";

  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Your profile and the data Novella keeps for you."
      />

      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <section id="profile" className="rounded-md border border-border bg-surface p-6 scroll-mt-24">
        <h2 className="font-display text-h3 font-semibold">My Profile</h2>
        <div className="mt-4 flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-accent-soft">
            {avatarUrl ? (
              <Image src={avatarUrl} alt={name} fill className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-accent">
                <UserIcon size={22} />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-meta text-muted">{user.email}</p>
          </div>
        </div>
        <p className="mt-4 text-micro text-muted">
          Signed in with Google. Your books, reading lists, and status sync automatically to every device
          you sign in on.
        </p>
      </section>

      <section className="mt-6 rounded-md border border-danger/30 bg-surface p-6">
        <h2 className="flex items-center gap-2 font-display text-h3 font-semibold text-danger">
          <AlertTriangle size={18} /> Danger Zone
        </h2>
        <p className="mt-2 text-meta text-muted">
          Permanently delete your account and all associated data — My Books, Want to Read, and
          preferences. This cannot be undone.
        </p>

        {error && <p className="mt-3 text-meta text-danger">{error}</p>}

        {!confirming ? (
          <Button variant="danger" className="mt-4" onClick={() => setConfirming(true)}>
            Delete my account
          </Button>
        ) : (
          <div className="mt-4 rounded-lg border border-danger/30 bg-danger/5 p-4">
            <p className="text-meta font-medium">Are you absolutely sure?</p>
            <p className="mt-1 text-micro text-muted">
              This will immediately and permanently delete your account and library. There is no way to
              recover it.
            </p>
            <div className="mt-3 flex gap-2">
              <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleting}>
                {deleting && <Loader2 size={14} className="animate-spin" />} Yes, delete everything
              </Button>
              <Button variant="outline" size="sm" onClick={() => setConfirming(false)} disabled={deleting}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
