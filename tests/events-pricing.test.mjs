import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getStartingTicketPrice,
  isEventCompleted,
  getEventLifecycleStatus,
  formatEventStartingPrice,
} from "../src/lib/pricing-utils.ts";

describe("Event pricing & Infinity regression tests", () => {
  const fixedNow = new Date("2026-12-17T12:00:00Z");

  it("returns null for empty, null, undefined, or invalid ticket arrays", () => {
    assert.equal(getStartingTicketPrice([]), null);
    assert.equal(getStartingTicketPrice(null), null);
    assert.equal(getStartingTicketPrice(undefined), null);
    assert.equal(getStartingTicketPrice([{ price: Number.NaN }, { price: -10 }]), null);
  });

  it("never renders Infinity, NaN, or undefined for past events with empty tickets", () => {
    const pastEvent = {
      date: "2025-05-10",
      endDate: "2025-05-11",
      tickets: [],
    };
    const label = formatEventStartingPrice(pastEvent, fixedNow);
    assert.equal(label, "Event Completed");
    assert.equal(label.includes("Infinity"), false);
    assert.equal(label.includes("NaN"), false);
  });

  it("displays 'Coming Soon' for future events with unpublished pricing", () => {
    const futureUnpublished = {
      date: "2027-08-01",
      endDate: "2027-08-02",
      tickets: [],
    };
    assert.equal(formatEventStartingPrice(futureUnpublished, fixedNow), "Coming Soon");
    assert.equal(getEventLifecycleStatus(futureUnpublished, fixedNow), "Upcoming");
  });

  it("displays 'Free' only when explicitly 0", () => {
    const freeEvent = {
      date: "2027-08-01",
      endDate: "2027-08-02",
      tickets: [{ price: 0 }],
    };
    assert.equal(formatEventStartingPrice(freeEvent, fixedNow), "Free");
  });

  it("displays lowest valid GBP price for open future events", () => {
    const openEvent = {
      date: "2027-05-22",
      endDate: "2027-05-22",
      tickets: [{ price: 245 }, { price: 145 }, { price: 320 }],
    };
    assert.equal(formatEventStartingPrice(openEvent, fixedNow), "From £145");
    assert.equal(isEventCompleted(openEvent, fixedNow), false);
    assert.equal(getEventLifecycleStatus(openEvent, fixedNow), "Registration Open");
  });
});
