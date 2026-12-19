"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

interface Suggestion {
  id: string;
  title: string;
  reason: string;
  cta: string;
  href: string;
}

const SUGGESTIONS: Record<string, Suggestion> = {
  conferences: {
    id: "conferences",
    title: "GIRSD Research Conferences",
    reason: "Based on your interest in academic research, explore upcoming peer-reviewed international conferences.",
    cta: "Explore Conferences",
    href: "https://conferences.globalrsd.co.uk",
  },
  academy: {
    id: "academy",
    title: "GIRSD Executive Education",
    reason: "Looking to advance your leadership credentials? Browse our 20-CPD-credit executive certificates.",
    cta: "Browse Courses",
    href: "https://academy.globalrsd.co.uk",
  },
  awards: {
    id: "awards",
    title: "GIRSD Global Awards",
    reason: "Recognising excellence across academia and industry. Nominations are open online at zero cost.",
    cta: "Submit a Nomination",
    href: "https://awards.globalrsd.co.uk",
  },
  membership: {
    id: "membership",
    title: "GIRSD Membership",
    reason: "Unlock 10% conference discounts, up to 20% course savings, and post-nominal credentials (MGIRSD / FGIRSD).",
    cta: "Join Membership",
    href: "https://membership.globalrsd.co.uk",
  },
  workshops: {
    id: "workshops",
    title: "GIRSD Skills Workshops",
    reason: "Build practical research and publishing skills in small, practitioner-led masterclasses.",
    cta: "View Workshops",
    href: "https://workshops.globalrsd.co.uk",
  },
  partners: {
    id: "partners",
    title: "Partnerships & Internships",
    reason: "Collaborate with GIRSD on institutional alliances, student mobility, and accredited internships.",
    cta: "Partner With Us",
    href: "https://partners.globalrsd.co.uk",
  },
};

function inferFromPath(pathname: string): string {
  if (pathname.startsWith("/courses")) return "academy";
  if (pathname.startsWith("/awards")) return "awards";
  if (pathname.startsWith("/membership")) return "membership";
  if (pathname.startsWith("/events/workshops")) return "workshops";
  if (pathname.startsWith("/partner") || pathname.startsWith("/internship")) return "partners";
  if (pathname.startsWith("/events")) return "conferences";
  return "academy";
}

export default function SmartConcierge() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("academy");

  useEffect(() => {
    try {
      const inferred = inferFromPath(pathname);
      const stored = localStorage.getItem("girsd_intent");
      if (pathname !== "/") {
        localStorage.setItem("girsd_intent", inferred);
        setSelectedId(inferred);
      } else if (stored && SUGGESTIONS[stored]) {
        setSelectedId(stored);
      } else {
        setSelectedId(inferred);
      }
    } catch {
      /* ignore storage errors */
    }
  }, [pathname]);

  const active = SUGGESTIONS[selectedId] ?? SUGGESTIONS.academy;

  const chooseIntent = (id: string) => {
    setSelectedId(id);
    try {
      localStorage.setItem("girsd_intent", id);
    } catch {
      /* ignore */
    }
  };

  if (dismissed) return null;

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-30">
      {open ? (
        <div className="w-80 rounded-2xl border border-gold/40 bg-navy p-5 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                AI Programme Concierge
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-white">
                {active.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge"
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">{active.reason}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Object.values(SUGGESTIONS).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => chooseIntent(s.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  s.id === active.id
                    ? "bg-gold text-navy"
                    : "bg-white/10 text-slate-200 hover:bg-white/20"
                }`}
              >
                {s.id.charAt(0).toUpperCase() + s.id.slice(1)}
              </button>
            ))}
          </div>
          <Link
            href={active.href}
            className="btn-gold mt-4 block w-full text-center text-xs"
          >
            {active.cta} →
          </Link>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-gold/50 bg-navy text-xs font-semibold text-white shadow-lg transition hover:bg-navy-light sm:h-auto sm:w-auto sm:px-4 sm:py-2.5"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">AI Guide · {active.title.replace("GIRSD ", "")}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss AI Guide"
            className="hidden h-7 w-7 items-center justify-center rounded-full bg-navy/80 text-[11px] text-slate-200 hover:bg-navy sm:inline-flex"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
