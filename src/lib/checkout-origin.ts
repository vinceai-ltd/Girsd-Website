export const CANONICAL_PUBLIC_ORIGIN = "https://www.globalrsd.co.uk";

export const OFFICIAL_CHECKOUT_ORIGINS = new Set<string>([
  "https://www.globalrsd.co.uk",
  "https://globalrsd.co.uk",
  "https://academy.globalrsd.co.uk",
  "https://conferences.globalrsd.co.uk",
  "https://membership.globalrsd.co.uk",
  "https://awards.globalrsd.co.uk",
  "https://workshops.globalrsd.co.uk",
  "https://partners.globalrsd.co.uk",
]);

function isLocalDevOrigin(url: URL): boolean {
  if (process.env.NODE_ENV === "production") return false;
  if (url.protocol !== "http:") return false;
  return (
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname.endsWith(".localhost")
  );
}

function getCanonicalOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (OFFICIAL_CHECKOUT_ORIGINS.has(parsed.origin) || isLocalDevOrigin(parsed)) {
        return parsed.origin;
      }
    } catch {
      // Fall through to authoritative canonical origin
    }
  }
  return CANONICAL_PUBLIC_ORIGIN;
}

/**
 * Validates that checkout requests originate from an official GIRSD origin
 * (or localhost in non-production) using exact origin matching.
 * Returns the canonical redirect origin for Stripe success/cancel URLs, or null if untrusted.
 */
export function getAllowedCheckoutOrigin(
  req: { headers: { get(name: string): string | null } }
): string | null {
  const canonicalOrigin = getCanonicalOrigin();

  const validateRawOrigin = (raw: string, requireExactMatch: boolean): string | null => {
    try {
      const parsed = new URL(raw);
      if (requireExactMatch && parsed.origin !== raw) return null;
      if (OFFICIAL_CHECKOUT_ORIGINS.has(parsed.origin)) {
        return canonicalOrigin;
      }
      if (isLocalDevOrigin(parsed)) {
        return parsed.origin;
      }
      return null;
    } catch {
      return null;
    }
  };

  const requestOrigin = req.headers.get("origin");
  if (requestOrigin) {
    return validateRawOrigin(requestOrigin, true);
  }

  const referer = req.headers.get("referer");
  if (referer) {
    return validateRawOrigin(referer, false);
  }

  return canonicalOrigin;
}
