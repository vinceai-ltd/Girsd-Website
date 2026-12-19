import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EventHero from "@/components/EventHero";
import EventContentAccordion, {
  type AccordionSectionItem,
} from "@/components/EventContentAccordion";
import TicketSelector from "@/components/TicketSelector";
import {
  events,
  getEventAttendanceFormat,
  getEventLocationLabel,
  isEventCompleted,
  type Event,
} from "@/lib/data/events";
import { getSiteContent } from "@/lib/server/site-content";

export const dynamic = "force-dynamic";

function getAboutHeading(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes("workshop")) return "About the Workshop";
  if (lower.includes("symposium")) return "About the Symposium";
  if (lower.includes("seminar")) return "About the Seminar";
  return "About the Conference";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await getSiteContent("events");
  const currentEvents = Array.isArray(content) ? (content as Event[]) : events;
  const event =
    currentEvents.find((item) => item.slug === slug) ??
    events.find((item) => item.slug === slug);
  if (!event) return {};
  return {
    title: `${event.acronym} — ${event.title}`,
    description: event.summary,
    alternates: { canonical: `/events/${event.slug}` },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getSiteContent("events");
  const currentEvents = Array.isArray(content) ? (content as Event[]) : events;
  const event =
    currentEvents.find((item) => item.slug === slug) ??
    events.find((item) => item.slug === slug);
  if (!event) notFound();

  const dateRange =
    new Date(event.date).toDateString() === new Date(event.endDate).toDateString()
      ? new Date(event.date).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : `${new Date(event.date).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
        })} – ${new Date(event.endDate).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}`;

  const rawEvent = event as Event & {
    earlyBirdEnds?: string;
    normalEnds?: string;
  };
  const earlyBirdEnds =
    event.registrationDeadlines?.earlyBirdEnds ?? rawEvent.earlyBirdEnds;
  const normalEnds =
    event.registrationDeadlines?.normalEnds ?? rawEvent.normalEnds;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const sections: AccordionSectionItem[] = [];

  if (event.description) {
    sections.push({
      id: "about",
      title: getAboutHeading(event.category),
      content: (
        <div className="space-y-4 text-base leading-relaxed text-slate-700">
          <p>{event.description}</p>
        </div>
      ),
    });
  }

  if (event.themes && event.themes.length > 0) {
    sections.push({
      id: "themes",
      title: "Themes & Tracks",
      content: (
        <ul className="grid gap-3 sm:grid-cols-2">
          {event.themes.map((t) => (
            <li
              key={t}
              className="flex items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-sm leading-relaxed text-slate-700"
            >
              <span aria-hidden="true" className="mt-0.5 text-[#8F6B22]">
                ◆
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  const whyTakePartItems =
    event.whyTakePart && event.whyTakePart.length > 0
      ? event.whyTakePart
      : [
          {
            title: "Present your work",
            body: "Share ideas, findings and practical experience with an international audience.",
          },
          {
            title: "Learn from peers",
            body: "Hear current thinking from invited speakers and contributors across the field.",
          },
          {
            title: "Build useful connections",
            body: "Meet researchers, professionals and organisations working on related challenges.",
          },
        ];

  sections.push({
    id: "why-take-part",
    title: "Why Take Part?",
    content: (
      <div className="grid gap-5 md:grid-cols-3">
        {whyTakePartItems.map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5"
          >
            <h3 className="font-display text-lg font-bold text-[#071B33]">
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
          </article>
        ))}
      </div>
    ),
  });

  if (event.whoShouldAttend && event.whoShouldAttend.length > 0) {
    sections.push({
      id: "who-should-attend",
      title: "Who Should Attend?",
      content: (
        <ul className="grid gap-3 sm:grid-cols-2">
          {event.whoShouldAttend.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-sm leading-relaxed text-slate-700"
            >
              <span aria-hidden="true" className="mt-0.5 text-[#8F6B22]">
                ◆
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  if (earlyBirdEnds || normalEnds) {
    sections.push({
      id: "important-dates",
      title: "Important Dates",
      content: (
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
          <dl className="divide-y divide-[#E5E7EB] text-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0">
              <dt className="font-medium text-slate-600">Event Date</dt>
              <dd className="font-semibold text-[#071B33]">{dateRange}</dd>
            </div>
            {earlyBirdEnds && (
              <div className="flex flex-wrap items-center justify-between gap-4 py-3">
                <dt className="font-medium text-slate-600">
                  Submit by (Early Bird consideration)
                </dt>
                <dd className="font-semibold text-[#071B33]">
                  {formatDate(earlyBirdEnds)}
                </dd>
              </div>
            )}
            {normalEnds && (
              <div className="flex flex-wrap items-center justify-between gap-4 py-3 last:pb-0">
                <dt className="font-medium text-slate-600">
                  Final submission &amp; camera-ready deadline
                </dt>
                <dd className="font-semibold text-[#071B33]">
                  {formatDate(normalEnds)}
                </dd>
              </div>
            )}
          </dl>
        </div>
      ),
    });
  }

  const hasCfpContent =
    event.category === "Research Conferences" ||
    Boolean(event.callForPapers?.intro) ||
    Boolean(event.callForPapers?.formats?.length);

  if (hasCfpContent) {
    const cfpIntro =
      event.callForPapers?.intro ||
      `${event.acronym} welcomes original, previously unpublished research across the themes listed in Themes & Tracks. All submissions are assessed by our international research review committee before a decision is issued.`;
    const cfpFormats =
      event.callForPapers?.formats && event.callForPapers.formats.length > 0
        ? event.callForPapers.formats
        : [
            "Full research paper — 4,000–8,000 words, for oral presentation and publication consideration.",
            "Short paper / work-in-progress — up to 3,000 words, for oral presentation.",
            "Extended abstract / poster — 250–300 words, for the poster exhibition.",
          ];

    sections.push({
      id: "call-for-papers",
      title: "Call for Papers",
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <p>{cfpIntro}</p>
          <ul className="space-y-2.5">
            {cfpFormats.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-0.5 text-[#8F6B22]">
                  ◆
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }

  const hasSubmissionContent =
    event.category === "Research Conferences" ||
    Boolean(event.submissionGuidelines?.reviewProcess) ||
    Boolean(event.submissionGuidelines?.howToSubmit);

  if (hasSubmissionContent) {
    const reviewProcess =
      event.submissionGuidelines?.reviewProcess ||
      "Submit in the standard GIRSD conference template (request the template from the address below). Submissions are double-blind peer reviewed; accepted full papers are recommended to our partner journals, subject to the journal's own editorial process. Selected papers are eligible for the Best Paper Award at the conference.";
    const howToSubmit =
      event.submissionGuidelines?.howToSubmit ||
      "Email your manuscript or abstract (PDF or Word), a short author bio and your preferred presentation format with the subject line referencing your paper title.";
    const submissionEmail =
      event.submissionGuidelines?.submissionEmail || "research@globalrsd.co.uk";

    sections.push({
      id: "submission-guidelines",
      title: "Submission Guidelines",
      content: (
        <div className="space-y-5 text-sm leading-relaxed text-slate-700">
          <div>
            <h3 className="font-display text-base font-bold text-[#071B33]">
              Format &amp; peer review
            </h3>
            <p className="mt-2">{reviewProcess}</p>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#071B33]">
              How to submit
            </h3>
            <p className="mt-2">
              {howToSubmit}{" "}
              <a
                href={`mailto:${submissionEmail}`}
                className="font-semibold text-[#071B33] underline"
              >
                {submissionEmail}
              </a>
            </p>
          </div>
        </div>
      ),
    });
  }

  if (event.publicationInfo) {
    sections.push({
      id: "publication",
      title: "Publication Information",
      content: (
        <p className="text-sm leading-relaxed text-slate-700">
          {event.publicationInfo}
        </p>
      ),
    });
  }

  if (event.speakers && event.speakers.length > 0) {
    sections.push({
      id: "speakers",
      title: "Speakers & Committee",
      content: (
        <div className="grid gap-5 md:grid-cols-2">
          {event.speakers.map((s) => (
            <div
              key={s.name}
              className="flex gap-4 rounded-xl border border-[#E5E7EB] bg-white p-5"
            >
              <div
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#071B33] font-display text-lg font-bold text-[#D4AF57]"
              >
                {s.name.split(" ").slice(-1)[0][0]}
                {s.name.split(" ")[0][0]}
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#071B33]">
                  {s.name}
                </h3>
                <p className="text-xs font-semibold text-[#8F6B22]">
                  {s.title}, {s.affiliation}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {s.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      ),
    });
  }

  if (event.venue || event.city || event.travelInfo) {
    sections.push({
      id: "venue-travel",
      title: "Venue & Travel Information",
      content: (
        <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6">
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Location
              </dt>
              <dd className="mt-1 font-semibold text-[#071B33]">
                {getEventLocationLabel(event.city)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Venue
              </dt>
              <dd className="mt-1 font-semibold text-[#071B33]">
                {event.venue}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Attendance Format
              </dt>
              <dd className="mt-1 font-semibold text-[#071B33]">
                {getEventAttendanceFormat(event)}
              </dd>
            </div>
          </dl>
          {event.travelInfo && (
            <p className="border-t border-[#E5E7EB] pt-4 text-sm leading-relaxed text-slate-700">
              {event.travelInfo}
            </p>
          )}
        </div>
      ),
    });
  }

  if (event.faqs && event.faqs.length > 0) {
    sections.push({
      id: "faqs",
      title: "Frequently Asked Questions",
      content: (
        <dl className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {event.faqs.map((faq) => (
            <div key={faq.question} className="p-5">
              <dt className="font-display text-base font-bold text-[#071B33]">
                {faq.question}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>
      ),
    });
  }

  const completed = isEventCompleted(event);
  sections.push({
    id: "tickets",
    title: "Registration & Pricing",
    content: (
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-slate-600">
          Select your attendance category below. Eligible GIRSD members receive an automatic 10% reduction at secure checkout.
        </p>
        {completed ? (
          <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-8 text-center">
            <p className="font-display text-xl font-bold text-[#071B33]">
              Event Completed
            </p>
            <p className="mt-2 text-sm text-slate-600">
              This event has concluded and delegate registration is closed.
            </p>
          </div>
        ) : (
          <TicketSelector event={event} tiers={event.tickets ?? []} />
        )}
      </div>
    ),
  });

  return (
    <>
      <EventHero event={event} dateRange={dateRange} />

      <section
        id="event-details"
        className="scroll-mt-24 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        aria-label="Conference information"
      >
        <div id="tickets" className="scroll-mt-28 mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8F6B22]">
            Programme Information
          </p>
          <h2 className="flourish mt-2 font-display text-3xl font-bold text-[#071B33]">
            {event.acronym} Overview &amp; Guidelines
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            Select a section below to read the full details and registration options.
          </p>
        </div>
        <EventContentAccordion sections={sections} />
      </section>
    </>
  );
}
