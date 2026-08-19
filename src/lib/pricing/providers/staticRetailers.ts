import { RetailerOffer, PriceLookupBook } from "../types";
import { barnesNobleSearchUrl, bookshopSearchUrl } from "@/lib/purchase-links";
import { withBookshopAffiliate } from "../affiliate";

/**
 * Neither Barnes & Noble nor Bookshop.org currently offers a public,
 * documented API for looking up live per-ISBN pricing (Bookshop.org's
 * affiliate program provides link tracking, not a price-lookup endpoint).
 * Rather than fabricate a price, these always report "unavailable" with a
 * real, legitimate search link. Swap in a real lookup here if that changes.
 */

export async function barnesNobleProvider(book: PriceLookupBook): Promise<RetailerOffer> {
  return {
    retailerId: "barnes-noble",
    retailer: "Barnes & Noble",
    priceAvailable: false,
    price: null,
    currency: null,
    shippingKnown: false,
    shipping: null,
    totalPrice: null,
    condition: "unknown",
    format: "unknown",
    formatLabel: null,
    url: barnesNobleSearchUrl(book),
    isDirectProductLink: false,
    checkedAt: null,
    note: "No public pricing API available for this retailer.",
  };
}

export async function bookshopProvider(book: PriceLookupBook): Promise<RetailerOffer> {
  return {
    retailerId: "bookshop",
    retailer: "Bookshop.org",
    priceAvailable: false,
    price: null,
    currency: null,
    shippingKnown: false,
    shipping: null,
    totalPrice: null,
    condition: "unknown",
    format: "unknown",
    formatLabel: null,
    url: withBookshopAffiliate(bookshopSearchUrl(book)),
    isDirectProductLink: false,
    checkedAt: null,
    note: "No public pricing API available for this retailer.",
  };
}
