"use client";

import { useState } from "react";
import Link from "next/link";

interface MapConference {
  id: string;
  city: string;
  country: string;
  date: string;
  title: string;
  format: string;
  status: string;
  href: string;
  x: number;
  y: number;
}

const CONFERENCES_2027: MapConference[] = [
  {
    id: "oxford",
    city: "Oxford — United Kingdom",
    country: "United Kingdom",
    date: "24 July 2027",
    title: "OICRIGS 2027 — Oxford International Conference & Global Awards Gala",
    format: "In-person & Virtual",
    status: "Upcoming",
    href: "/events/oxford-2027",
    x: 496,
    y: 102,
  },
  {
    id: "tbilisi",
    city: "Tbilisi — Georgia",
    country: "Georgia",
    date: "16 October 2027",
    title: "ICGIETSD 2027 — Global Innovation & Sustainable Development",
    format: "In-person & Virtual",
    status: "Upcoming",
    href: "/events/icgietsd-2027",
    x: 624,
    y: 128,
  },
  {
    id: "bangkok",
    city: "Bangkok — Thailand",
    country: "Thailand",
    date: "22 May 2027",
    title: "ICMRISD 2027 — Multidisciplinary Research & Skills Development",
    format: "In-person & Virtual",
    status: "Registration Open",
    href: "/events/icmrisd-2027",
    x: 779,
    y: 204,
  },
];

export default function ConferenceMap() {
  const [selectedId, setSelectedId] = useState<string>("bangkok");
  const active = CONFERENCES_2027.find((c) => c.id === selectedId) ?? CONFERENCES_2027[0];

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-center">
      <div className="overflow-hidden rounded-xl border border-line bg-navy p-4 text-white shadow-card">
        <svg viewBox="0 0 1000 460" role="img" aria-label="Interactive world map of GIRSD 2027 conference locations" className="h-auto w-full">
          <g stroke="rgba(255,255,255,0.07)" strokeWidth="1">
            <line x1="0" y1="115" x2="1000" y2="115" />
            <line x1="0" y1="230" x2="1000" y2="230" />
            <line x1="0" y1="345" x2="1000" y2="345" />
            <line x1="250" y1="0" x2="250" y2="460" />
            <line x1="500" y1="0" x2="500" y2="460" />
            <line x1="750" y1="0" x2="750" y2="460" />
          </g>
          {/* Natural-Earth-style continent silhouettes (equirectangular 1000x460) */}
          <g fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8">
            {/* North America */}
            <path d="M90,70 L165,55 L265,58 L310,88 L280,122 L292,152 L252,175 L235,205 L205,212 L175,180 L132,148 L95,112 Z" />
            {/* Greenland */}
            <path d="M335,28 L395,25 L418,55 L378,78 L345,62 Z" />
            {/* South America */}
            <path d="M242,226 L295,225 L345,260 L358,305 L322,368 L288,412 L262,398 L255,335 L235,275 Z" />
            {/* Europe */}
            <path d="M465,128 L478,96 L502,82 L528,74 L568,78 L585,108 L560,132 L525,136 L490,138 Z" />
            {/* UK & Ireland */}
            <path d="M484,96 L496,90 L500,108 L486,112 Z" />
            {/* Africa */}
            <path d="M462,155 L528,150 L578,168 L602,218 L582,272 L552,338 L518,348 L496,292 L465,245 L448,195 Z" />
            {/* Asia */}
            <path d="M582,76 L690,62 L815,66 L892,98 L875,148 L835,172 L812,215 L765,232 L722,208 L688,224 L652,186 L608,165 L584,132 Z" />
            {/* Southeast Asia & Indonesia */}
            <path d="M770,235 L805,238 L825,252 L780,256 Z" />
            {/* Australia */}
            <path d="M785,292 L855,286 L892,318 L882,365 L832,374 L782,348 Z" />
          </g>
          {/* Research connection arc: Oxford -> Tbilisi -> Bangkok */}
          <path
            d="M 496 102 Q 560 95 624 128 T 779 204"
            fill="none"
            stroke="#D2A64A"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          {/* Interactive city markers */}
          {CONFERENCES_2027.map((c) => {
            const isSelected = c.id === active.id;
            return (
              <g key={c.id} className="cursor-pointer" onClick={() => setSelectedId(c.id)}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isSelected ? 16 : 11}
                  fill={isSelected ? "rgba(210,166,74,0.28)" : "rgba(210,166,74,0.14)"}
                />
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={6}
                  fill={isSelected ? "#E8C980" : "#C49A43"}
                  stroke="#071B33"
                  strokeWidth="2"
                />
                <text
                  x={c.x + 12}
                  y={c.y + 4}
                  fill="#FFFFFF"
                  fontSize="13"
                  fontWeight={isSelected ? "700" : "500"}
                >
                  {c.city.split(",")[0]}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="mt-3 flex flex-wrap gap-2">
          {CONFERENCES_2027.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                c.id === active.id
                  ? "bg-gold text-navy"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {c.city.split(",")[0]} · {c.date}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">{active.status}</p>
        <h3 className="mt-2 font-display text-xl font-bold text-navy">{active.title}</h3>
        <dl className="mt-4 space-y-2 text-sm text-slate-600">
          <div>
            <dt className="inline font-semibold text-navy">Location: </dt>
            <dd className="inline">{active.city}</dd>
          </div>
          <div>
            <dt className="inline font-semibold text-navy">Date: </dt>
            <dd className="inline">{active.date}</dd>
          </div>
          <div>
            <dt className="inline font-semibold text-navy">Format: </dt>
            <dd className="inline">{active.format}</dd>
          </div>
        </dl>
        <Link href={active.href} className="btn-navy mt-6 inline-flex min-h-[44px] items-center">
          View conference details →
        </Link>
      </div>
    </div>
  );
}
