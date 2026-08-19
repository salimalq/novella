/**
 * Appends affiliate attribution to a real product/search URL without ever
 * altering the underlying destination. Each helper is a no-op unless the
 * corresponding env var is actually configured — no fake affiliate IDs.
 */

export function withBookshopAffiliate(url: string): string {
  const affiliateId = process.env.BOOKSHOP_AFFILIATE_ID;
  if (!affiliateId) return url;
  const u = new URL(url);
  // Bookshop.org's documented affiliate attribution param.
  u.searchParams.set("a", affiliateId);
  return u.toString();
}

export function hasAnyAffiliateConfigured(): boolean {
  return Boolean(process.env.AMAZON_PARTNER_TAG || process.env.BOOKSHOP_AFFILIATE_ID);
}
