import rawSiteJson from "@/content/site.json";

interface SiteAddressObj {
  line1?: string;
  city?: string;
  postcode?: string;
  country?: string;
}

interface SiteJsonShape {
  name?: string;
  shortName?: string;
  tagline?: string;
  logoHeader?: string;
  logoWhite?: string;
  crest?: string;
  favicon?: string;
  email?: string;
  researchEmail?: string;
  awardsEmail?: string;
  membershipEmail?: string;
  hrEmail?: string;
  financeEmail?: string;
  privacyEmail?: string;
  leadsEmail?: string;
  noreplyEmail?: string;
  emails?: Record<string, string | undefined>;
  phone?: string;
  whatsapp?: string;
  phones?: Record<string, string | undefined>;
  address?: string | SiteAddressObj;
  companyLine?: string;
  social?: { linkedin?: string; instagram?: string };
  stats?: { members?: string | number; conferences?: string | number; countries?: string | number; papers?: string | number };
}

const siteJson = rawSiteJson as SiteJsonShape;

export const formatAddress = (addr: unknown) => {
  if (typeof addr === "string") return addr;
  if (addr && typeof addr === "object") {
    const a = addr as SiteAddressObj;
    const locality = [a.city, a.postcode].filter(Boolean).join(" ");
    return [a.line1, locality, a.country].filter(Boolean).join(", ");
  }
  return "23 Kinnaird Avenue, Bromley BR1 4HG, England";
};

export const SITE = {
  name: siteJson.name || "Global Innovation for Research and Skills Development",
  shortName: siteJson.shortName || "GIRSD",
  domain: "https://www.globalrsd.co.uk",
  domainDisplay: "www.globalrsd.co.uk",
  awardsDomain: "awards.globalrsd.co.uk",
  conferencesDomain: "conferences.globalrsd.co.uk",
  tagline: siteJson.tagline || "Advancing Research. Developing Skills.",
  logoHeader: siteJson.logoHeader || "/logo-header.png",
  logoWhite: siteJson.logoWhite || "/logo-white.png",
  crest: siteJson.crest || "/girsd-crest.png",
  favicon: siteJson.favicon || "/favicon.ico",
  email: siteJson.email || siteJson.emails?.info || "info@globalrsd.co.uk",
  researchEmail: siteJson.researchEmail || siteJson.emails?.research || "research@globalrsd.co.uk",
  awardsEmail: siteJson.awardsEmail || siteJson.emails?.awards || "awards@globalrsd.co.uk",
  membershipEmail: siteJson.membershipEmail || siteJson.emails?.membership || "membership@globalrsd.co.uk",
  hrEmail: siteJson.hrEmail || siteJson.emails?.hr || "hr@globalrsd.co.uk",
  financeEmail: siteJson.financeEmail || siteJson.emails?.finance || "finance@globalrsd.co.uk",
  privacyEmail: siteJson.privacyEmail || siteJson.emails?.privacy || "privacy@globalrsd.co.uk",
  leadsEmail: siteJson.leadsEmail || siteJson.emails?.leads || "leads@globalrsd.co.uk",
  noreplyEmail: siteJson.noreplyEmail || siteJson.emails?.noreply || "noreply@globalrsd.co.uk",
  phone: siteJson.phone || siteJson.phones?.main || "+44 7586 261118",
  whatsapp: siteJson.whatsapp || siteJson.phones?.whatsapp || "https://wa.me/447586261118",
  accreditation: "Approved CPD (Continuing Professional Development) provider",
  /**
   * Accreditation & statutory registrations shown as trust badges.
   */
  registrations: {
    cpd: {
      name: "CPD Approved Provider",
      body: "The CPD Group — Provider #788000",
      number: "788000",
    },
    ico: {
      name: "ICO Registered",
      body: "Information Commissioner's Office · ZB898637",
      number: "ZB898637",
    },
    ukrlp: {
      name: "UKRLP Registered",
      body: "UK Register of Learning Providers · UKPRN 10101107",
      number: "10101107",
    },
  },
  credit: { name: "Shahul Hameed", url: "https://www.linkedin.com/in/shahul-hameed16/" },
  techPartner: { name: "Vince AI", url: "https://www.vinceai.co.uk" },
  signatory: {
    name: "Dr. Chandrakumar",
    designation: "Director",
    organisation: "GIRSD, United Kingdom",
  },
  companyLine:
    siteJson.companyLine ||
    "Global Innovation for Research and Skills Development (GIRSD) is a trading name of Q Tech Private Ltd, registered in England & Wales (Company No. 15754767).",
  company: {
    legalName: "Q Tech Private Ltd",
    number: "15754767",
    tradingAs: "Global Innovation for Research and Skills Development (GIRSD)",
    address: formatAddress(siteJson.address),
  },
  social: {
    linkedin: siteJson.social?.linkedin || "https://www.linkedin.com/company/girsd",
    instagram: siteJson.social?.instagram || "https://www.instagram.com/girsd_official/",
  },
  stats: siteJson.stats || {
    members: "2,500+",
    conferences: "18",
    countries: "50+",
    papers: "1,200+",
  },
  memberDiscount: 0.10,       // 10% off conference registrations
  courseMemberDiscount: 0.20, // Academic & Industry: 20% off certified CPD courses
  registrationPricing: {
    earlyBirdDiscount: 0.15,
    lateFeeSurcharge: 0.15,
  },
};
