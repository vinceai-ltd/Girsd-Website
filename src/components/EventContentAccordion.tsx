"use client";

import { useEffect, useState, type ReactNode } from "react";

export interface AccordionSectionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export default function EventContentAccordion({
  sections,
}: {
  sections: AccordionSectionItem[];
}) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && sections.some((s) => s.id === hash)) {
        setActiveId(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [sections]);

  if (sections.length === 0) return null;

  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId)
  );
  const activeSection = sections[activeIndex] ?? sections[0];
  const activeNumber = String(activeIndex + 1).padStart(2, "0");

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
      {/* Left column: all section items lined up */}
      <div
        role="tablist"
        aria-label="Conference information sections"
        aria-orientation="vertical"
        className="divide-y divide-[#E5E7EB] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-card"
      >
        {sections.map((section, idx) => {
          const isSelected = section.id === activeSection.id;
          const numberLabel = String(idx + 1).padStart(2, "0");
          const tabId = `conference-tab-${section.id}`;
          const panelId = `conference-panel-${section.id}`;

          return (
            <button
              key={section.id}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              onClick={() => setActiveId(section.id)}
              className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#071B33] ${
                isSelected
                  ? "bg-[#071B33] text-white"
                  : "bg-white text-[#071B33] hover:bg-[#FAF9F6]"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3.5">
                <span
                  className={`inline-flex min-w-[2.1rem] shrink-0 items-center justify-center rounded-md px-2 py-1 font-display text-xs font-bold tracking-wider ${
                    isSelected
                      ? "bg-[#D4AF57] text-[#071B33]"
                      : "bg-[#071B33] text-[#D4AF57]"
                  }`}
                >
                  {numberLabel}
                </span>
                <span
                  className={`font-display text-base font-bold leading-snug ${
                    isSelected ? "text-white" : "text-[#071B33]"
                  }`}
                >
                  {section.title}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`shrink-0 text-sm font-bold transition-transform ${
                  isSelected ? "translate-x-0.5 text-[#D4AF57]" : "text-slate-400"
                }`}
              >
                →
              </span>
            </button>
          );
        })}
      </div>

      {/* Right column: full selected section content */}
      <div
        id={`conference-panel-${activeSection.id}`}
        role="tabpanel"
        aria-labelledby={`conference-tab-${activeSection.id}`}
        className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-card sm:p-8"
      >
        <div className="flex items-center gap-3 border-b border-[#E5E7EB] pb-4">
          <span className="inline-flex min-w-[2.25rem] items-center justify-center rounded-md bg-[#071B33] px-2.5 py-1 font-display text-xs font-bold tracking-wider text-[#D4AF57]">
            {activeNumber}
          </span>
          <h3 className="font-display text-2xl font-bold text-[#071B33]">
            {activeSection.title}
          </h3>
        </div>
        <div className="mt-6 text-slate-700">{activeSection.content}</div>
      </div>
    </div>
  );
}
