"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  cta: string;
  href: string;
  secondaryCta?: string;
  secondaryHref?: string;
  image: string;
  imageAlt: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: "conferences",
    eyebrow: "01 · International Conferences",
    title: "Peer-Reviewed Research Symposia Across 3 Continents",
    summary:
      "Present original work in Bangkok, Oxford, or Tbilisi—or join live virtual tracks with international researchers.",
    cta: "Explore 2027 Conferences",
    href: "/events/conferences",
    secondaryCta: "Compare Courses",
    secondaryHref: "/courses",
    image: "/hero.jpg",
    imageAlt: "International academic conference auditorium and research delegates",
  },
  {
    id: "courses",
    eyebrow: "02 · Executive Education",
    title: "Applied Programmes in AI Governance, Risk & Strategy",
    summary:
      "Applied executive certificates designed for analysts, directors, and senior practitioners.",
    cta: "Explore Executive Portfolio",
    href: "/courses#portfolio",
    secondaryCta: "Speak to a Programme Advisor",
    secondaryHref:
      "/contact?enquiry=advisor&subject=Executive%20Education%20Advisory%20Enquiry",
    image: "/courses/1.jpg",
    imageAlt: "Executive education seminar and strategic leadership study",
  },
  {
    id: "awards",
    eyebrow: "03 · GIRSD Global Awards 2027",
    title: "Recognising Academic & Industry Excellence Worldwide",
    summary:
      "Free online nomination, independent evaluation, and complimentary digital winner certificates.",
    cta: "Review Award Criteria",
    href: "/awards",
    image: "/awards.png",
    imageAlt: "GIRSD Global Awards 2027 recognition ceremony",
  },
  {
    id: "membership",
    eyebrow: "04 · Global Membership",
    title: "Connect with Scholars & Fellows (MGIRSD / FGIRSD)",
    summary:
      "Enjoy conference and course fee reductions, peer-review opportunities, and a verified digital member ID.",
    cta: "Compare Membership Tiers",
    href: "/membership",
    image: "/membership.jpg",
    imageAlt: "Global professional and academic membership network",
  },
];

export default function HomepageSlides() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = setInterval(
      () => setActive((i) => (i + 1) % SLIDES.length),
      7000
    );
    return () => clearInterval(timer);
  }, [paused, reducedMotion]);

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
      className="w-full overflow-hidden bg-[#071B33] text-white"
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
      {/* Top: Full-width slide photography at 80% viewport height */}
      <div className="relative h-[48vh] min-h-[260px] w-full bg-[#04101F] sm:h-[62vh] lg:h-[80vh]">
        {SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            aria-hidden={idx !== active}
            className={`pointer-events-none absolute inset-0 ${
              reducedMotion ? "" : "transition-opacity duration-700 ease-out"
            } ${idx === active ? "opacity-100" : "opacity-0"}`}
          >
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              fill
              priority={idx === 0}
              quality={90}
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        ))}
      </div>

      {/* Bottom: Dedicated Deep Navy editorial band with text on left and controls on right */}
      <div className="border-t border-[#D4AF57]/30 bg-[#071B33]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-7">
          {/* Left: Slide Copy & CTAs */}
          <div
            key={current.id}
            className={`max-w-2xl ${reducedMotion ? "" : "animate-fadeUp"}`}
          >
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E8C980] sm:text-sm">
              {current.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              {current.title}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {current.summary}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href={current.href}
                className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF57] px-6 py-3 text-sm font-semibold text-[#071B33] shadow-sm transition-all duration-200 hover:bg-[#E8C980] hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
              >
                <span>{current.cta}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              {current.secondaryCta && current.secondaryHref && (
                <Link
                  href={current.secondaryHref}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border-[1.5px] border-white bg-transparent px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
                >
                  {current.secondaryCta}
                </Link>
              )}
            </div>
          </div>

          {/* Right: Compact Slide Selector Box */}
          <div className="w-full shrink-0 rounded-xl border border-white/15 bg-[#04101F]/70 p-4 shadow-xl lg:w-[350px]">
            <div
              className="grid grid-cols-2 gap-2"
              role="tablist"
              aria-label="Programme highlight slides"
            >
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  onClick={() => setActive(idx)}
                  className={`min-h-[48px] rounded-lg border px-3 py-2 text-left transition ${
                    idx === active
                      ? "border-[#D4AF57] bg-[#102E50] text-white shadow-sm"
                      : "border-white/15 bg-white/5 text-slate-200 hover:border-[#D4AF57]/60 hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`block text-[10px] font-bold uppercase tracking-wider ${
                      idx === active ? "text-[#E8C980]" : "text-[#D4AF57]"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span className="mt-0.5 block truncate font-display text-xs font-semibold text-white">
                    {s.eyebrow.split("· ")[1]}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/15 pt-3">
              {/* Slide Indicators */}
              <div className="flex items-center gap-1.5" aria-label="Slide indicators">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}: ${s.eyebrow.split("· ")[1]}`}
                    onClick={() => setActive(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === active
                        ? "w-6 bg-[#D4AF57]"
                        : "w-2 bg-white/35 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>

              {/* Prev / Pause / Next */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-white/25 bg-transparent px-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980]"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                  className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-white/25 bg-transparent px-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980]"
                >
                  {paused ? "Play" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-white/25 bg-transparent px-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980]"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
