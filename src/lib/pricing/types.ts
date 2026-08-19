export type OfferFormat = "physical" | "ebook" | "audiobook" | "unknown";
export type OfferCondition = "new" | "used" | "unknown";

export interface RetailerOffer {
  retailerId: string;
  retailer: string;
  priceAvailable: boolean;
  price: number | null;
  currency: string | null;
  shippingKnown: boolean;
  shipping: number | null;
  totalPrice: number | null;
  condition: OfferCondition;
  format: OfferFormat;
  formatLabel: string | null;
  url: string;
  isDirectProductLink: boolean;
  checkedAt: string | null;
  note?: string;
}

export type PriceLookupBook = Pick<
  import("@/lib/types").Book,
  "isbn13" | "isbn10" | "title" | "authors" | "previewLink"
>;

export type PriceProvider = (book: PriceLookupBook) => Promise<RetailerOffer>;

export interface PriceComparison {
  offers: RetailerOffer[];
  bestDealId: string | null;
  bestDealQualifier: string | null;
  hasAffiliateLinks: boolean;
  generatedAt: string;
  fromCache: boolean;
}
