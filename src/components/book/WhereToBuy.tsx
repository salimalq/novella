"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Tag, Loader2 } from "lucide-react";
import { Book } from "@/lib/types";
import { PriceComparison, RetailerOffer } from "@/lib/pricing/types";

function formatMoney(amount: number, currency: string | null): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency ?? "USD",
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

function timeAgo(iso: string | null): string | null {
  if (!iso) return null;
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "Checked moments ago";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `Checked ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return `Checked ${hours}h ago`;
}

function conditionLabel(offer: RetailerOffer): string | null {
  const parts: string[] = [];
  if (offer.formatLabel) parts.push(offer.formatLabel);
  else if (offer.format === "ebook") parts.push("eBook");
  else if (offer.format === "audiobook") parts.push("Audiobook");
  if (offer.condition === "used") parts.push("Used");
  return parts.length > 0 ? parts.join(" · ") : null;
}

/**
 * Collapses the full comparison down to the single option we're willing to
 * call "the" deal — never a list, never a digital-only offer, and always
 * Amazon as the destination unless a real, better-priced physical offer from
 * elsewhere was actually found:
 * 1. The computed best-deal offer, if it's a real price on a physical copy.
 * 2. Amazon — its real product page if priced/configured, otherwise a
 *    search scoped to this exact book (still Amazon, never a different
 *    retailer or a generic catalog page).
 */
function pickWinner(data: PriceComparison, book: Book): RetailerOffer {
  const best = data.offers.find(
    (o) => o.retailerId === data.bestDealId && o.format !== "ebook" && o.format !== "audiobook"
  );
  if (best) return best;

  const amazon = data.offers.find((o) => o.retailerId === "amazon");
  if (amazon) return amazon;

  return {
    retailerId: "amazon",
    retailer: "Amazon",
    priceAvailable: false,
    price: null,
    currency: null,
    shippingKnown: false,
    shipping: null,
    totalPrice: null,
    condition: "unknown",
    format: "unknown",
    formatLabel: null,
    url: `https://www.amazon.com/s?k=${encodeURIComponent(book.isbn13 ?? book.isbn10 ?? book.title)}&i=stripbooks`,
    isDirectProductLink: false,
    checkedAt: null,
  };
}

export default function WhereToBuy({ book }: { book: Book }) {
  const [data, setData] = useState<PriceComparison | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    setData(null);

    const params = new URLSearchParams({ id: book.id, title: book.title });
    if (book.isbn13) params.set("isbn13", book.isbn13);
    if (book.isbn10) params.set("isbn10", book.isbn10);
    if (book.authors[0]) params.set("author", book.authors[0]);
    if (book.previewLink) params.set("previewLink", book.previewLink);

    fetch(`/api/books/prices?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [book.id, book.isbn13, book.isbn10, book.title, book.authors, book.previewLink]);

  const winner = data ? pickWinner(data, book) : null;
  const condition = winner ? conditionLabel(winner) : null;
  const updated = winner ? timeAgo(winner.checkedAt) : null;

  return (
    <div>
      <h3 className="font-display text-h3 font-semibold">Where to Buy</h3>

      {loading && (
        <div className="mt-3 flex items-center gap-2 text-meta text-muted">
          <Loader2 size={15} className="animate-spin" /> Finding the best deal…
        </div>
      )}

      {!loading && error && (
        <p className="mt-3 text-meta text-muted">
          Pricing didn&apos;t load just now. It&apos;s usually back within a moment.
        </p>
      )}

      {!loading && !error && winner && (
        <div className="mt-3.5 flex flex-col gap-4 rounded-md border border-accent/30 bg-accent-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-accent px-2 py-0.5 text-micro font-semibold text-accent-foreground">
              <Tag size={11} /> Amazon
            </span>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {winner.priceAvailable && winner.price !== null ? (
                <>
                  <span className="font-display text-h2 font-semibold tabular-nums text-foreground">
                    {formatMoney(winner.price, winner.currency)}
                  </span>
                  <span className="text-meta text-muted">via {winner.retailer}</span>
                </>
              ) : (
                <span className="text-body font-medium text-foreground">
                  Price shown on {winner.retailer}
                </span>
              )}
              {condition && <span className="text-micro text-muted">· {condition}</span>}
            </div>

            {winner.priceAvailable && winner.shippingKnown && (
              <p className="mt-1 text-micro text-muted">
                {winner.shipping === 0
                  ? "Free shipping"
                  : `+ ${formatMoney(winner.shipping ?? 0, winner.currency)} shipping`}
              </p>
            )}
            {updated && <p className="mt-1 text-micro text-muted">{updated}</p>}
          </div>

          <a
            href={winner.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-md bg-accent px-5 text-meta font-medium text-accent-foreground shadow-e1 transition-[filter,box-shadow,transform] duration-200 hover:brightness-[1.08] hover:shadow-e2 active:scale-[0.985]"
          >
            {winner.priceAvailable ? "View Best Deal" : "View on Amazon"}
            <ExternalLink size={14} />
          </a>
        </div>
      )}

      <p className="mt-3 text-micro leading-relaxed text-muted">
        Prices change frequently and are shown as last checked, not guaranteed.
        {data?.hasAffiliateLinks && " Some links are affiliate links — we may earn a commission at no extra cost to you."}
      </p>
    </div>
  );
}
