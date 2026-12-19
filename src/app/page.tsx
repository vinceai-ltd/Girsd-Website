import Link from "next/link";
import Image from "next/image";
import TrustBadges from "@/components/TrustBadges";
import HomepageSlides from "@/components/HomepageSlides";
import EventsCarousel from "@/components/EventsCarousel";
import ConferenceMap from "@/components/ConferenceMap";
import Reveal from "@/components/Reveal";
import PromotionBanner from "@/components/PromotionBanner";
import { events } from "@/lib/data/events";
import { getSiteContent } from "@/lib/server/site-content";
import type { Event } from "@/lib/data/events";

export const dynamic = "force-dynamic";

const PROGRAMME_2027 = [
  { label: "Bangkok, Thailand · ICMRISD", date: "22 May 2027", href: "/events/icmrisd-2027", cta: "View Bangkok details" },
  { label: "Oxford, United Kingdom · OICRIGS", date: "24 July 2027", href: "/events/oxford-2027", cta: "View Oxford details" },
  { label: "Tbilisi, Georgia · ICGIETSD", date: "16 October 2027", href: "/events/icgietsd-2027", cta: "View Tbilisi details" },
];

export default async function HomePage() {
  const eventContent = await getSiteContent("events");
  const currentEvents = Array.isArray(eventContent) ? (eventContent as Event[]) : events;

  return (
    <>
      {/* BALANCED 55/45 EDITORIAL HERO */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:py-24">
          <div className="text-left">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-light">
              Global Innovation for Research and Skills Development
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Present your research.<br />Build professional skills.
            </h1>
            <p className="mt-4 max-w-xl text-left text-base leading-relaxed text-slate-200 sm:text-lg">
              Find an international conference, explore professional courses and connect with researchers and practitioners through GIRSD.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/events/conferences"
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gold px-6 py-3 text-sm font-bold text-navy shadow-sm transition hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Explore Conferences</span>
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/courses"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-white/35 bg-transparent px-6 py-3 text-sm font-semibold text-white transition hover:border-gold-light hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Compare Courses
              </Link>
            </div>
          </div>

          <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-xl border border-gold/30 bg-gradient-to-br from-navy-light/50 via-navy to-navy-dark p-6 shadow-2xl sm:h-80 lg:h-[400px]">
            <svg
              viewBox="0 0 460 340"
              role="img"
              aria-label="GIRSD global research and professional skills network illustration"
              className="h-full w-full"
            >
              <defs>
                <radialGradient id="girsdGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#D2A64A" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#071B33" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="230" cy="170" r="145" fill="url(#girsdGlow)" />
              <g stroke="rgba(210,166,74,0.22)" strokeWidth="1" fill="none">
                <circle cx="230" cy="170" r="72" />
                <circle cx="230" cy="170" r="118" strokeDasharray="4 4" />
                <ellipse cx="230" cy="170" rx="145" ry="52" />
                <ellipse cx="230" cy="170" rx="52" ry="145" />
              </g>
              <g stroke="#D2A64A" strokeWidth="1.5" fill="none" opacity="0.75">
                <path d="M90 225 Q 160 130 230 170 T 370 115" strokeDasharray="5 4" />
                <path d="M120 95 Q 200 185 335 235" strokeDasharray="3 4" />
              </g>
              <g fill="#E8C980">
                <circle cx="90" cy="225" r="5" />
                <circle cx="370" cy="115" r="5" />
                <circle cx="120" cy="95" r="4" />
                <circle cx="335" cy="235" r="4" />
              </g>
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <Image
                src="/girsd-crest-transparent.png"
                alt="Official GIRSD Crest"
                width={96}
                height={96}
                priority
                className="h-20 w-20 object-contain drop-shadow-lg sm:h-24 sm:w-24"
              />
              <p className="mt-3 font-display text-sm font-bold tracking-wider text-gold-light uppercase">
                GIRSD · London
              </p>
              <p className="mt-1 text-xs text-slate-200">
                Research · Executive Education · Global Recognition
              </p>
            </div>
          </div>
        </div>
      </section>

      <PromotionBanner placement="home" />

      <HomepageSlides />

      {/* VERIFIED REGISTRATIONS (LOGO-ONLY) */}
      <section className="border-b border-line bg-white" aria-label="Verified registrations and credibility indicators">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <TrustBadges variant="light" heading="Verified Registrations · Q Tech Private Ltd (Company No. 15754767)" />
        </div>
      </section>

      {/* UPCOMING INTERNATIONAL CONFERENCES */}
      <section className="mx-auto max-w-7xl px-4 py-20" aria-labelledby="conferences-2027-heading">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">2027 Programme</p>
          <h2 id="conferences-2027-heading" className="flourish mt-2 font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Find your next conference
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Choose a location or a virtual option. Each conference page explains who can take part, what to submit and how much it costs.
          </p>
        </Reveal>

        <ConferenceMap />

        <div className="mt-8 overflow-hidden rounded-xl border border-line bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-cream text-xs font-bold uppercase tracking-wider text-navy">
              <tr>
                <th className="px-6 py-3.5">2027 Programme</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Venue Status</th>
                <th className="px-6 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PROGRAMME_2027.map((item) => (
                <tr key={item.href} className="hover:bg-cream/60">
                  <td className="px-6 py-4 font-semibold text-navy">{item.label}</td>
                  <td className="px-6 py-4 text-slate-600">{item.date}</td>
                  <td className="px-6 py-4 text-slate-600">Venue announcement forthcoming</td>
                  <td className="px-6 py-4 text-right">
                    <Link href={item.href} className="font-semibold text-gold-dark hover:underline">
                      {item.cta} →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-600">
            Explore past events — Browse previous programmes and available reports.
          </p>
          <Link href="/events" className="btn-outline">
            Explore past &amp; upcoming events
          </Link>
        </div>
      </section>

      {/* EXECUTIVE EDUCATION */}
      <section className="bg-navy py-20 text-white" aria-labelledby="courses-heading">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Executive Education</p>
            <h2 id="courses-heading" className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Choose a course by the work you want to do
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-white/15 bg-white/5 p-8">
              <h3 className="font-display text-2xl font-bold text-white">AI governance</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Explore how organisations assess AI risks, assign responsibility and review decisions.
              </p>
              <Link href="/courses/caig-certificate-in-ai-governance" className="btn-gold mt-6 inline-flex">
                View the AI governance syllabus
              </Link>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/5 p-8">
              <h3 className="font-display text-2xl font-bold text-white">Business analysis</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Learn how to gather requirements, map a process and explain the case for change.
              </p>
              <Link href="/courses/ciba-certificate-in-business-analysis" className="btn-gold mt-6 inline-flex">
                View the business analysis syllabus
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
            <p className="text-sm text-slate-200">
              Compare all courses — Check fees, study time, assessment and certificate details before enrolling.
            </p>
            <Link href="/courses" className="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">
              Compare all courses →
            </Link>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP, AWARDS & WORKSHOPS */}
      <section className="mx-auto max-w-7xl px-4 py-20" aria-labelledby="community-heading">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">GIRSD Community</p>
          <h2 id="community-heading" className="flourish mt-2 font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Take part in the GIRSD community
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="card flex flex-col p-7">
            <h3 className="font-display text-xl font-bold text-navy">Membership</h3>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
              Compare annual fees, eligibility and the discounts available to each member group.
            </p>
            <Link href="/membership" className="mt-6 text-sm font-semibold text-gold-dark hover:underline">
              Compare membership options →
            </Link>
          </div>

          <div className="card flex flex-col p-7">
            <h3 className="font-display text-xl font-bold text-navy">GIRSD Global Awards 2027</h3>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
              Explore the categories and see what evidence to include with a nomination.
            </p>
            <Link href="/awards" className="mt-6 text-sm font-semibold text-gold-dark hover:underline">
              View award criteria →
            </Link>
          </div>

          <div className="card flex flex-col p-7">
            <h3 className="font-display text-xl font-bold text-navy">Workshops</h3>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
              Find practical sessions in research methods, academic writing and professional skills.
            </p>
            <Link href="/events/workshops" className="mt-6 text-sm font-semibold text-gold-dark hover:underline">
              Find a workshop →
            </Link>
          </div>
        </div>
      </section>

      {/* CERTIFICATE VERIFICATION & PARTNERSHIPS */}
      <section className="border-y border-line bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-2">
          <div className="card p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">Verification</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy">Check a GIRSD certificate</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Scan the QR code on your certificate or use the verification details printed on it.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/verify-certificate" className="btn-navy">
                Verify a certificate
              </Link>
              <Link href="/contact?enquiry=certificate" className="btn-outline">
                Get help with an older certificate
              </Link>
            </div>
          </div>

          <div className="card p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">Partnerships</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy">Work with GIRSD</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Planning a research event, faculty workshop or training programme? Tell us about your audience, preferred dates and learning goals.
            </p>
            <div className="mt-6">
              <Link href="/partner" className="btn-gold">
                Discuss a partnership
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* EVENTS ARCHIVE CAROUSEL */}
      <section className="bg-navy-dark py-20 text-white" aria-label="Events directory">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Events Directory</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">Upcoming &amp; Previous Events</h2>
            </div>
            <Link href="/events" className="btn-gold">View all events</Link>
          </div>
          <div className="mt-10">
            <EventsCarousel events={currentEvents} />
          </div>
        </div>
      </section>
    </>
  );
}
