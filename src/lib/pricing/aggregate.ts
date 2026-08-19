import { RetailerOffer, PriceComparison, PriceLookupBook } from "./types";
import { amazonProvider } from "./providers/amazon";
import { googlePlayBooksProvider } from "./providers/googlePlayBooks";
import { barnesNobleProvider, bookshopProvider } from "./providers/staticRetailers";
import { getCached, setCached } from "./cache";
import { hasAnyAffiliateConfigured } from "./affiliate";

const PROVIDERS = [amazonProvider, googlePlayBooksProvider, barnesNobleProvider, bookshopProvider];

function comparableCost(offer: RetailerOffer): number | null {
  if (!offer.priceAvailable || offer.price === null) return null;
  return offer.totalPrice ?? offer.price;
}

/**
 * Picks the best deal among *comparable* offers only — same format and
 * condition — so a Kindle edition is never declared cheaper than a
 * hardcover, and a used copy never silently beats a new one.
 */
function pickBestDeal(offers: RetailerOffer[]): { bestDealId: string | null; qualifier: string | null } {
  const priced = offers.filter((o) => comparableCost(o) !== null);
  if (priced.length === 0) return { bestDealId: null, qualifier: null };

  const physicalNew = priced.filter((o) => o.format === "physical" && o.condition === "new");
  const pool = physicalNew.length > 0 ? physicalNew : priced;

  const best = pool.reduce((min, o) => (comparableCost(o)! < comparableCost(min)! ? o : min));

  let qualifier: string | null = null;
  if (physicalNew.length === 0) {
    const parts: string[] = [];
    if (best.formatLabel) parts.push(best.formatLabel);
    else if (best.format !== "physical" && best.format !== "unknown") parts.push(best.format);
    if (best.condition === "used") parts.push("Used");
    qualifier = parts.length > 0 ? parts.join(", ") : null;
  }

  return { bestDealId: best.retailerId, qualifier };
}

export async function getPriceComparison(book: PriceLookupBook & { id: string }): Promise<PriceComparison> {
  const cacheKey = book.isbn13 ?? book.isbn10 ?? book.id;
  const cached = getCached(cacheKey);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const settled = await Promise.allSettled(PROVIDERS.map((provider) => provider(book)));
  const offers = settled.map((result, i) =>
    result.status === "fulfilled"
      ? result.value
      : ({
          retailerId: PROVIDERS[i].name,
          retailer: PROVIDERS[i].name,
          priceAvailable: false,
          price: null,
          currency: null,
          shippingKnown: false,
          shipping: null,
          totalPrice: null,
          condition: "unknown",
          format: "unknown",
          formatLabel: null,
          url: "",
          isDirectProductLink: false,
          checkedAt: null,
          note: "This provider failed unexpectedly.",
        } satisfies RetailerOffer)
  );

  const { bestDealId, qualifier } = pickBestDeal(offers);

  const comparison: PriceComparison = {
    offers,
    bestDealId,
    bestDealQualifier: qualifier,
    hasAffiliateLinks: hasAnyAffiliateConfigured(),
    generatedAt: new Date().toISOString(),
    fromCache: false,
  };

  setCached(cacheKey, comparison);
  return comparison;
}
