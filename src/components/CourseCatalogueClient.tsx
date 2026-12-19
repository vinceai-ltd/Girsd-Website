"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import type { Course } from "@/lib/data/courses";

export default function CourseCatalogueClient({
  courses,
  memberDiscount,
}: {
  courses: Course[];
  memberDiscount: number;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean)))],
    [courses]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = courses.filter((c) => {
      const matchesCat = category === "All" || c.category === category;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.subtitle ?? "").toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        (c.code ?? "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [courses, query, category, sortBy]);

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 rounded-xl border border-line bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <label htmlFor="course-search" className="sr-only">Search courses</label>
          <input
            id="course-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, code (e.g. CAIG, CIBA) or topic..."
            className="input"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="course-category" className="sr-only">Filter by subject</label>
          <select
            id="course-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input w-auto"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <label htmlFor="course-sort" className="sr-only">Sort courses</label>
          <select
            id="course-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")}
            className="input w-auto"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Fee: Low to High</option>
            <option value="price-desc">Fee: High to Low</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="font-display text-lg font-bold text-navy">No matching courses found</p>
          <p className="mt-2 text-sm text-slate-600">Try clearing your search or selecting All subjects.</p>
          <button
            type="button"
            onClick={() => { setQuery(""); setCategory("All"); }}
            className="btn-outline mt-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c, i) => {
            const memberPrice = Math.round(c.price * (1 - memberDiscount));
            return (
              <Reveal key={c.slug} delay={(i % 3) * 90}>
                <div className="card card-lift group flex h-full flex-col overflow-hidden border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-gold/60 hover:shadow-xl">
                  <div className="relative h-48 w-full overflow-hidden bg-navy">
                    <Image
                      src={c.image || "/co-generic.png"}
                      alt={c.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
                    <div className="absolute left-3 top-3 flex items-center gap-2">
                      <span className="rounded bg-gold px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-navy shadow-sm">
                        {c.code || "EXEC"}
                      </span>
                      <span className="rounded border border-white/20 bg-navy/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        {c.duration}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
                      <span className="font-semibold text-gold-light">CPD Provider #788000</span>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] backdrop-blur-sm">
                        70% Pass Standard
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-navy transition-colors group-hover:text-gold-dark">
                      {c.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold italic text-slate-600">{c.subtitle}</p>
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{c.summary}</p>
                    <dl className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-600">Learning Hours</dt>
                        <dd className="font-semibold text-navy">20 Learning Hours</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-600">Methodology</dt>
                        <dd className="font-semibold text-navy">Case Method &amp; Labs</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-600">Executive Fee</dt>
                        <dd className="text-right font-display text-lg font-bold text-navy">
                          £{c.price}{" "}
                          <span className="block text-[11px] font-normal text-slate-600">
                            Academic Members and Industry Fellows pay £{memberPrice}
                          </span>
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-6 grid grid-cols-2 gap-2 pt-2">
                      <Link
                        href={`/courses/${c.slug}`}
                        className="btn-outline px-3 py-2.5 text-center text-xs font-semibold transition group-hover:border-navy group-hover:bg-navy group-hover:text-white"
                      >
                        Explore Programme
                      </Link>
                      <Link
                        href={`/checkout?type=course&course=${c.slug}`}
                        className="btn-gold px-3 py-2.5 text-center text-xs font-bold shadow-sm"
                      >
                        Enrol Now
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      )}
    </>
  );
}
