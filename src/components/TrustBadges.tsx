import fs from "fs";
import path from "path";
import Image from "next/image";
import { SITE } from "@/lib/site";

/**
 * Accreditation trust badges: CPD Provider · ICO Registered · UKRLP Registered.
 *
 * Artwork rules:
 * - By default each badge renders a brand-styled emblem (original SVG, drawn
 *   in-house — NOT a copy of any body's trademark).
 * - Official artwork lives in /public/accreditations. Each body supplies a
 *   dark-on-transparent version (for light/white sections) and a
 *   white-on-transparent version (for the navy footer). Drop them in as:
 *     {key}-light.{png,svg,webp,jpg}  — used on light/cream backgrounds
 *     {key}-dark.{png,svg,webp,jpg}   — used on the navy footer
 *   If only one file is supplied, name it {key}.{ext} and it is used for
 *   both — not ideal contrast-wise, but better than the placeholder emblem.
 *   Currently populated: ico-light/ico-dark is the official ICO logo (from
 *   ICO's own brand pack). cpd-light/cpd-dark and ukrlp-light/ukrlp-dark are
 *   hand-redrawn approximations of each body's mark (built from reference
 *   images/certificates, not their source files — neither CPD Group nor
 *   UKRLP publish a downloadable brand pack). Swap in the real artwork the
 *   moment it's available, same filenames, no code change needed.
 * - Registration numbers come from SITE.registrations in src/lib/site.ts.
 */

type BadgeKey = "cpd" | "ico" | "ukrlp";
const ORDER: BadgeKey[] = ["cpd", "ico", "ukrlp"];
const EXTENSIONS = ["png", "svg", "webp", "jpg"];

function officialLogo(key: BadgeKey, dark: boolean): string | null {
  try {
    const bases = dark ? [`${key}-dark`, key] : [`${key}-light`, key];
    for (const base of bases) {
      for (const ext of EXTENSIONS) {
        const rel = `/accreditations/${base}.${ext}`;
        if (fs.existsSync(path.join(process.cwd(), "public", rel))) return rel;
      }
    }
  } catch {
    /* filesystem unavailable — fall back to emblem */
  }
  return null;
}

function Emblem({ badge, dark }: { badge: BadgeKey; dark: boolean }) {
  const ring = "#C9A227";
  const face = dark ? "#0E1730" : "#14213D";
  const icon =
    badge === "cpd" ? (
      // Certificate / ribbon
      <g stroke={ring} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="17" y="18" width="30" height="22" rx="2.5" />
        <path d="M22 25h20M22 30h14" />
        <circle cx="40" cy="41" r="6.5" fill={face} />
        <path d="M37 46l-2 8 5-3 5 3-2-8" fill={face} />
        <circle cx="40" cy="41" r="6.5" />
      </g>
    ) : badge === "ico" ? (
      // Shield + padlock (data protection)
      <g stroke={ring} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 14l15 5v11c0 10-6.5 16.5-15 20-8.5-3.5-15-10-15-20V19l15-5z" />
        <rect x="26" y="30" width="12" height="10" rx="1.8" />
        <path d="M28.5 30v-3.2a3.5 3.5 0 017 0V30" />
      </g>
    ) : (
      // Registry ledger + UK check
      <g stroke={ring} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 16h18a5 5 0 015 5v27H25a5 5 0 01-5-5V16z" />
        <path d="M43 21h3v27H26" />
        <path d="M26 26h11M26 32h8" />
        <path d="M27 41.5l3.5 3.5 6.5-6.5" />
      </g>
    );
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" role="img" aria-hidden="true" className="shrink-0">
      <circle cx="32" cy="32" r="30" fill={face} stroke={ring} strokeWidth="2.4" />
      <circle cx="32" cy="32" r="25.5" fill="none" stroke={ring} strokeWidth="0.9" opacity="0.55" />
      {icon}
    </svg>
  );
}

export default function TrustBadges({
  variant = "light",
  heading,
}: {
  /** "light" for cream/white sections, "dark" for the footer */
  variant?: "light" | "dark";
  heading?: string;
}) {
  const dark = variant === "dark";
  return (
    <div>
      {heading && (
        <p
          className={`mb-6 text-center text-xs font-semibold uppercase tracking-[0.2em] ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {heading}
        </p>
      )}
      <ul className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
        {ORDER.map((key) => {
          const reg = SITE.registrations[key];
          const logo = officialLogo(key, dark);
          return (
            <li key={key} className="flex items-center justify-center">
              {logo ? (
                <Image
                  src={logo}
                  alt={reg.name}
                  width={160}
                  height={80}
                  unoptimized
                  className="h-12 w-auto max-w-[140px] object-contain opacity-90 sm:h-14"
                />
              ) : (
                <Emblem badge={key} dark={dark} />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
