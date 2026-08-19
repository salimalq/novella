import { RetailerOffer, PriceLookupBook } from "../types";

const RETAILER_ID = "google-play-books";
const RETAILER_NAME = "Google Play Books";
const API_BASE = "https://www.googleapis.com/books/v1/volumes";

function unavailable(book: PriceLookupBook, note?: string): RetailerOffer {
  return {
    retailerId: RETAILER_ID,
    retailer: RETAILER_NAME,
    priceAvailable: false,
    price: null,
    currency: null,
    shippingKnown: true,
    shipping: 0,
    totalPrice: null,
    condition: "unknown",
    format: "ebook",
    formatLabel: null,
    url: book.previewLink ?? `https://books.google.com/books?q=${encodeURIComponent(book.title)}`,
    isDirectProductLink: Boolean(book.previewLink),
    checkedAt: null,
    note,
  };
}

interface GoogleVolume {
  saleInfo?: {
    saleability?: string;
    isEbook?: boolean;
    listPrice?: { amount?: number; currencyCode?: string };
    retailPrice?: { amount?: number; currencyCode?: string };
    buyLink?: string;
  };
  volumeInfo?: { infoLink?: string };
}

interface GoogleSearchResponse {
  items?: GoogleVolume[];
}

/**
 * Uses Google Books' public saleInfo data — the one retailer here with a
 * genuinely live price and buy link available with no API key required
 * (an optional GOOGLE_BOOKS_API_KEY raises the rate limit).
 */
export async function googlePlayBooksProvider(book: PriceLookupBook): Promise<RetailerOffer> {
  const isbn = book.isbn13 ?? book.isbn10;
  if (!isbn) {
    return unavailable(book, "No ISBN available for an exact-edition lookup.");
  }

  const params = new URLSearchParams({ q: `isbn:${isbn}`, maxResults: "1" });
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    params.set("key", process.env.GOOGLE_BOOKS_API_KEY);
  }

  try {
    const res = await fetch(`${API_BASE}?${params.toString()}`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      return unavailable(book, res.status === 429 ? "Rate limited — try again shortly." : "Lookup failed.");
    }

    const data: GoogleSearchResponse = await res.json();
    const volume = data.items?.[0];
    const sale = volume?.saleInfo;
    const price = sale?.retailPrice ?? sale?.listPrice;

    if (!volume || sale?.saleability !== "FOR_SALE" || !price?.amount) {
      return {
        ...unavailable(book, "Not currently sold via Google Play Books."),
        url: volume?.volumeInfo?.infoLink ?? unavailable(book).url,
        isDirectProductLink: Boolean(volume?.volumeInfo?.infoLink),
      };
    }

    return {
      retailerId: RETAILER_ID,
      retailer: RETAILER_NAME,
      priceAvailable: true,
      price: price.amount,
      currency: price.currencyCode ?? "USD",
      shippingKnown: true,
      shipping: 0,
      totalPrice: price.amount,
      condition: "new",
      format: sale?.isEbook ? "ebook" : "physical",
      formatLabel: sale?.isEbook ? "eBook" : null,
      url: sale?.buyLink ?? volume.volumeInfo?.infoLink ?? unavailable(book).url,
      isDirectProductLink: Boolean(sale?.buyLink),
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error("Google Books saleInfo lookup failed:", err);
    return unavailable(book, "Couldn't reach Google Books.");
  }
}
