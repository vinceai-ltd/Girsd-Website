export type MembershipTierId = "member-student" | "member-academic" | "member-industry";

export interface TierEntitlements {
  tierId: MembershipTierId;
  annualFeeGbp: number;
  conferenceDiscountRate: number;
  courseDiscountRate: number;
  workshopDiscountRate: number;
  annualVirtualListenerPasses: number;
}

/** Authoritative currently active membership entitlements (enforced server-side). */
export const ACTIVE_ENTITLEMENTS: Record<MembershipTierId, TierEntitlements> = {
  "member-student": {
    tierId: "member-student",
    annualFeeGbp: 29,
    conferenceDiscountRate: 0.10,
    courseDiscountRate: 0.0,
    workshopDiscountRate: 0.0,
    annualVirtualListenerPasses: 0,
  },
  "member-academic": {
    tierId: "member-academic",
    annualFeeGbp: 69,
    conferenceDiscountRate: 0.10,
    courseDiscountRate: 0.20,
    workshopDiscountRate: 0.0,
    annualVirtualListenerPasses: 0,
  },
  "member-industry": {
    tierId: "member-industry",
    annualFeeGbp: 99,
    conferenceDiscountRate: 0.10,
    courseDiscountRate: 0.20,
    workshopDiscountRate: 0.0,
    annualVirtualListenerPasses: 0,
  },
};

/**
 * Proposed 2027 membership entitlements (effective 1 January 2027).
 * Disabled by default until explicit CEO approval.
 */
export const PROPOSED_2027_EFFECTIVE_DATE = "2027-01-01T00:00:00Z";

export const PROPOSED_2027_ENTITLEMENTS: Record<MembershipTierId, TierEntitlements> = {
  "member-student": {
    tierId: "member-student",
    annualFeeGbp: 29,
    conferenceDiscountRate: 0.10,
    courseDiscountRate: 0.0,
    workshopDiscountRate: 0.10,
    annualVirtualListenerPasses: 0,
  },
  "member-academic": {
    tierId: "member-academic",
    annualFeeGbp: 69,
    conferenceDiscountRate: 0.10,
    courseDiscountRate: 0.20,
    workshopDiscountRate: 0.15,
    annualVirtualListenerPasses: 1,
  },
  "member-industry": {
    tierId: "member-industry",
    annualFeeGbp: 99,
    conferenceDiscountRate: 0.10,
    courseDiscountRate: 0.20,
    workshopDiscountRate: 0.20,
    annualVirtualListenerPasses: 1,
  },
};

export function isProposed2027PreviewEnabled(): boolean {
  return process.env.GIRSD_ENABLE_2027_PREVIEW === "true";
}

export function getEntitlementsForTier(tierId: string): TierEntitlements | null {
  const table = isProposed2027PreviewEnabled() ? PROPOSED_2027_ENTITLEMENTS : ACTIVE_ENTITLEMENTS;
  return (table as Record<string, TierEntitlements | undefined>)[tierId] ?? null;
}

export function getScheduledEntitlementsForTier(
  tierId: string,
  atDate: Date = new Date(),
  approvedFor2027: boolean = isProposed2027PreviewEnabled()
): TierEntitlements | null {
  const effective = approvedFor2027 && atDate.getTime() >= Date.parse(PROPOSED_2027_EFFECTIVE_DATE);
  const table = effective ? PROPOSED_2027_ENTITLEMENTS : ACTIVE_ENTITLEMENTS;
  return (table as Record<string, TierEntitlements | undefined>)[tierId] ?? null;
}
