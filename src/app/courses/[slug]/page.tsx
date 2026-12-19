import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import EnrolPanel from "@/components/EnrolPanel";
import { courses } from "@/lib/data/courses";
import { getSiteContent } from "@/lib/server/site-content";
import type { Course } from "@/lib/data/courses";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await getSiteContent("courses");
  const currentCourses = Array.isArray(content) ? content as Course[] : courses;
  const course =
    currentCourses.find((item) => item.slug === slug) ??
    courses.find((item) => item.slug === slug);
  if (!course) return {};
  return {
    title: `${course.title} | GlobalRSD Executive Education`,
    description: course.summary,
    alternates: { canonical: `/courses/${course.slug}` },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getSiteContent("courses");
  const currentCourses = Array.isArray(content) ? content as Course[] : courses;
  const course =
    currentCourses.find((item) => item.slug === slug) ??
    courses.find((item) => item.slug === slug);
  if (!course) notFound();

  const advisorSubject = encodeURIComponent(`Advisory Enquiry: ${course.title}`);

  return (
    <>
      {/* SECTION 1: COURSERA-INSPIRED HERO & METADATA BAR */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#04101F] via-[#071B33] to-[#102E50] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(#D4AF57_1px,transparent_1px)] [background-size:20px_20px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Link href="/courses" className="font-medium text-[#E8C980] hover:underline">
              Courses
            </Link>
            <span aria-hidden="true">/</span>
            <span>{course.category}</span>
            {course.code && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-white">{course.code}</span>
              </>
            )}
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-[1fr_380px]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-gold shadow-sm backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-gold" />
                GIRSD Executive Academy · Provider #788000
              </div>

              {/* Course Code & Level */}
              <div className="mt-4 flex items-center gap-3">
                <span className="rounded bg-navy-light border border-gold/30 px-3 py-1 font-mono text-xs font-extrabold uppercase text-[#E8C980]">
                  {course.code || "EXECUTIVE"}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  {course.level} Level · {course.duration}
                </span>
              </div>

              {/* Course Title & Subtitle */}
              <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-white">
                {course.title}
              </h1>
              <p className="mt-3 max-w-2xl font-serif text-lg font-medium text-gold-light/90 sm:text-xl">
                {course.subtitle}
              </p>

              {/* Summary Description */}
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {course.summary}
              </p>

              {/* Format & Duration Meta */}
              <div className="mt-6 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-300 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-gold font-bold">⏱</span>
                  <span><strong>Duration:</strong> {course.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gold font-bold">📚</span>
                  <span><strong>Format:</strong> {course.format || "100% Online · Self-Paced & Masterclasses"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gold font-bold">🎯</span>
                  <span><strong>Pace:</strong> {course.effort}</span>
                </div>
              </div>

              {/* Dual Hero CTAs */}
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href={`/checkout?type=course&course=${course.slug}`}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#D4AF57] px-8 py-3.5 text-sm font-semibold text-[#071B33] shadow-lg transition-all duration-200 hover:bg-[#E8C980] hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
                >
                  Enrol Now
                </Link>
                <Link
                  href={`/contact?subject=${advisorSubject}&enquiry=advisor&programme=${encodeURIComponent(course.title)}`}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border-[1.5px] border-white bg-transparent px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
                >
                  Speak to a Programme Advisor
                </Link>
              </div>
            </div>

            {/* Hero Right: Course Card Highlight */}
            <div className="hidden lg:block">
              <div className="rounded-2xl border border-gold/30 bg-white/5 p-6 backdrop-blur-md shadow-2xl">
                <div className="overflow-hidden rounded-xl border border-white/10">
                  <Image
                    src={course.image || "/co-generic.png"}
                    alt={course.title}
                    width={600}
                    height={340}
                    unoptimized={Boolean(course.image?.startsWith("http"))}
                    className="w-full h-48 object-cover"
                  />
                </div>
                <div className="mt-5 space-y-2.5 text-xs text-slate-300">
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-slate-400">Issuing Body</span>
                    <span className="font-semibold text-white">GIRSD (Provider #788000)</span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-slate-400">Duration</span>
                    <span className="font-semibold text-gold">{course.duration}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-slate-400">Assessment</span>
                    <span className="font-semibold text-white">70% Pass (MCQ + Capstone)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Credential</span>
                    <span className="font-semibold text-white">Verifiable Digital Certificate</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coursera-style 4-column Key Facts Strip */}
          <dl className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-md sm:grid-cols-4">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-[#E8C980]">
                Level
              </dt>
              <dd className="mt-1 font-display text-base font-bold text-white">
                {course.level}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-[#E8C980]">
                Duration &amp; Pace
              </dt>
              <dd className="mt-1 font-display text-base font-bold text-white">
                {course.duration}
              </dd>
              <dd className="text-xs text-slate-300">{course.effort}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-[#E8C980]">
                Delivery Method
              </dt>
              <dd className="mt-1 font-display text-base font-bold text-white">
                {course.format || "100% Online · Self-Paced"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-[#E8C980]">
                Assessment
              </dt>
              <dd className="mt-1 font-display text-base font-bold text-white">
                70% Combined Pass
              </dd>
              <dd className="text-xs text-slate-300">30% MCQ · 70% Capstone</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Coursera-style Sticky Section Sub-Navigation */}
      <nav
        aria-label="Course sections"
        className="sticky top-[104px] z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md lg:top-[124px]"
      >
        <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 py-3 text-xs font-semibold text-slate-600 sm:px-6 lg:px-8">
          <a href="#outcomes" className="shrink-0 hover:text-[#071B33]">
            What you&apos;ll learn
          </a>
          {(course.skills?.length ?? 0) > 0 && (
            <a href="#skills" className="shrink-0 hover:text-[#071B33]">
              Skills
            </a>
          )}
          <a href="#curriculum" className="shrink-0 hover:text-[#071B33]">
            Modules ({course.syllabus.length})
          </a>
          <a href="#certification" className="shrink-0 hover:text-[#071B33]">
            Assessment
          </a>
          {(course.faqs?.length ?? 0) > 0 && (
            <a href="#faqs" className="shrink-0 hover:text-[#071B33]">
              FAQs
            </a>
          )}
        </div>
      </nav>

      {/* MAIN TWO-COLUMN BODY (Content + Sticky EnrolPanel) */}
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 lg:grid-cols-[1fr_360px]">
        <div className="space-y-16">
          
          {/* SECTION 2: THE BUSINESS CASE */}
          <section id="business-case" className="scroll-mt-28">
            <Reveal>
              <div className="border-l-4 border-gold pl-4">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Market Imperative
                </span>
                <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                  The Business Case: Why This Skill Is Urgent in 2027
                </h2>
              </div>

              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {course.businessCaseIntro ||
                  "In 2027, enterprise transformation demands rigorous analytical acumen, robust governance, and verifiable executive leadership."}
              </p>

              {course.businessCase && course.businessCase.length > 0 && (
                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  {course.businessCase.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-sm hover:border-gold/50 transition"
                    >
                      <p className="font-display text-3xl font-extrabold text-navy">
                        {item.stat}
                      </p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gold-dark">
                        {item.label}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Reveal>
          </section>

          {/* SECTION 3: WHO THIS PROGRAMME IS FOR */}
          <section id="target-audience" className="scroll-mt-28">
            <Reveal>
              <div className="border-l-4 border-gold pl-4">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Target Candidate Profile
                </span>
                <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                  Who This Programme Is For
                </h2>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                This executive certificate is curated specifically for professionals with existing industry experience seeking to certify specialised strategic competence:
              </p>

              <div className="mt-6 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
                <ul className="grid gap-3 sm:grid-cols-1">
                  {(course.whoIsThisFor || []).map((role, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-dark font-bold text-xs mt-0.5">
                        ✓
                      </span>
                      <span className="font-medium">{role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </section>

          {/* SECTION 4: KEY TAKEAWAYS */}
          <section id="key-takeaways" className="scroll-mt-28">
            <Reveal>
              <div className="border-l-4 border-gold pl-4">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Executive Competencies
                </span>
                <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                  Key Takeaways &amp; Strategic Capabilities
                </h2>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {(course.keyTakeaways || []).map((outcome, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy text-gold font-bold text-xs">
                      0{idx + 1}
                    </span>
                    <p className="text-sm font-medium leading-relaxed text-slate-800">
                      {outcome}
                    </p>
                  </div>
                ))}
              </div>
              {(course.skills?.length ?? 0) > 0 && (
                <div className="mt-6 space-y-4">
                  <div id="skills" className="scroll-mt-36 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card">
                    <h3 className="font-display text-lg font-bold text-[#071B33]">
                      Skills you&apos;ll gain
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(course.skills ?? []).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-[#D4AF57]/50 bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-[#071B33]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Reveal>
          </section>

          {/* SECTION 5: CURRICULUM SNAPSHOT */}
          <section id="curriculum" className="scroll-mt-36">
            <Reveal>
              <div className="border-l-4 border-gold pl-4">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Academic Structure
                </span>
                <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                  Curriculum Snapshot ({course.syllabus.length} Modules)
                </h2>
              </div>

              <p className="mt-3 text-sm text-slate-600">
                Structured across {course.duration} of focused instruction, interactive case studies, and applied deliverables:
              </p>

              <div className="mt-6 space-y-4">
                {course.syllabus.map((m, idx) => (
                  <details
                    key={idx}
                    open={idx === 0 || idx === 4}
                    className="group rounded-xl border border-slate-200 bg-white shadow-sm transition overflow-hidden"
                  >
                    <summary className="flex cursor-pointer items-center justify-between p-5 font-display text-base font-bold text-navy group-open:bg-slate-50/80 transition">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 text-gold-dark text-xs font-bold">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-base text-navy">{m.module}</p>
                          {m.subtitle && (
                            <p className="text-xs font-normal text-slate-500">{m.subtitle}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-gold-dark transition-transform group-open:rotate-180">
                        ▼
                      </span>
                    </summary>

                    <div className="border-t border-slate-100 px-6 py-5 bg-white">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                        Module Coverage &amp; Case Study Focus:
                      </p>
                      <ul className="space-y-2 text-sm text-slate-600">
                        {m.topics.map((t, tIdx) => (
                          <li key={tIdx} className="flex items-start gap-2.5">
                            <span className="text-gold font-bold">◆</span>
                            <span className="leading-relaxed">{t}</span>
                          </li>
                        ))}
                      </ul>

                      {m.caseStudy && (
                        <div className="mt-4 rounded-lg bg-navy/5 border border-navy/10 p-3 text-xs text-navy font-semibold flex items-center gap-2">
                          <span className="text-gold-dark">★</span>
                          <span><strong>Anchor Case:</strong> {m.caseStudy}</span>
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </Reveal>
          </section>

          {/* SECTION 6: THE GLOBALRSD LEARNING EXPERIENCE */}
          <section id="experience" className="scroll-mt-28">
            <Reveal>
              <div className="border-l-4 border-gold pl-4">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Pedagogical Methodology
                </span>
                <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                  The GlobalRSD Learning Experience
                </h2>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-3">
                <div className="card p-6 border border-slate-200 bg-white shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold mb-4 font-bold">
                    🏛
                  </div>
                  <h3 className="font-display text-base font-bold text-navy">
                    Harvard Case-Method
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {course.learningExperience?.harvardCaseMethod ||
                      "Analyze actual corporate turnarounds, compliance enforcement cases, and boardroom dilemmas."}
                  </p>
                </div>

                <div className="card p-6 border border-slate-200 bg-white shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold mb-4 font-bold">
                    🔬
                  </div>
                  <h3 className="font-display text-base font-bold text-navy">
                    Hands-On AI &amp; Tech Labs
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {course.learningExperience?.handsOnLabs ||
                      "Practical simulations, calculation toolkits, and digital architecture sandboxes."}
                  </p>
                </div>

                <div className="card p-6 border border-slate-200 bg-white shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold mb-4 font-bold">
                    👤
                  </div>
                  <h3 className="font-display text-base font-bold text-navy">
                    1-on-1 Tutor Guidance
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {course.learningExperience?.tutorSupport ||
                      "Direct evaluation and assessment feedback from senior academic faculty and industry leaders."}
                  </p>
                </div>
              </div>
            </Reveal>
          </section>

          {/* SECTION 7: CPD CERTIFICATION & ASSESSMENT */}
          <section id="certification" className="scroll-mt-28">
            <Reveal>
              <div className="rounded-2xl border-2 border-gold/40 bg-gradient-to-br from-navy to-[#0F2847] p-8 text-white shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-gold">
                      Academic Rigour &amp; Standards
                    </span>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                      Certification &amp; Assessment Architecture
                    </h2>
                  </div>
                  <div className="rounded-lg bg-gold/20 border border-gold/40 px-3.5 py-1 text-xs font-bold text-gold">
                    Registered Provider #788000
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  {course.assessmentBreakdown?.description ||
                    "To ensure our executive certificates maintain the highest international recognition, candidates must achieve a minimum 70% overall pass mark."}
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-white/5 border border-white/10 p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl font-extrabold text-gold">30%</span>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                        Theoretical Evaluation
                      </span>
                    </div>
                    <p className="mt-2 font-display text-sm font-bold text-white">
                      Online Theory MCQ Examination
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Rigorous timed examination testing regulatory frameworks, compliance requirements, and fundamental mechanics.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/5 border border-white/10 p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl font-extrabold text-gold">70%</span>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                        Applied Capstone
                      </span>
                    </div>
                    <p className="mt-2 font-display text-sm font-bold text-white">
                      Practical Capstone Deliverable Pack
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Boardroom-ready strategic deliverable constructed for your actual enterprise, reviewed personally by faculty.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="text-gold font-bold">✓</span>
                    <span>Verifiable on <strong>globalrsd.co.uk/verify</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gold font-bold">✓</span>
                    <span>{course.duration} · Organisation registered under Provider #788000 (individual course accreditation not claimed unless approved)</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>

          {/* SECTION 8: FREQUENTLY ASKED QUESTIONS (FAQs) */}
          <section id="faqs" className="scroll-mt-28">
            <Reveal>
              <div className="border-l-4 border-gold pl-4">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Executive Inquiries
                </span>
                <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="mt-6 space-y-4">
                {(course.faqs || []).map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <h3 className="font-display text-base font-bold text-navy">
                      {faq.question}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </section>

          {/* BOTTOM CONVERSION CTA BANNER */}
          <section className="rounded-2xl bg-gradient-to-r from-navy via-navy to-[#0F2847] p-8 text-white shadow-xl border border-gold/30">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold">
                  Enrollment Open
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                  Advance Your Career with {course.code}
                </h3>
                <p className="mt-1 text-xs text-slate-300 max-w-lg">
                  {course.duration} · 70% Rigour Pass Mark · 1-on-1 Faculty Mentorship. Enrol today or consult with our advisory team.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href={`/checkout?type=course&course=${course.slug}`}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#D4AF57] px-6 py-3 text-xs font-semibold text-[#071B33] shadow-md transition-all duration-200 hover:bg-[#E8C980] hover:text-[#071B33]"
                >
                  Enrol Now
                </Link>
                <Link
                  href={`/contact?subject=${advisorSubject}&enquiry=advisor&programme=${encodeURIComponent(course.title)}`}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-lg border-[1.5px] border-white bg-transparent px-5 py-3 text-xs font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#071B33]"
                >
                  Speak to a Programme Advisor
                </Link>
              </div>
            </div>
          </section>

        </div>

        {/* SIDEBAR ASIDE: STICKY ENROL PANEL */}
        <aside aria-label="Executive Enrolment" className="lg:block">
          <EnrolPanel
            courseSlug={course.slug}
            price={course.price}
            courseTitle={course.title}
          />
        </aside>
      </div>

      {/* PROMINENT COURSE PAGE FOOTER TRUST SIGNAL */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-bold uppercase tracking-widest text-navy">
            Executive Education | Provider No. 788000
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Official certification delivered by Global Institute of Research &amp; Skills Development in accordance with UK Continuing Professional Development standards.
          </p>
        </div>
      </footer>
    </>
  );
}
