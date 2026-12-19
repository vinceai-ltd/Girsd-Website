"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

const SLIDES = [
  {
    id: "conferences",
    eyebrow: "01 · International Conferences",
    title: "Peer-Reviewed Research Symposia Across 3 Continents",
    summary: "Present original work in Bangkok, Oxford, or Tbilisi—or join live virtual tracks with international researchers.",
    cta: "Explore 2027 Conferences",
    href: "/events/conferences",
  },
  {
    id: "courses",
    eyebrow: "02 · Executive Education",
    title: "Applied Programmes in AI Governance, Risk & Strategy",
    summary: "Structured 20-hour executive certificates designed for analysts, directors, and senior practitioners.",
    cta: "Explore Executive Portfolio",
    href: "/courses#portfolio",
    secondaryCta: "Speak to a Programme Advisor",
    secondaryHref: "/contact?enquiry=advisor&subject=Executive%20Education%20Advisory%20Enquiry",
  },
  {
    id: "awards",
    eyebrow: "03 · GIRSD Global Awards 2027",
    title: "Recognising Academic & Industry Excellence Worldwide",
    summary: "Free online nomination, independent evaluation, and complimentary digital winner certificates.",
    cta: "Review Award Criteria",
    href: "/awards",
  },
  {
    id: "membership",
    eyebrow: "04 · Global Membership",
    title: "Connect with Scholars & Fellows (MGIRSD / FGIRSD)",
    summary: "Enjoy conference and course fee reductions, peer-review opportunities, and a verified digital member ID.",
    cta: "Compare Membership Tiers",
    href: "/membership",
  },
];

export default function HomepageSlides() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % SLIDES.length), 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = SLIDES[active];

  function prevSlide() {
    setActive((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  }

  function nextSlide() {
    setActive((i) => (i + 1) % SLIDES.length);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="GIRSD Programme Highlights"
      className="border-b border-line bg-cream py-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (dx > 40) prevSlide();
        else if (dx < -40) nextSlide();
        touchStartX.current = null;
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") nextSlide();
        else if (e.key === "ArrowLeft") prevSlide();
      }}
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-6 rounded-2xl border border-line bg-[#071B33] p-6 text-white shadow-card sm:p-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div className="transition-opacity duration-300">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C980]">{current.eyebrow}</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">{current.title}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">{current.summary}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href={current.href}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#D4AF57] px-6 py-3 text-sm font-semibold text-[#071B33] shadow-sm transition-all duration-200 hover:bg-[#E8C980] hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
              >
                {current.cta}
              </Link>
              {current.secondaryCta && current.secondaryHref && (
                <Link
                  href={current.secondaryCta ? current.secondaryHref : "/contact"}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border-[1.5px] border-white bg-transparent px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
                >
                  {current.secondaryCta}
                </Link>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label="Programme highlight slides">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  onClick={() => setActive(idx)}
                  className={`min-h-[60px] rounded-xl border p-3.5 text-left transition ${
                    idx === active
                      ? "border-[#D4AF57] bg-[#102E50] text-white shadow-sm"
                      : "border-white/15 bg-white/5 text-slate-200 hover:border-[#D4AF57]/60 hover:bg-white/10"
                  }`}
                >
                  <span className={`block text-[10px] font-bold uppercase tracking-wider ${idx === active ? "text-[#E8C980]" : "text-[#D4AF57]"}`}>
                    0{idx + 1}
                  </span>
                  <span className="mt-1 block font-display text-sm font-bold leading-snug text-white">
                    {s.eyebrow.split("· ")[1]}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-white/25 bg-transparent px-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#071B33]"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-white/25 bg-transparent px-3 text-xs font-semibold text-white transition hover:bg-white hover:text-[#071B33]"
              >
                {paused ? "Play" : "Pause"}
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-white/25 bg-transparent px-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#071B33]"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
