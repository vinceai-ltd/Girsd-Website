export interface ProposedAwardCategory {
  id: string;
  name: string;
}

export const AWARDS_2027_CONFIG = {
  year: 2027,
  title: "GIRSD Global Awards 2027",
  nominationFeeGbp: 0,
  evaluationFeeGbp: 0,
  digitalCertificateFeeGbp: 0,
  optionalExtrasNote:
    "You can submit a nomination, receive recognition and obtain a digital winner's certificate free of charge. Winners can choose whether to order a trophy or attend the gala. We'll show any optional costs before you order.",
} as const;

/** Proposed 12-category 2027 structure (kept in local preview until CEO approval). */
export const AWARDS_2027_CATEGORIES: ProposedAwardCategory[] = [
  { id: "global-research-excellence", name: "Global Research Excellence" },
  { id: "outstanding-educator", name: "Outstanding Educator" },
  { id: "young-researcher", name: "Young Researcher" },
  { id: "women-in-research-and-leadership", name: "Women in Research and Leadership" },
  { id: "innovation-and-technology-excellence", name: "Innovation and Technology Excellence" },
  { id: "academic-leadership-excellence", name: "Academic Leadership Excellence" },
  { id: "distinguished-professor", name: "Distinguished Professor" },
  { id: "outstanding-research-scholar", name: "Outstanding Research Scholar" },
  { id: "sustainable-development-impact", name: "Sustainable Development Impact" },
  { id: "industry-and-entrepreneurship-excellence", name: "Industry and Entrepreneurship Excellence" },
  { id: "institutional-excellence", name: "Institutional Excellence" },
  { id: "lifetime-achievement", name: "Lifetime Achievement" },
];
