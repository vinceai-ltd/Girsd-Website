"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  getEventAttendanceFormat,
  getEventCountry,
  getEventLifecycleStatus,
  type Event,
} from "@/lib/data/events";
import { eventImage } from "@/lib/images";

/** Auto-advancing, scroll-snap events carousel with arrow controls (pauses on hover/focus). */
export default function EventsCarousel({ events }: { events: Event[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  function scrollByCard(dir: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 24 : 360;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: step * dir, behavior: "smooth" });
  }

  useEffect(() => {
    if (paused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = setInterval(() => scrollByCard(1), 4500);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        ref={track}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Upcoming events carousel"
      >
        {events.map((e) => {
          const country = getEventCountry(e.city);
          const format = getEventAttendanceFormat(e);
          const lifecycle = getEventLifecycleStatus(e);
          const statusLabel =
            lifecycle === "Completed" ? "Event Completed" : lifecycle;
          const dateLabel = new Date(e.date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });

          return (
            <Link
              key={e.slug}
              data-card
              href={`/events/${e.slug}`}
              className="group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-white/10 bg-white/5 transition duration-300 hover:-translate-y-1.5 hover:border-gold/60 hover:bg-white/10 hover:shadow-2xl sm:w-[46%] lg:w-[31%]"
            >
              <div className="img-zoom relative h-44">
                <Image
                  src={e.image ?? eventImage(e.category)}
                  alt={e.title}
                  width={600}
                  height={350}
                  unoptimized={Boolean((e.image ?? eventImage(e.category)).startsWith("http"))}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded bg-navy/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-gold-light backdrop-blur-sm">
                  {e.category}
                </span>
                <span className="absolute bottom-3 left-3 rounded bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {country}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-gold-light">
                    {dateLabel}
                  </p>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-100">
                    {statusLabel}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white group-hover:text-gold-light">
                  {e.title}
                </h3>
                <p className="mt-2 text-xs font-medium text-slate-300">
                  {format}
                </p>
                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-gold-light">
                      {e.acronym}
                    </span>
                    <span className="text-sm font-semibold text-white underline-offset-4 group-hover:underline">
                      View Event →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-2 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Previous events"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition hover:border-gold hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M15 6l-6 6 6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Next events"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition hover:border-gold hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M9 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
