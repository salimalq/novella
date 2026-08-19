import { RetailerOffer, OfferFormat, OfferCondition, PriceLookupBook } from "../types";
import { signPaapiRequest } from "../amazonSigner";
import { amazonSearchUrl } from "@/lib/purchase-links";

const RETAILER_ID = "amazon";
const RETAILER_NAME = "Amazon";

function unavailable(book: PriceLookupBook, note?: string): RetailerOffer {
  return {
    retailerId: RETAILER_ID,
    retailer: RETAILER_NAME,
    priceAvailable: false,
    price: null,
    currency: null,
    shippingKnown: false,
    shipping: null,
    totalPrice: null,
    condition: "unknown",
    format: "unknown",
    formatLabel: null,
    url: amazonSearchUrl(book),
    isDirectProductLink: false,
    checkedAt: null,
    note,
  };
}

function mapBinding(binding: string | undefined): { format: OfferFormat; label: string | null } {
  if (!binding) return { format: "unknown", label: null };
  const lower = binding.toLowerCase();
  if (lower.includes("kindle") || lower.includes("ebook")) return { format: "ebook", label: binding };
  if (lower.includes("audio")) return { format: "audiobook", label: binding };
  return { format: "physical", label: binding };
}

interface PaapiListing {
  Price?: { Amount?: number; Currency?: string };
  DeliveryInfo?: { IsFreeShippingEligible?: boolean; IsPrimeEligible?: boolean };
  Condition?: { Value?: string };
}

interface PaapiItem {
  DetailPageURL?: string;
  ItemInfo?: { Classifications?: { Binding?: { DisplayValue?: string } } };
  Offers?: { Listings?: PaapiListing[] };
}

interface PaapiResponse {
  ItemsResult?: { Items?: PaapiItem[] };
  Errors?: { Code?: string; Message?: string }[];
}

export async function amazonProvider(book: PriceLookupBook): Promise<RetailerOffer> {
  const accessKey = process.env.AMAZON_ACCESS_KEY;
  const secretKey = process.env.AMAZON_SECRET_KEY;
  const partnerTag = process.env.AMAZON_PARTNER_TAG;
  const isbn = book.isbn13 ?? book.isbn10;

  if (!accessKey || !secretKey || !partnerTag) {
    return unavailable(book, "Amazon pricing requires Product Advertising API credentials (not configured).");
  }
  if (!isbn) {
    return unavailable(book, "No ISBN available for an exact-edition lookup.");
  }

  const host = process.env.AMAZON_HOST || "webservices.amazon.com";
  const region = process.env.AMAZON_REGION || "us-east-1";
  const marketplace = process.env.AMAZON_MARKETPLACE || "www.amazon.com";

  try {
    const signed = signPaapiRequest({
      accessKey,
      secretKey,
      host,
      region,
      path: "/paapi5/getitems",
      target: "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems",
      payload: {
        ItemIds: [isbn],
        ItemIdType: "ISBN",
        Condition: "Any",
        Resources: [
          "ItemInfo.Classifications",
          "Offers.Listings.Price",
          "Offers.Listings.DeliveryInfo.IsFreeShippingEligible",
          "Offers.Listings.DeliveryInfo.IsPrimeEligible",
          "Offers.Listings.Condition",
        ],
        PartnerTag: partnerTag,
        PartnerType: "Associates",
        Marketplace: marketplace,
      },
    });

    const res = await fetch(signed.url, {
      method: "POST",
      headers: signed.headers,
      body: signed.body,
      signal: AbortSignal.timeout(6000),
    });

    const data: PaapiResponse = await res.json();

    if (!res.ok || data.Errors?.length) {
      const msg = data.Errors?.[0]?.Message ?? `HTTP ${res.status}`;
      console.error("Amazon PA-API error:", msg);
      return unavailable(book, "Amazon didn't return pricing for this edition.");
    }

    const item = data.ItemsResult?.Items?.[0];
    const listing = item?.Offers?.Listings?.[0];
    if (!item || !listing?.Price?.Amount) {
      return unavailable(book, "Amazon didn't return pricing for this edition.");
    }

    const { format, label } = mapBinding(item.ItemInfo?.Classifications?.Binding?.DisplayValue);
    const condition: OfferCondition =
      listing.Condition?.Value?.toLowerCase() === "used"
        ? "used"
        : listing.Condition?.Value?.toLowerCase() === "new"
          ? "new"
          : "unknown";
    const freeShipping = listing.DeliveryInfo?.IsFreeShippingEligible || listing.DeliveryInfo?.IsPrimeEligible;

    return {
      retailerId: RETAILER_ID,
      retailer: RETAILER_NAME,
      priceAvailable: true,
      price: listing.Price.Amount,
      currency: listing.Price.Currency ?? "USD",
      shippingKnown: Boolean(freeShipping),
      shipping: freeShipping ? 0 : null,
      totalPrice: freeShipping ? listing.Price.Amount : null,
      condition,
      format,
      formatLabel: label,
      url: item.DetailPageURL ?? amazonSearchUrl(book),
      isDirectProductLink: Boolean(item.DetailPageURL),
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error("Amazon PA-API request failed:", err);
    return unavailable(book, "Couldn't reach Amazon's pricing API.");
  }
}
