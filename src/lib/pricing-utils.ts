export type EventLifecycleStatus =
  | "Draft"
  | "Upcoming"
  | "Registration Open"
  | "Registration Closed"
  | "Sold Out"
  | "Completed"
  | "Cancelled"
  | "Postponed";

export interface PricedTicket {
  price: number;
}

export interface LifecycleEventInput {
  date: string;
  endDate: string;
  status?: EventLifecycleStatus;
  tickets?: PricedTicket[] | null;
}

/** Safely returns the lowest valid ticket price, or null when unpublished/empty. */
export function getStartingTicketPrice(tickets: PricedTicket[] | undefined | null): number | null {
  if (!Array.isArray(tickets) || tickets.length === 0) return null;
  const validPrices = tickets
    .map((t) => (typeof t?.price === "number" ? t.price : Number(t?.price)))
    .filter((p) => Number.isFinite(p) && p >= 0);
  if (validPrices.length === 0) return null;
  return Math.min(...validPrices);
}

/** Determines whether an event has ended relative to `now`. */
export function isEventCompleted(
  event: Pick<LifecycleEventInput, "date" | "endDate" | "status">,
  now: Date = new Date()
): boolean {
  if (event.status === "Completed") return true;
  const endMs = Date.parse(event.endDate || event.date);
  if (!Number.isFinite(endMs)) return false;
  return endMs < now.getTime();
}

/** Resolves the authoritative lifecycle status for an event. */
export function getEventLifecycleStatus(
  event: LifecycleEventInput,
  now: Date = new Date()
): EventLifecycleStatus {
  if (event.status) return event.status;
  if (isEventCompleted(event, now)) return "Completed";
  const hasTickets = getStartingTicketPrice(event.tickets) !== null;
  if (!hasTickets) return "Upcoming";
  return "Registration Open";
}

/** Formats starting price safely—never renders Infinity, NaN, or undefined. */
export function formatEventStartingPrice(
  event: LifecycleEventInput,
  now: Date = new Date()
): string {
  const status = getEventLifecycleStatus(event, now);
  if (status === "Completed") return "Event Completed";
  if (status === "Cancelled") return "Cancelled";
  if (status === "Postponed") return "Postponed";
  if (status === "Sold Out") return "Sold Out";
  if (status === "Registration Closed") return "Registration Closed";

  const minPrice = getStartingTicketPrice(event.tickets);
  if (minPrice === null) return "Coming Soon";
  if (minPrice === 0) return "Free";
  return `From £${minPrice}`;
}

/** Extracts the country name from an event city string such as "Bangkok, Thailand (Hybrid)". */
export function getEventCountry(city?: string): string {
  if (!city) return "International";
  const clean = city.replace(/\([^)]*\)/g, "").trim();
  if (clean.includes("/")) {
    const left = clean.split("/")[0].trim();
    const parts = left.split(",").map((s) => s.trim()).filter(Boolean);
    return parts[parts.length - 1] || left;
  }
  const parts = clean.split(",").map((s) => s.trim()).filter(Boolean);
  return parts[parts.length - 1] || clean;
}

/** Extracts clean "City, Country" without parenthetical format suffixes. */
export function getEventLocationLabel(city?: string): string {
  if (!city) return "International";
  return city.replace(/\([^)]*\)/g, "").replace(/\s*\/\s*Hybrid/gi, "").trim();
}

/** Determines attendance format label from event format/city/tickets. */
export function getEventAttendanceFormat(event: {
  format?: string;
  city?: string;
  tickets?: Array<{ name?: string }> | null;
}): string {
  if (event.format && event.format.trim()) {
    return event.format.trim();
  }
  const cityLower = (event.city ?? "").toLowerCase();
  const hasVirtualTicket = Array.isArray(event.tickets)
    ? event.tickets.some((t) => (t?.name ?? "").toLowerCase().includes("virtual"))
    : false;
  if (cityLower.includes("hybrid") || hasVirtualTicket) {
    return "In-person & Virtual";
  }
  if (cityLower.includes("virtual") || cityLower.includes("online")) {
    return "Virtual";
  }
  return "In-person";
}
