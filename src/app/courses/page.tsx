import type { Metadata } from "next";
import Link from "next/link";
import CourseCatalogueClient from "@/components/CourseCatalogueClient";
import { courses } from "@/lib/data/courses";
import { SITE } from "@/lib/site";
import { getSiteContent } from "@/lib/server/site-content";
import type { Course } from "@/lib/data/courses";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Executive Certificates & Professional Programmes",
  description:
    "Executive certificates in Strategic Business Analysis (CIBA), AI Governance (CAIG), Cybersecurity Risk (CCRM), Strategic Leadership (CSL), and ESG Sustainability (CESG).",
  alternates: { canonical: "https://academy.globalrsd.co.uk/" },
  openGraph: { url: "https://academy.globalrsd.co.uk/" },
};

export default async function CoursesPage() {
  const content = await getSiteContent("courses");
  const currentCourses = Array.isArray(content) ? (content as Course[]) : courses;
  const discountPercent = Math.round(SITE.courseMemberDiscount * 100);

  return (
    <>
      {/* Executive Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#04101F] via-[#071B33] to-[#102E50] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(#D4AF57_1px,transparent_1px)] [background-size:26px_26px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#D4AF57]/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF57]/50 bg-[#D4AF57]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#E8C980] shadow-sm backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#D4AF57]" />
              GIRSD Executive Academy · Registered Provider #788000
            </div>

            <h1 className="mt-6 max-w-4xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Executive Certificates for{" "}
              <span className="text-[#E8C980]">Senior Leaders</span> &amp; Specialists
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Applied executive programmes designed for strategists, corporate directors, and senior practitioners. Build practical capability through case-method instruction, hands-on labs, and 1-on-1 faculty feedback.
            </p>

            {/* Trust Metrics Bar */}
            <div className="mt-10 grid w-full max-w-5xl grid-cols-2 gap-4 rounded-2xl border border-[#D4AF57]/25 bg-white/[0.04] p-5 text-center backdrop-blur-md sm:grid-cols-4">
              <div>
                <p className="font-display text-xl font-bold text-[#E8C980] sm:text-2xl">
                  Flexible Study
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-slate-300">
                  Live, Recorded &amp; Self-Paced
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-white sm:text-2xl">
                  70% Pass
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-slate-300">
                  MCQ &amp; Capstone Rigour
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-[#E8C980] sm:text-2xl">
                  1-on-1 Review
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-slate-300">
                  Senior Faculty Feedback
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-white sm:text-2xl">
                  QR Verified
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-slate-300">
                  Digital GIRSD Certificate
                </p>
              </div>
            </div>

            {/* Hero CTAs */}
            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="#portfolio"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#D4AF57] px-8 py-3.5 text-sm font-semibold text-[#071B33] shadow-lg transition-all duration-200 hover:bg-[#E8C980] hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C980] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
              >
                Explore Executive Portfolio
              </a>
              <Link
                href={`/contact?subject=${encodeURIComponent("Executive Education Advisory Enquiry")}&enquiry=advisor`}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border-[1.5px] border-white bg-transparent px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#071B33] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071B33] sm:w-auto"
              >
                Speak to a Programme Advisor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Portfolio Grid */}
      <section id="portfolio" className="bg-[#FAF9F6] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-8 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8F6B22]">
                Executive Education Portfolio
              </span>
              <h2 className="flourish mt-2 font-display text-3xl font-extrabold text-[#071B33] sm:text-4xl">
                Applied Programmes &amp; Certificates
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
                Compare programme durations, syllabi, and fees below. Assessment requires achieving 70% across a 30% Theory MCQ exam and a 70% practical capstone deliverable.
              </p>
            </div>
            <div className="rounded-xl border border-[#D4AF57]/40 bg-white px-5 py-3 text-xs text-slate-700 shadow-sm">
              Academic Members &amp; Industry Fellows receive{" "}
              <strong className="text-[#071B33]">{discountPercent}% fee reduction</strong>{" "}
              at checkout.
            </div>
          </div>

          <CourseCatalogueClient
            courses={currentCourses}
            memberDiscount={SITE.courseMemberDiscount}
          />
        </div>
      </section>

      {/* The GlobalRSD Learning Experience Section */}
      <section className="border-y border-[#E5E7EB] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8F6B22]">
              Pedagogical Architecture
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#071B33] sm:text-4xl">
              The GlobalRSD Executive Learning Experience
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Our programmes combine academic rigour with hands-on enterprise application to build verifiable professional capabilities.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-8 shadow-card transition hover:border-[#D4AF57]/60">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#071B33] text-[#D4AF57]">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="font-display text-lg font-bold text-[#071B33]">
                1. Applied Case-Method Study
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Analyse complex, multi-stakeholder organisational challenges, governance decisions, and real-world operational turnarounds.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-8 shadow-card transition hover:border-[#D4AF57]/60">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#071B33] text-[#D4AF57]">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="font-display text-lg font-bold text-[#071B33]">
                2. Practical Technical Frameworks
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Work through structured templates, risk quantification models, BPMN process mapping, and governance audit checklists.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-8 shadow-card transition hover:border-[#D4AF57]/60">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#071B33] text-[#D4AF57]">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
              </div>
              <h3 className="font-display text-lg font-bold text-[#071B33]">
                3. 1-on-1 Faculty Feedback
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Receive direct review on your Capstone deliverables from experienced academics and senior industry practitioners.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Assessment & Corporate Cohorts Section */}
      <section className="bg-[#FAF9F6] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#D4AF57]/35 bg-gradient-to-br from-[#04101F] via-[#071B33] to-[#102E50] p-8 text-white shadow-2xl sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-2">
              <div>
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF57]/40 bg-[#D4AF57]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#E8C980]">
                  Assessment Standards
                </span>
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
                  Rigorous Assessment &amp; Verification
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  Every GlobalRSD Executive Certificate enforces a <strong>70% combined pass mark</strong> so employers and institutions can trust the credential.
                </p>

                <div className="mt-6 space-y-3 text-xs sm:text-sm">
                  <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <span className="rounded bg-[#D4AF57]/20 px-2 py-1 font-mono text-xs font-bold text-[#E8C980]">
                      30%
                    </span>
                    <div>
                      <strong className="text-white">Theoretical MCQ Examination</strong>
                      <p className="mt-0.5 text-xs text-slate-300">
                        Timed online evaluation testing regulatory frameworks, governance standards, and methodology mechanics.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <span className="rounded bg-[#D4AF57]/20 px-2 py-1 font-mono text-xs font-bold text-[#E8C980]">
                      70%
                    </span>
                    <div>
                      <strong className="text-white">Applied Practical Capstone Dossier</strong>
                      <p className="mt-0.5 text-xs text-slate-300">
                        Boardroom-ready deliverable pack formulated for your target organisation and graded by faculty.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md">
                <h3 className="font-display text-lg font-bold text-[#E8C980]">
                  Corporate Cohorts &amp; Enterprise Training
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-200">
                  Equip your risk committees, digital transformation units, and management teams with structured executive training.
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-200">
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[#D4AF57]">✓</span> Corporate group pricing for cohorts of 3+
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[#D4AF57]">✓</span> Tailored enterprise case studies and capstone reviews
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[#D4AF57]">✓</span> Consolidated invoice billing and dedicated advisor
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[#D4AF57]">✓</span> Progress tracking for L&amp;D directors
                  </li>
                </ul>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <Link
                    href={`/contact?subject=${encodeURIComponent("Corporate Cohort Consultation")}&enquiry=corporate`}
                    className="btn-gold block w-full py-3 text-center text-xs font-bold"
                  >
                    Speak to a Programme Advisor
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Provider Registration Notice */}
      <section className="border-t border-[#E5E7EB] bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Organisation Registration &amp; Verification
          </p>
          <p className="mt-1 font-display text-lg font-bold text-[#071B33]">
            Registered CPD Approved Provider — Provider No. 788000
          </p>
          <p className="mx-auto mt-2 max-w-3xl text-xs leading-relaxed text-slate-600">
            Global Innovation for Research and Skills Development (GIRSD) is a trading name of Q Tech Private Ltd (Company No. 15754767), registered as a CPD Approved Provider (#788000). Individual course accreditation applications are assessed separately and not all courses are CPD-approved. Issued GIRSD certificates are verifiable via{" "}
            <Link href="/verify" className="font-semibold text-[#071B33] underline">
              globalrsd.co.uk/verify
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
