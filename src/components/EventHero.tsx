import Image from "next/image";
import {
  getEventAttendanceFormat,
  getEventLifecycleStatus,
  getEventLocationLabel,
  isEventCompleted,
  type Event,
} from "@/lib/data/events";
import { eventImage } from "@/lib/images";

export default function EventHero({
  event,
  dateRange,
}: {
  event: Event;
  dateRange: string;
}) {
  const completed = isEventCompleted(event);
  const lifecycle = getEventLifecycleStatus(event);
  const statusLabel = completed ? "Event Completed" : lifecycle;
  const location = getEventLocationLabel(event.city);
  const format = getEventAttendanceFormat(event);
  const coverSrc = event.image ?? eventImage(event.category);

  return (
    <section
      className="relative w-full overflow-hidden bg-[#071B33] text-white"
      aria-label={`${event.acronym} overview`}
    >
      <div className="relative flex min-h-[76vh] w-full items-center lg:min-h-[80vh]">
        <Image
          src={coverSrc}
          alt={event.title}
          fill
          priority
          quality={85}
          sizes="100vw"
          unoptimized={coverSrc.startsWith("http")}
          className="object-cover object-center"
        />

        {/* Subtle navy gradient overlays for crisp text contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071B33]/95 via-[#071B33]/80 to-[#071B33]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071B33]/90 via-transparent to-[#071B33]/40"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl animate-fadeUp">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded bg-[#D4AF57] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#071B33]">
                {event.acronym}
              </span>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C980]">
                {event.category}
              </span>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  completed
                    ? "border-white/30 bg-white/10 text-slate-200"
                    : "border-[#D4AF57]/60 bg-[#071B33]/70 text-[#E8C980]"
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {event.title}
            </h1>

            <dl className="mt-6 grid gap-3 text-sm text-slate-100 sm:grid-cols-3 sm:gap-6">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#E8C980]">
                  Date
                </dt>
                <dd className="mt-1 font-medium text-white">{dateRange}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#E8C980]">
                  Location
                </dt>
                <dd className="mt-1 font-medium text-white">{location}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#E8C980]">
                  Format
                </dt>
                <dd className="mt-1 font-medium text-white">{format}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {!completed && (
                <a
                  href="#tickets"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#D4AF57] px-6 py-3 text-sm font-semibold text-[#071B33] shadow-sm transition-all duration-200 hover:bg-[#E8C980] hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
                >
                  Register Now
                </a>
              )}
              <a
                href="#event-details"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border-[1.5px] border-white bg-transparent px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
              >
                Explore Conference
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
