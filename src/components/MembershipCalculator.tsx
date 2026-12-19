"use client";

import { useState } from "react";
import { ACTIVE_ENTITLEMENTS, type MembershipTierId } from "@/lib/entitlements";

const TIER_LABELS: Record<MembershipTierId, string> = {
  "member-student": "Student (£29/yr)",
  "member-academic": "Academic Member (£69/yr)",
  "member-industry": "Industry Fellow (£99/yr)",
};

export default function MembershipCalculator() {
  const [tierId, setTierId] = useState<MembershipTierId>("member-academic");
  const [conferencesPerYear, setConferencesPerYear] = useState(1);
  const [coursesPerYear, setCoursesPerYear] = useState(1);

  const ent = ACTIVE_ENTITLEMENTS[tierId];
  const avgConferenceFee = 245;
  const avgCourseFee = 299;

  const conferenceSavings = Math.round(conferencesPerYear * avgConferenceFee * ent.conferenceDiscountRate);
  const courseSavings = Math.round(coursesPerYear * avgCourseFee * ent.courseDiscountRate);
  const totalSavings = conferenceSavings + courseSavings;
  const netBenefit = totalSavings - ent.annualFeeGbp;

  return (
    <div className="card mt-12 p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-2xl font-bold text-navy">Membership Savings Calculator</h3>
        <span className="text-xs font-medium text-slate-600">Based on current active entitlements</span>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div>
          <label htmlFor="calc-tier" className="label">Membership tier</label>
          <select
            id="calc-tier"
            value={tierId}
            onChange={(e) => setTierId(e.target.value as MembershipTierId)}
            className="input mt-1"
          >
            {(Object.keys(TIER_LABELS) as MembershipTierId[]).map((id) => (
              <option key={id} value={id}>{TIER_LABELS[id]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="calc-conf" className="label">Conferences / year ({conferencesPerYear})</label>
          <input
            id="calc-conf"
            type="range"
            min={0}
            max={4}
            value={conferencesPerYear}
            onChange={(e) => setConferencesPerYear(Number(e.target.value))}
            className="mt-3 w-full accent-navy"
          />
        </div>
        <div>
          <label htmlFor="calc-course" className="label">Executive courses / year ({coursesPerYear})</label>
          <input
            id="calc-course"
            type="range"
            min={0}
            max={4}
            value={coursesPerYear}
            onChange={(e) => setCoursesPerYear(Number(e.target.value))}
            className="mt-3 w-full accent-navy"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-xl bg-cream p-5 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Estimated Annual Savings</p>
          <p className="mt-1 font-display text-2xl font-bold text-navy">£{totalSavings}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Annual Membership Fee</p>
          <p className="mt-1 font-display text-2xl font-bold text-navy">£{ent.annualFeeGbp}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Net Value vs. Fee</p>
          <p className={`mt-1 font-display text-2xl font-bold ${netBenefit >= 0 ? "text-emerald-700" : "text-navy"}`}>
            {netBenefit >= 0 ? `+£${netBenefit}` : `-£${Math.abs(netBenefit)}`}
          </p>
        </div>
      </div>
    </div>
  );
}
