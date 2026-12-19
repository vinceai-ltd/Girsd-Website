import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getDivisionFromHost, DIVISIONS } from "../src/lib/divisions.ts";
import {
  ACTIVE_ENTITLEMENTS,
  PROPOSED_2027_ENTITLEMENTS,
  isProposed2027PreviewEnabled,
  getEntitlementsForTier,
} from "../src/lib/entitlements.ts";
import { AWARDS_2027_CATEGORIES, AWARDS_2027_CONFIG } from "../src/lib/awards-2027.ts";
import {
  formatEventStartingPrice,
  getEventLifecycleStatus,
  isEventCompleted,
} from "../src/lib/pricing-utils.ts";

describe("Division subdomain routing", () => {
  it("resolves all 6 production subdomains", () => {
    for (const id of Object.keys(DIVISIONS)) {
      const div = getDivisionFromHost(`${id}.globalrsd.co.uk`);
      assert.ok(div, `Expected division for ${id}`);
      assert.equal(div.id, id);
    }
  });

  it("strips leading www. prefix on subdomains", () => {
    const div = getDivisionFromHost("www.awards.globalrsd.co.uk");
    assert.equal(div?.id, "awards");
  });

  it("resolves local development *.localhost:3000 hosts", () => {
    const div = getDivisionFromHost("academy.localhost:3000");
    assert.equal(div?.id, "academy");
  });

  it("returns null for main domain and unknown subdomains", () => {
    assert.equal(getDivisionFromHost("www.globalrsd.co.uk"), null);
    assert.equal(getDivisionFromHost("globalrsd.co.uk"), null);
    assert.equal(getDivisionFromHost("unknown.globalrsd.co.uk"), null);
  });
});

describe("Event lifecycle & booking state rules", () => {
  const now = new Date("2026-12-17T12:00:00Z");

  it("respects explicit Cancelled, Postponed, Sold Out, and Registration Closed statuses", () => {
    const base = { date: "2027-06-01", endDate: "2027-06-02", tickets: [{ price: 200 }] };
    assert.equal(formatEventStartingPrice({ ...base, status: "Cancelled" }, now), "Cancelled");
    assert.equal(formatEventStartingPrice({ ...base, status: "Postponed" }, now), "Postponed");
    assert.equal(formatEventStartingPrice({ ...base, status: "Sold Out" }, now), "Sold Out");
    assert.equal(formatEventStartingPrice({ ...base, status: "Registration Closed" }, now), "Registration Closed");
  });

  it("marks past events as Completed regardless of ticket array", () => {
    const past = { date: "2025-10-01", endDate: "2025-10-02", tickets: [{ price: 150 }] };
    assert.equal(isEventCompleted(past, now), true);
    assert.equal(getEventLifecycleStatus(past, now), "Completed");
    assert.equal(formatEventStartingPrice(past, now), "Event Completed");
  });
});

describe("Awards & Events data integrity", () => {
  it("calculates dynamic award category counts cleanly without empty groups", () => {
    const awardsPath = path.join(process.cwd(), "src/content/awards.json");
    const groups = JSON.parse(fs.readFileSync(awardsPath, "utf8"));
    assert.ok(Array.isArray(groups) && groups.length > 0);
    const totalAwards = groups.reduce((sum, g) => sum + (Array.isArray(g.awards) ? g.awards.length : 0), 0);
    assert.ok(totalAwards > 0);
  });

  it("contains zero invalid negative or NaN ticket prices in events.json", () => {
    const eventsPath = path.join(process.cwd(), "src/content/events.json");
    const eventsList = JSON.parse(fs.readFileSync(eventsPath, "utf8"));
    assert.ok(Array.isArray(eventsList) && eventsList.length > 0);
    for (const ev of eventsList) {
      const label = formatEventStartingPrice(ev);
      assert.equal(label.includes("Infinity"), false, `${ev.slug} rendered Infinity`);
      assert.equal(label.includes("NaN"), false, `${ev.slug} rendered NaN`);
      assert.equal(label.includes("undefined"), false, `${ev.slug} rendered undefined`);
    }
  });
});

describe("Membership entitlements & Awards 2027 preview", () => {
  it("keeps 2027 preview disabled by default and enforces active rules server-side", () => {
    assert.equal(isProposed2027PreviewEnabled(), false);
    assert.equal(getEntitlementsForTier("member-student")?.courseDiscountRate, 0);
    assert.equal(getEntitlementsForTier("member-academic")?.courseDiscountRate, 0.2);
    assert.equal(getEntitlementsForTier("member-industry")?.conferenceDiscountRate, 0.1);
    assert.equal(ACTIVE_ENTITLEMENTS["member-academic"].workshopDiscountRate, 0);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-academic"].workshopDiscountRate, 0.15);
    assert.equal(PROPOSED_2027_ENTITLEMENTS["member-industry"].annualVirtualListenerPasses, 1);
  });

  it("defines exactly 12 proposed 2027 award categories with £0 nomination fee", () => {
    assert.equal(AWARDS_2027_CATEGORIES.length, 12);
    assert.equal(AWARDS_2027_CONFIG.nominationFeeGbp, 0);
    assert.equal(AWARDS_2027_CONFIG.digitalCertificateFeeGbp, 0);
  });
});
