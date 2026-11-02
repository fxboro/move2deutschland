/**
 * Single source of truth for facts that change over time or that the business
 * must be able to defend (financial thresholds, statistics, contact channels).
 *
 * RULES
 *  - Never hard-code these values in components. Import from here.
 *  - `verification` states how far the value has been checked:
 *      "official"          - confirmed on the authority page in `source.url`
 *      "secondary"         - matches reputable secondary sources only; the owner
 *                            must confirm on the official page before launch
 *      "owner-unconfirmed" - supplied by the business, no evidence on file
 *  - Anything not "official" is shown to visitors with a qualifier and is listed
 *    in docs/CONTENT_REVIEW.md for owner approval.
 */

export type Verification = "official" | "secondary" | "owner-unconfirmed";

export interface FinancialFact {
  id: string;
  route: "study" | "opportunity-card" | "general";
  label: string;
  amount: number;
  currency: "EUR";
  unit: "per month" | "per year" | "per semester";
  source: { label: string; url: string };
  lastReviewed: string; // ISO date
  verification: Verification;
  note?: string;
}

const REVIEW_DATE = "2026-11-02";

export const FINANCIAL_FACTS = {
  studyBlockedAccountMonthly: {
    id: "study-blocked-account-monthly",
    route: "study",
    label: "Student proof of funds (blocked account), monthly withdrawal",
    amount: 992,
    currency: "EUR",
    unit: "per month",
    source: {
      label: "German Federal Foreign Office - visa service",
      url: "https://www.auswaertiges-amt.de/en/visa-service",
    },
    lastReviewed: REVIEW_DATE,
    verification: "secondary",
    note: "Tied to the national student-support rate; the older figure of EUR 934/month (EUR 11,208/year) used on the Programs page is superseded.",
  },
  studyBlockedAccountYearly: {
    id: "study-blocked-account-yearly",
    route: "study",
    label: "Student proof of funds (blocked account), 12 months",
    amount: 11904,
    currency: "EUR",
    unit: "per year",
    source: {
      label: "German Federal Foreign Office - visa service",
      url: "https://www.auswaertiges-amt.de/en/visa-service",
    },
    lastReviewed: REVIEW_DATE,
    verification: "secondary",
  },
  opportunityCardMonthly: {
    id: "opportunity-card-funds-monthly",
    route: "opportunity-card",
    label: "Opportunity Card proof of funds, monthly",
    amount: 1091,
    currency: "EUR",
    unit: "per month",
    source: {
      label: "Make it in Germany - Opportunity Card",
      url: "https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card",
    },
    lastReviewed: REVIEW_DATE,
    verification: "secondary",
    note: "Replaces the EUR 1,027/month figure previously shown in Opportunity Card text. Alternatives to a blocked account (e.g. a formal declaration of commitment or qualifying income) may apply.",
  },
  opportunityCardYearly: {
    id: "opportunity-card-funds-yearly",
    route: "opportunity-card",
    label: "Opportunity Card proof of funds, 12 months",
    amount: 13092,
    currency: "EUR",
    unit: "per year",
    source: {
      label: "Make it in Germany - Opportunity Card",
      url: "https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card",
    },
    lastReviewed: REVIEW_DATE,
    verification: "secondary",
    note: "The Opportunity Card guidance describes a monthly amount; the 12-month figure is a multiple (12 x monthly) and must be confirmed with the chosen blocked-account provider.",
  },
  semesterContribution: {
    id: "semester-contribution",
    route: "study",
    label: "Semester contribution (typical range, lower bound)",
    amount: 150,
    currency: "EUR",
    unit: "per semester",
    source: {
      label: "DAAD - Study in Germany",
      url: "https://www.study-in-germany.de/en/",
    },
    lastReviewed: REVIEW_DATE,
    verification: "owner-unconfirmed",
    note: "Upper bound EUR 300 as previously written on the FAQ. Varies by university.",
  },
} as const satisfies Record<string, FinancialFact>;

export const SEMESTER_CONTRIBUTION_RANGE = "about EUR 150-300 per semester";

/** Format a fact for display, e.g. "EUR 992 per month". */
export function formatFact(fact: FinancialFact): string {
  const amount = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: fact.currency,
    maximumFractionDigits: 0,
  }).format(fact.amount);
  return `${amount} ${fact.unit}`;
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Short qualifier shown beside any amount that is not officially confirmed. */
export function reviewNote(fact: FinancialFact): string {
  const d = new Date(fact.lastReviewed).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return fact.verification === "official"
    ? `Last reviewed ${d}.`
    : `Last reviewed ${d}. Amounts change - confirm on the official source before you pay anything.`;
}

/* ------------------------------------------------------------------ */
/* Marketing statistics. Shown only when verification === "official"    */
/* or the owner has supplied evidence. None are currently approved.     */
/* ------------------------------------------------------------------ */

export interface EvidenceStat {
  id: string;
  label: string;
  value: string;
  evidence: string | null; // description/link of the supporting record
  approved: boolean;
}

export const EVIDENCE_STATS: EvidenceStat[] = [
  { id: "placed", label: "Students placed", value: "500+", evidence: null, approved: false },
  { id: "universities", label: "German universities", value: "40+", evidence: null, approved: false },
  { id: "visa-rate", label: "Visa success rate", value: "98%", evidence: null, approved: false },
  { id: "rating", label: "Candidate rating", value: "4.9", evidence: null, approved: false },
];

export const APPROVED_STATS = EVIDENCE_STATS.filter((s) => s.approved);

/** Institutions with a confirmed partnership. Empty until the owner supplies evidence. */
export const APPROVED_PARTNERS: string[] = [];

/* ------------------------------------------------------------------ */
/* Contact channels                                                    */
/* ------------------------------------------------------------------ */

export const CONTACT = {
  email: "info@move2deutschland.com",
  whatsapp: {
    // NOTE: sequential digits look like a placeholder. Owner must confirm.
    number: "2348123456789",
    display: "+234 812 345 6789",
    verified: false,
    message:
      "Hello Move2Deutschland, I am interested in relocating to Germany. Can you help me?",
  },
  // Response times are deliberately null until the business confirms them.
  responseTime: null as string | null,
  // Real social profiles are not on file. Empty = no icons rendered.
  social: [] as { label: "Facebook" | "Twitter" | "LinkedIn" | "Instagram"; url: string }[],
  office: {
    summary: "Lagos, Nigeria (consultations) - Germany (operations)",
    hasApprovedAddress: false,
  },
};

export function whatsappLink(message: string = CONTACT.whatsapp.message): string {
  return `https://wa.me/${CONTACT.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

/* ------------------------------------------------------------------ */
/* Grading scales used by the assessment                               */
/* ------------------------------------------------------------------ */

export interface GradingScale {
  id: string;
  label: string;
  min: number;
  max: number;
  /** Fraction of the scale a "strong" result would typically reach. */
  strongThreshold: number;
}

export const GRADING_SCALES: GradingScale[] = [
  { id: "5.0", label: "5.0 scale (common in Nigerian universities)", min: 0, max: 5, strongThreshold: 0.7 },
  { id: "4.0", label: "4.0 scale", min: 0, max: 4, strongThreshold: 0.7 },
  { id: "percent", label: "Percentage (0-100)", min: 0, max: 100, strongThreshold: 0.7 },
];

export const getScale = (id: string) => GRADING_SCALES.find((s) => s.id === id);
