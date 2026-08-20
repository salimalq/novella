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
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent shadow-e1">
          <ScanSearch size={24} />
        </div>
        <h2 className="font-display text-h2 font-semibold tracking-tight">Have a book in hand?</h2>
        <p className="mx-auto mt-2.5 max-w-md text-body leading-relaxed text-muted text-pretty">
          Photograph the cover and we&apos;ll find it in the catalogue — then you can add it
          straight to your shelf.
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
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button variant="primary" size="lg" onClick={() => cameraInputRef.current?.click()}>
            <Camera size={17} /> Take a photo
          </Button>
          <Button variant="outline" size="lg" onClick={() => fileInputRef.current?.click()}>
            <Upload size={17} /> Upload an image
          </Button>
        </div>
      ) : (
        <div className="mt-8">
          <div className="relative mx-auto w-40">
            <div className="relative aspect-[2/3] overflow-hidden rounded-md shadow-e3 ring-1 ring-black/10 dark:ring-white/10">
              <Image src={preview} alt="Your photo" fill className="object-cover" unoptimized />
            </div>
            <button
              onClick={reset}
              aria-label="Remove photo"
              className="absolute -right-2.5 -top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background shadow-e2 transition-transform hover:scale-105"
            >
              <X size={15} />
            </button>
          </div>

          {loading && (
            <div className="mt-7 flex items-center justify-center gap-2 text-meta text-muted">
              <Loader2 size={15} className="animate-spin" /> {LOADING_STEPS[loadingStep]}
            </div>
          )}

          {configError && (
            <div className="mt-7 rounded-md border border-dashed border-border bg-surface-raised p-4 text-center text-meta text-muted">
              The AI scanner isn&apos;t configured yet. Add a{" "}
              <code className="rounded-sm bg-background px-1.5 py-0.5 text-micro">GROQ_API_KEY</code> to{" "}
              <code className="rounded-sm bg-background px-1.5 py-0.5 text-micro">.env.local</code> to enable it.
            </div>
          )}

          {error && (
            <div className="mt-7 flex flex-col items-center gap-3">
              <p className="text-center text-meta text-danger">{error}</p>
              <Button variant="outline" size="sm" onClick={reset}>
                Try another photo
              </Button>
            </div>
          )}

          {candidates && candidates.length === 0 && !error && !configError && (
            <div className="mt-4">
              <EmptyState
                title="Couldn't confidently identify this book"
                description="Try a clearer, well-lit photo of the front cover — straight on works best."
                action={
                  <Button variant="outline" onClick={reset}>
                    Try another photo
                  </Button>
                }
              />
            </div>
          )}

          {candidates && candidates.length > 0 && (
            <div className="mt-9">
              <h3 className="mb-4 text-center font-display text-h3 font-semibold">
                {candidates.length === 1 ? "Found it" : "Which one is it?"}
              </h3>
              <div className="flex flex-col gap-2.5">
                {candidates.map((c, i) => (
                  <button
                    key={c.book.id}
                    onClick={() => openModal(c.book)}
                    aria-label={`${c.book.title} by ${c.book.authors.join(", ")}. View details.`}
                    style={{ animationDelay: `${i * 0.06}s` }}
                    className="animate-card-in group flex items-center gap-3.5 rounded-md border border-border bg-surface p-3 text-left shadow-e1 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-e2"
                  >
                    <div className="relative h-[4.75rem] w-[3.15rem] shrink-0 overflow-hidden rounded-sm bg-accent-soft shadow-e1">
                      {c.book.thumbnail && (
                        <Image src={c.book.thumbnail} alt="" fill sizes="52px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Badge variant={c.confidence === "high" ? "secondary" : "outline"} className="mb-1.5">
                        {CONFIDENCE_LABEL[c.confidence]}
                      </Badge>
                      <p className="truncate font-display text-meta font-semibold">{c.book.title}</p>
                      <p className="truncate text-micro text-muted">{c.book.authors.join(", ")}</p>
                      <div className="mt-1 flex h-4 items-center">
                        <RatingStars rating={c.book.averageRating} showCount={false} hideWhenEmpty />
                      </div>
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
