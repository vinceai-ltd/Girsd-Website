"use client";

import Link from "next/link";
import HeroCard from "@/components/HeroCard";
import { PANEL_FADE_MS, type HeroSlide } from "@/lib/hero";

type HeroSlidePanelProps = {
  slide: HeroSlide;
  index: number;
  total: number;
  isActive: boolean;
  upcomingEvent?: {
    date: string;
    acronym: string;
    title: string;
    slug: string;
  };
};

/**
 * Renders a complete editorial slide featuring the left-hand typography
 * and calls to action alongside the right-hand spotlight card (e.g. countdown,
 * course highlights, or membership perks).
 */
export default function HeroSlidePanel({
  slide,
  index,
  total,
  isActive,
  upcomingEvent,
}: HeroSlidePanelProps) {
  const primary = slide.primaryCta || { label: slide.cta || "Learn More", href: slide.href || "/" };
  const secondary = slide.secondaryCta || { label: "Talk to us", href: "/contact" };

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${slide.headline} ${slide.highlight}`}
      aria-hidden={!isActive}
      className={`${
        isActive
          ? "relative z-10 opacity-100 translate-y-0 pointer-events-auto"
          : "absolute inset-0 z-0 opacity-0 translate-y-4 pointer-events-none"
      } transition-[opacity,transform] ease-out duration-700`}
      style={{ transitionDuration: `${PANEL_FADE_MS}ms` }}
    >
      <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        {/* Left column: Typography & CTAs */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold backdrop-blur-sm sm:text-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
            {slide.eyebrow}
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold leading-[1.15] text-white sm:text-4xl lg:text-5xl">
            {slide.headline}
            <br />
            <span className="text-gold">{slide.highlight}</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {slide.description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Link
              href={primary.href}
              tabIndex={isActive ? 0 : -1}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF57] px-6 py-3 text-sm font-semibold text-[#071B33] shadow-lg transition-all duration-200 hover:bg-[#E8C980] hover:text-[#071B33] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
              aria-label={`${primary.label} — ${slide.headline}`}
            >
              {primary.label}
            </Link>

            <Link
              href={secondary.href}
              tabIndex={isActive ? 0 : -1}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border-[1.5px] border-white bg-transparent px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#071B33] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
            >
              {secondary.label}
            </Link>
          </div>
        </div>

        {/* Right column: Dynamic contextual spotlight card */}
        <div className="w-full max-w-md lg:ml-auto">
          <HeroCard slide={slide} upcomingEvent={upcomingEvent} />
        </div>
      </div>
    </div>
  );
}
