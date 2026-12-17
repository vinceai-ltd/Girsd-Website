export type DivisionId =
  | "conferences"
  | "academy"
  | "awards"
  | "membership"
  | "workshops"
  | "partners";

export interface DivisionConfig {
  id: DivisionId;
  name: string;
  tagline: string;
  basePath: string;
  ctaLabel: string;
  ctaHref: string;
  nav: { href: string; label: string }[];
}

export const DIVISIONS: Record<DivisionId, DivisionConfig> = {
  conferences: {
    id: "conferences",
    name: "GIRSD Conferences",
    tagline: "International Research Conferences & Symposia",
    basePath: "/events/conferences",
    ctaLabel: "Book Conference Tickets",
    ctaHref: "/events/conferences",
    nav: [
      { href: "/", label: "Conferences Home" },
      { href: "/events", label: "All Events" },
      { href: "/verify-certificate", label: "Verify Certificate" },
      { href: "/contact", label: "Contact" },
    ],
  },
  academy: {
    id: "academy",
    name: "GIRSD Academy",
    tagline: "CPD-Accredited Executive Education",
    basePath: "/courses",
    ctaLabel: "Browse Courses",
    ctaHref: "/courses",
    nav: [
      { href: "/", label: "Academy Home" },
      { href: "/verify-certificate", label: "Verify Certificate" },
      { href: "/contact?enquiry=advisor", label: "Speak to Advisor" },
    ],
  },
  awards: {
    id: "awards",
    name: "GIRSD Global Awards",
    tagline: "Celebrating Academic & Industry Excellence",
    basePath: "/awards",
    ctaLabel: "Submit Nomination",
    ctaHref: "/awards#nominate",
    nav: [
      { href: "/", label: "Awards Home" },
      { href: "/awards#nominate", label: "Nominate" },
      { href: "/contact", label: "Contact" },
    ],
  },
  membership: {
    id: "membership",
    name: "GIRSD Membership",
    tagline: "Worldwide Scholar & Professional Network",
    basePath: "/membership",
    ctaLabel: "Join as a Member",
    ctaHref: "/membership",
    nav: [
      { href: "/", label: "Membership Home" },
      { href: "/verify-membership", label: "Verify Membership" },
      { href: "/contact", label: "Contact" },
    ],
  },
  workshops: {
    id: "workshops",
    name: "GIRSD Workshops",
    tagline: "Practitioner-Led Skills Masterclasses",
    basePath: "/events/workshops",
    ctaLabel: "Browse Workshops",
    ctaHref: "/events/workshops",
    nav: [
      { href: "/", label: "Workshops Home" },
      { href: "/events", label: "All Events" },
      { href: "/contact", label: "Contact" },
    ],
  },
  partners: {
    id: "partners",
    name: "GIRSD Partnerships",
    tagline: "Institutional Alliances & Accredited Internships",
    basePath: "/partner",
    ctaLabel: "Partner With Us",
    ctaHref: "/partner",
    nav: [
      { href: "/", label: "Partnerships" },
      { href: "/internship", label: "Internships" },
      { href: "/contact", label: "Contact" },
    ],
  },
};

export function getDivisionFromHost(host: string): DivisionConfig | null {
  const cleanHost = host.split(":")[0].toLowerCase();
  const rawSub = cleanHost.endsWith(".globalrsd.co.uk")
    ? cleanHost.replace(".globalrsd.co.uk", "")
    : cleanHost.endsWith(".localhost")
      ? cleanHost.replace(".localhost", "")
      : "";
  const sub = rawSub.startsWith("www.") ? rawSub.slice(4) : rawSub;
  return (DIVISIONS as Record<string, DivisionConfig | undefined>)[sub] ?? null;
}
