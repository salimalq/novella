"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, Upload, Loader2, X, ScanSearch } from "lucide-react";
import { ScanCandidate } from "@/lib/types";
import { useModalStore } from "@/store/modal-store";
import RatingStars from "@/components/ui/RatingStars";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";

function fileToBase64(file: File): Promise<{ data: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const [, base64] = result.split(",");
      resolve({ data: base64, mimeType: file.type });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const CONFIDENCE_LABEL: Record<ScanCandidate["confidence"], string> = {
  high: "Likely match",
  medium: "Possible match",
  low: "Uncertain match",
};

const LOADING_STEPS = ["Analyzing cover...", "Identifying the book...", "Finding your match...", "Almost there..."];

export default function ImageBookScanner() {
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ScanCandidate[] | null>(null);
  const [configError, setConfigError] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const openModal = useModalStore((s) => s.open);

  useEffect(() => {
    if (!loading) return;
    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep((step) => Math.min(step + 1, LOADING_STEPS.length - 1));
    }, 1300);
    return () => clearInterval(interval);
  }, [loading]);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    setError(null);
    setConfigError(false);
    setCandidates(null);
    setPreview(URL.createObjectURL(file));
    setLoading(true);

    try {
      const { data, mimeType } = await fileToBase64(file);
      const res = await fetch("/api/ai/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: data, mimeType }),
      });

      if (res.status === 503) {
        setConfigError(true);
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error);
      }

      const result = await res.json();
      setCandidates(result.candidates ?? []);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Couldn't analyze that photo. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreview(null);
    setCandidates(null);
    setError(null);
    setConfigError(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
          <ScanSearch size={22} />
        </div>
        <h2 className="font-display text-xl font-semibold">Identify a book from a photo</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">
          Snap or upload a photo of a book cover and the AI will find matching titles in the catalog.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {!preview ? (
        <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button variant="primary" onClick={() => cameraInputRef.current?.click()}>
            <Camera size={16} /> Take a photo
          </Button>
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Upload an image
          </Button>
        </div>
      ) : (
        <div className="mt-6">
          <div className="relative mx-auto w-44">
            <div className="relative aspect-[2/3] overflow-hidden rounded-xl shadow-lg ring-1 ring-black/10">
              <Image src={preview} alt="Scanned cover" fill className="object-cover" unoptimized />
            </div>
            <button
              onClick={reset}
              aria-label="Remove photo"
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-background shadow-md"
            >
              <X size={14} />
            </button>
          </div>

          {loading && (
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted">
              <Loader2 size={16} className="animate-spin" /> {LOADING_STEPS[loadingStep]}
            </div>
          )}

          {configError && (
            <div className="mt-6 rounded-xl border border-dashed border-border bg-surface-raised p-4 text-center text-sm text-muted">
              The AI scanner isn&apos;t configured yet. Add an{" "}
              <code className="rounded bg-background px-1 py-0.5 text-xs">GROQ_API_KEY</code> to{" "}
              <code className="rounded bg-background px-1 py-0.5 text-xs">.env.local</code> to enable it.
            </div>
          )}

          {error && <p className="mt-6 text-center text-sm text-danger">{error}</p>}

          {candidates && candidates.length === 0 && !error && !configError && (
            <div className="mt-6">
              <EmptyState
                title="Couldn't confidently identify this book"
                description="Try taking a clearer, well-lit photo of the cover."
              />
            </div>
          )}

          {candidates && candidates.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-3 text-center text-sm font-medium text-muted">
                {candidates.length === 1 ? "Book found!" : "Choose the right match"}
              </h3>
              <div className="flex flex-col gap-2">
                {candidates.map((c) => (
                  <button
                    key={c.book.id}
                    onClick={() => openModal(c.book)}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:bg-surface-raised"
                  >
                    <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded bg-accent-soft">
                      {c.book.thumbnail && (
                        <Image src={c.book.thumbnail} alt={c.book.title} fill sizes="56px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Badge variant={c.confidence === "high" ? "secondary" : "outline"} className="mb-1">
                        {CONFIDENCE_LABEL[c.confidence]}
                      </Badge>
                      <p className="truncate text-sm font-medium">{c.book.title}</p>
                      <p className="truncate text-xs text-muted">{c.book.authors.join(", ")}</p>
                      <RatingStars rating={c.book.averageRating} showCount={false} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
