import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EMAIL_TEMPLATE_TITLES, renderBrandedEmail } from "../src/lib/email-templates.ts";
import { ACTIVE_ENTITLEMENTS, PROPOSED_2027_ENTITLEMENTS, getScheduledEntitlementsForTier } from "../src/lib/entitlements.ts";
import { CANONICAL_PUBLIC_ORIGIN, getAllowedCheckoutOrigin } from "../src/lib/checkout-origin.ts";

describe("Branded email templates & local Mailpit readiness", () => {
  it("renders all 22 official GIRSD branded email templates", () => {
    const keys = Object.keys(EMAIL_TEMPLATE_TITLES);
    assert.equal(keys.length, 22);
    for (const k of keys) {
      const { subject, html } = renderBrandedEmail(k, {
        recipientName: "Dr. Test Scholar",
        bodyHtml: "<p>Synthetic test message.</p>",
        ctaLabel: "Open Dashboard",
        ctaUrl: "https://www.globalrsd.co.uk/dashboard",
      });
      assert.ok(subject.includes("GIRSD"));
      assert.ok(html.includes("Q Tech Private Ltd (Company No. 15754767)"));
    }
  });

  it("connects to local Mailpit API without sending external emails", async () => {
    const res = await fetch("http://127.0.0.1:54324/api/v1/messages");
    assert.equal(res.status, 200);
  });
});

describe("CEO-approved membership & payment invariants", () => {
  it("matches exact CEO-approved 2027 workshop & listener entitlements", () => {
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-student"].annualFeeGbp, 29);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-student"].workshopDiscountRate, 0.1);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-student"].annualVirtualListenerPasses, 0);

    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-academic"].annualFeeGbp, 69);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-academic"].courseDiscountRate, 0.2);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-academic"].workshopDiscountRate, 0.15);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-academic"].annualVirtualListenerPasses, 1);

    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-industry"].annualFeeGbp, 99);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-industry"].courseDiscountRate, 0.2);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-industry"].workshopDiscountRate, 0.2);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-industry"].annualVirtualListenerPasses, 1);

    // Current active entitlements remain unchanged until 1 Jan 2027
    assert.equal(ACTIVE_ENTITLEMENTS["member-academic"].workshopDiscountRate, 0);

    // Simulated dates: before 1 Jan 2027 keeps active rules even if approved; on/after 1 Jan 2027 activates when approved
    const pre2027 = new Date("2026-12-31T23:59:59Z");
    const on2027 = new Date("2027-01-01T00:00:00Z");
    assert.equal(getScheduledEntitlementsForTier("member-academic", pre2027, true)?.workshopDiscountRate, 0);
    assert.equal(getScheduledEntitlementsForTier("member-academic", on2027, false)?.workshopDiscountRate, 0);
    assert.equal(getScheduledEntitlementsForTier("member-academic", on2027, true)?.workshopDiscountRate, 0.15);
    assert.equal(getScheduledEntitlementsForTier("member-industry", on2027, true)?.annualVirtualListenerPasses, 1);
  });
});

describe("Stripe checkout origin validation", () => {
  it("allows official canonical domain and subdomains and routes to canonical origin", () => {
    const validOrigins = [
      "https://www.globalrsd.co.uk",
      "https://globalrsd.co.uk",
      "https://academy.globalrsd.co.uk",
      "https://conferences.globalrsd.co.uk",
      "https://membership.globalrsd.co.uk",
      "https://awards.globalrsd.co.uk",
      "https://workshops.globalrsd.co.uk",
    ];
    for (const origin of validOrigins) {
      const res = getAllowedCheckoutOrigin({ headers: new Headers({ origin }) });
      assert.equal(res, CANONICAL_PUBLIC_ORIGIN, `Expected canonical origin for ${origin}`);
    }
  });

  it("rejects untrusted origins, http downgrade, and spoofed referers", () => {
    const badOrigins = [
      "https://evil.example",
      "http://www.globalrsd.co.uk",
      "https://globalrsd.co.uk.attacker.test",
      "https://fake-academy.globalrsd.co.uk",
    ];
    for (const origin of badOrigins) {
      const res = getAllowedCheckoutOrigin({ headers: new Headers({ origin }) });
      assert.equal(res, null, `Expected null for untrusted origin ${origin}`);
    }
    const badReferer = getAllowedCheckoutOrigin({
      headers: new Headers({ referer: "https://evil.example/checkout" }),
    });
    assert.equal(badReferer, null);
  });

  it("restricts localhost origins to non-production environments", () => {
    const prev = process.env.NODE_ENV;
    try {
      process.env.NODE_ENV = "development";
      assert.equal(
        getAllowedCheckoutOrigin({ headers: new Headers({ origin: "http://localhost:3003" }) }),
        "http://localhost:3003"
      );
      process.env.NODE_ENV = "production";
      assert.equal(
        getAllowedCheckoutOrigin({ headers: new Headers({ origin: "http://localhost:3003" }) }),
        null
      );
    } finally {
      process.env.NODE_ENV = prev;
    }
  });
});
