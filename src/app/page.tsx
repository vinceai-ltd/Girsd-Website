import Link from "next/link";
import CountUp from "@/components/CountUp";
import TrustBadges from "@/components/TrustBadges";
import EventsCarousel from "@/components/EventsCarousel";
import Testimonials from "@/components/Testimonials";
import HomeHeroCarousel from "@/components/HomeHeroCarousel";
import Reveal from "@/components/Reveal";
import { events, nextEvent } from "@/lib/data/events";
import { courses } from "@/lib/data/courses";
import { SITE } from "@/lib/site";
import { courseImage } from "@/lib/images";
import type { Event } from "@/lib/data/events";
import type { Course } from "@/lib/data/courses";
import type { HeroSlide } from "@/lib/hero";
import PromotionBanner from "@/components/PromotionBanner";
import { getSiteContent } from "@/lib/server/site-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [eventContent, courseContent, heroContent, siteContent] = await Promise.all([
    getSiteContent("events"),
    getSiteContent("courses"),
    getSiteContent("hero"),
    getSiteContent("site"),
  ]);
  const currentEvents = Array.isArray(eventContent) ? eventContent as Event[] : events;
  const currentCourses = Array.isArray(courseContent) ? courseContent as Course[] : courses;
  const services = Array.isArray(heroContent) ? heroContent as HeroSlide[] : [];
  const site = siteContent && typeof siteContent === "object" ? siteContent as typeof SITE : SITE;
  const upcoming =
    currentEvents.filter((e) => new Date(e.date) > new Date()).sort((a, b) => +new Date(a.date) - +new Date(b.date))[0] ??
    currentEvents[0] ?? nextEvent();
  const featuredCourses = currentCourses.slice(0, 3);

  const parseStat = (val: any, fallbackNum: number, fallbackSuffix = "") => {
    if (typeof val === "number") return { num: val, suffix: fallbackSuffix };
    if (typeof val === "string") {
      const cleaned = val.replace(/,/g, "").trim();
      const match = cleaned.match(/^(\d+)(.*)$/);
      if (match) {
        return { num: parseInt(match[1], 10), suffix: match[2] || fallbackSuffix };
      }
    }
    return { num: fallbackNum, suffix: fallbackSuffix };
  };

  return (
    <>
      <HomeHeroCarousel slides={services} upcomingEvent={upcoming} />
      <PromotionBanner placement="home" />

      {/* STATS */}
      <section className="relative z-10 border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-slate-100 px-4 py-12 text-center md:grid-cols-4">
          {[
            { ...parseStat(site.stats.members, 2500, "+"), label: "Members worldwide" },
            { ...parseStat(site.stats.conferences, 18, ""), label: "Conferences delivered" },
            { ...parseStat(site.stats.countries, 50, "+"), label: "Countries represented" },
            { ...parseStat(site.stats.papers, 1200, "+"), label: "Papers presented" },
          ].map((s) => (
            <div key={s.label} className="px-4 py-2">
              <p className="font-display text-4xl font-bold tracking-tight text-navy sm:text-5xl">
                <CountUp end={s.num} suffix={s.suffix} />
              </p>
              <div className="mx-auto my-2.5 h-0.5 w-8 rounded-full bg-gold/70" />
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ACCREDITATIONS */}
      <section className="border-b border-slate-200/80 bg-slate-50/70" aria-label="Accreditations and registrations">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <TrustBadges variant="light" heading="Accredited & Registered" />
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <Reveal className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">Our Six Core Services</p>
          <h2 className="flourish mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Dedicated Programmes, Distinct Journeys</h2>
          <p className="mx-auto mt-5 max-w-2xl text-center text-base leading-relaxed text-slate-600">
            Explore each of our six independent divisions—tailored for researchers,
            executives, institutions, and emerging scholars.
          </p>
        </Reveal>
        <div className="mt-14 space-y-8">
          {services.map((s, i) => {
            const isAlt = i % 2 === 1;
            const audienceLabels: Record<string, string> = {
              conferences: "For Researchers & Academics",
              courses: "For Executives & Leaders",
              awards: "For Achievers & Institutions",
              membership: "For Global Scholars",
              workshops: "For Practitioners & Authors",
              partnerships: "For Universities & Graduates",
            };
            const audience = audienceLabels[s.id] ?? "GIRSD Division";
            const subdomainMap: Record<string, string> = {
              conferences: "conferences",
              courses: "academy",
              awards: "awards",
              membership: "membership",
              workshops: "workshops",
              partnerships: "partners",
            };
            const subdomainUrl = `https://${subdomainMap[s.id] ?? s.id}.globalrsd.co.uk`;
            return (
              <Reveal key={s.id ?? s.title} delay={i * 60}>
                <div
                  className={`rounded-2xl border p-8 transition-shadow hover:shadow-lg sm:p-10 ${
                    isAlt
                      ? "border-navy/15 bg-navy text-white"
                      : "border-slate-200 bg-white text-slate-900"
                  }`}
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex rounded-lg p-2.5 ${
                            isAlt ? "bg-gold text-navy" : "bg-navy text-gold"
                          }`}
                        >
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={s.icon} />
                          </svg>
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                            isAlt
                              ? "bg-white/10 text-gold-light"
                              : "bg-slate-100 text-navy"
                          }`}
                        >
                          0{i + 1} · {audience}
                        </span>
                      </div>
                      <h3 className={`mt-4 font-display text-2xl font-bold sm:text-3xl ${isAlt ? "text-white" : "text-navy"}`}>
                        {s.title}
                      </h3>
                      <p className={`mt-2.5 text-base leading-relaxed ${isAlt ? "text-slate-300" : "text-slate-600"}`}>
                        {s.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <Link
                        href={subdomainUrl}
                        className={isAlt ? "btn-gold" : "btn-primary"}
                      >
                        {s.primaryCta?.label ?? s.cta ?? "Explore service"}
                      </Link>
                      {s.secondaryCta && (
                        <Link
                          href={subdomainUrl}
                          className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                            isAlt
                              ? "border-white/25 text-white hover:bg-white/10"
                              : "border-slate-300 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {s.secondaryCta.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section className="bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-navy-light/40 via-navy to-navy-dark py-24 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Global Conferences & Summits</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Upcoming Events</h2>
              <p className="mt-2 text-slate-300">Choose your next opportunity to present, learn and connect.</p>
            </div>
            <Link href="/events" className="btn-gold">View all events</Link>
          </Reveal>
          <div className="mt-12">
            <EventsCarousel events={currentEvents} />
          </div>
        </div>
      </section>

      {/* COURSES TEASER */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">Executive & Clinical Certificates</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Featured Courses</h2>
            <p className="mt-2 text-slate-600">Certified, tutor-supported online learning.</p>
          </div>
          <Link href="/courses" className="btn-navy">Browse all courses</Link>
        </Reveal>
        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {featuredCourses.map((c, i) => (
            <Reveal key={c.slug} delay={i * 100}>
              <Link href={`/courses/${c.slug}`} className="card card-lift group flex h-full flex-col overflow-hidden">
                <div className="img-zoom relative h-48 shrink-0">
                  <img src={c.image ?? courseImage(c.category)} alt="" loading="lazy" width={500} height={300} className="h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold backdrop-blur-sm">
                    {c.level}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">{c.category}</p>
                  <h3 className="mt-2 font-display text-xl font-bold leading-snug group-hover:text-gold-dark">{c.title}</h3>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">{c.summary}</p>
                  <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-600">{c.duration}</p>
                      <p className="mt-0.5 font-display text-xl font-bold text-navy">£{c.price}</p>
                    </div>
                    <span className="text-sm font-semibold text-gold-dark group-hover:underline">View syllabus →</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <Testimonials />

      {/* PRIMARY CTA */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-navy-light/50 via-navy to-navy-dark py-24 text-center text-white">
        <Reveal className="relative z-10 mx-auto max-w-3xl px-4">
          <span className="inline-block rounded-full border border-gold/40 bg-gold/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
            Global Membership
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Join a Global Community of Researchers & Professionals
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-300">
            Members enjoy a 10% discount on every conference ticket, 5% on online
            courses, mentoring and more — from just £49 a year.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/membership" className="btn-gold">Explore Membership</Link>
            <Link href="/contact" className="inline-flex items-center rounded-lg border-2 border-white/50 px-5 py-2.5 font-semibold text-white transition-all hover:border-gold hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold">
              Talk to Us
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
