import { FINANCIAL_FACTS, formatFact } from "../content/facts";

/**
 * Official Germany Opportunity Card (Chancenkarte) eligibility & points logic
 * aligned with Make it in Germany / §§ 20a & 20b AufenthG.
 *
 * Rules reference:
 * https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card
 */

export const OPPORTUNITY_CARD_STORAGE_KEY = "move2deutschland_chancenkarte_form";
export const OPPORTUNITY_CARD_MIN_POINTS = 6;
export const OPPORTUNITY_CARD_RULE_VERSION = "aufenthg-20a-20b-2026";
export const MAKE_IT_IN_GERMANY_URL =
  "https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card";

export type QualificationType =
  | "german_or_fully_recognized"
  | "foreign_recognized_home"
  | "none"
  | "";

export type GermanLevel = "none" | "A1" | "A2" | "B1" | "B2_plus";
export type EnglishLevel = "none" | "B2" | "C1_plus";
export type WorkExperience = "under2" | "2to4_in_5" | "5plus_in_7";
export type AgeBracket = "35_or_under" | "36_to_40" | "over_40" | "";
export type YesNo = "yes" | "no" | "";

export interface OpportunityCardAnswers {
  qualificationType: QualificationType;
  germanLevel: GermanLevel;
  englishLevel: EnglishLevel;
  financialReadiness: YesNo;
  partialRecognition: YesNo;
  experience: WorkExperience;
  age: AgeBracket;
  shortageOccupation: YesNo;
  germanyStay: YesNo;
  spouseApplying: YesNo;
}

export const INITIAL_OPPORTUNITY_CARD_ANSWERS: OpportunityCardAnswers = {
  qualificationType: "",
  germanLevel: "none",
  englishLevel: "none",
  financialReadiness: "",
  partialRecognition: "",
  experience: "under2",
  age: "",
  shortageOccupation: "",
  germanyStay: "",
  spouseApplying: "",
};

export type OpportunityCardPathway =
  | "direct_skilled_worker"
  | "points_system"
  | "ineligible";

export type OpportunityCardReason =
  | "direct_skilled_worker"
  | "points_met"
  | "points_insufficient"
  | "prerequisites_not_met"
  | "financial_not_met";

export interface OpportunityCardResult {
  pathway: OpportunityCardPathway;
  eligible: boolean;
  reason: OpportunityCardReason;
  score: number;
  requiredPoints: number;
  meetsBasicQualification: boolean;
  meetsBasicLanguage: boolean;
  meetsFinancial: boolean;
  meetsPoints: boolean;
  breakdown: string[];
  missingRequirements: string[];
  summary: string;
}

export interface OpportunityCardRecord {
  score: number;
  eligible: boolean;
  pathway: OpportunityCardPathway;
  reason: OpportunityCardReason | string;
  breakdown: string[];
  missingRequirements: string[];
  summary: string;
  answers: OpportunityCardAnswers;
  calculatedAt: string;
  ruleVersion: string;
}

function financialProofLabel(): string {
  return `${formatFact(FINANCIAL_FACTS.opportunityCardMonthly)} (${formatFact(FINANCIAL_FACTS.opportunityCardYearly)} for a 12-month card)`;
}

/**
 * Evaluates Opportunity Card eligibility and points under §§ 20a & 20b AufenthG.
 *
 * - Pathway A (Direct Skilled Worker): German degree/vocational training OR
 *   fully recognized foreign qualification. No points or A1/B2 language gateway
 *   are required under § 20a(3) sentence 1, though financial proof is still mandatory.
 * - Pathway B (Points System): State-recognized foreign university degree or
 *   2+ year vocational training in the home country, plus German >= A1 OR English >= B2,
 *   financial proof, and >= 6 points under § 20b.
 */
export function calculateOpportunityCard(
  answers: OpportunityCardAnswers,
): OpportunityCardResult {
  const meetsFinancial = answers.financialReadiness === "yes";
  const financialMissingText = `Proof of funds to cover living expenses: currently about ${financialProofLabel()} (via a blocked account / Sperrkonto, formal sponsor declaration of commitment, or qualifying part-time job contract). Confirm the latest figure on Make it in Germany.`;

  // Pathway A: Direct Skilled Worker (full recognition)
  if (answers.qualificationType === "german_or_fully_recognized") {
    const breakdown = [
      "German degree / vocational qualification or fully recognized foreign qualification (Direct Skilled Worker route — no points required under § 20a AufenthG).",
    ];
    if (meetsFinancial) {
      return {
        pathway: "direct_skilled_worker",
        eligible: true,
        reason: "direct_skilled_worker",
        score: 0,
        requiredPoints: 0,
        meetsBasicQualification: true,
        meetsBasicLanguage: true,
        meetsFinancial: true,
        meetsPoints: true,
        breakdown,
        missingRequirements: [],
        summary:
          "Based on your answers, you appear to qualify directly as a skilled worker without needing the 6-point system. The German embassy or consulate makes the final visa decision.",
      };
    }

    return {
      pathway: "direct_skilled_worker",
      eligible: false,
      reason: "financial_not_met",
      score: 0,
      requiredPoints: 0,
      meetsBasicQualification: true,
      meetsBasicLanguage: true,
      meetsFinancial: false,
      meetsPoints: true,
      breakdown,
      missingRequirements: [financialMissingText],
      summary:
        "Your full qualification bypasses the 6-point system, but you still need proof of financial resources before applying for the Opportunity Card.",
    };
  }

  // Missing mandatory formal qualification
  if (answers.qualificationType !== "foreign_recognized_home") {
    const missingRequirements = [
      "A university degree or a state-recognized vocational training qualification (at least 2 years) from your home country or Germany.",
    ];
    if (!meetsFinancial) {
      missingRequirements.push(financialMissingText);
    }
    return {
      pathway: "ineligible",
      eligible: false,
      reason: "prerequisites_not_met",
      score: 0,
      requiredPoints: OPPORTUNITY_CARD_MIN_POINTS,
      meetsBasicQualification: false,
      meetsBasicLanguage: false,
      meetsFinancial,
      meetsPoints: false,
      breakdown: [],
      missingRequirements,
      summary:
        "Under German law, the Opportunity Card requires at least a state-recognized university degree or a 2-year vocational qualification. Consider exploring a German university or vocational training (Ausbildung) route instead.",
    };
  }

  // Pathway B: Points-based route (§ 20b AufenthG)
  const meetsBasicLanguage =
    answers.germanLevel !== "none" || answers.englishLevel !== "none";

  let score = 0;
  const breakdown: string[] = [];

  // Partial recognition / regulated profession permission (+4)
  if (answers.partialRecognition === "yes") {
    score += 4;
    breakdown.push(
      "Partial recognition notice (Defizitbescheid) or regulated profession permission (+4 pts)",
    );
  }

  // German language — highest single level only (A1 = 0 extra pts)
  if (answers.germanLevel === "B2_plus") {
    score += 3;
    breakdown.push("German language: B2 or higher (+3 pts)");
  } else if (answers.germanLevel === "B1") {
    score += 2;
    breakdown.push("German language: B1 (+2 pts)");
  } else if (answers.germanLevel === "A2") {
    score += 1;
    breakdown.push("German language: A2 (+1 pt)");
  }

  // English language — stackable with German (B2 = 0 extra pts)
  if (answers.englishLevel === "C1_plus") {
    score += 1;
    breakdown.push("English language: C1 or higher (+1 pt)");
  }

  // Post-qualification professional experience — highest bracket only
  if (answers.experience === "5plus_in_7") {
    score += 3;
    breakdown.push(
      "Post-qualification experience: 5+ years within the last 7 years (+3 pts)",
    );
  } else if (answers.experience === "2to4_in_5") {
    score += 2;
    breakdown.push(
      "Post-qualification experience: 2+ years within the last 5 years (+2 pts)",
    );
  }

  // Age (at time of application)
  if (answers.age === "35_or_under") {
    score += 2;
    breakdown.push("Age: 35 or younger (+2 pts)");
  } else if (answers.age === "36_to_40") {
    score += 1;
    breakdown.push("Age: 36 to 40 (+1 pt)");
  }

  // Shortage occupation (Engpassberuf)
  if (answers.shortageOccupation === "yes") {
    score += 1;
    breakdown.push("Shortage occupation (Engpassberuf) in Germany (+1 pt)");
  }

  // Previous lawful stay in Germany (6+ consecutive months in last 5 years, non-tourist)
  if (answers.germanyStay === "yes") {
    score += 1;
    breakdown.push(
      "Previous lawful stay in Germany (6+ consecutive months in the last 5 years) (+1 pt)",
    );
  }

  // Joint application with eligible spouse / registered partner
  if (answers.spouseApplying === "yes") {
    score += 1;
    breakdown.push(
      "Joint application with a spouse or registered partner who also meets basic requirements (+1 pt)",
    );
  }

  const meetsPoints = score >= OPPORTUNITY_CARD_MIN_POINTS;
  const missingRequirements: string[] = [];

  if (!meetsBasicLanguage) {
    missingRequirements.push(
      "Certified basic language skills: at least German A1 OR English B2 (CEFR).",
    );
  }
  if (!meetsPoints) {
    const gap = OPPORTUNITY_CARD_MIN_POINTS - score;
    missingRequirements.push(
      `At least ${gap} more point${gap === 1 ? "" : "s"} to reach the minimum 6-point threshold (for example, improving German proficiency, gaining post-qualification experience, or obtaining a partial recognition notice).`,
    );
  }
  if (!meetsFinancial) {
    missingRequirements.push(financialMissingText);
  }

  if (!meetsBasicLanguage) {
    return {
      pathway: "points_system",
      eligible: false,
      reason: "prerequisites_not_met",
      score,
      requiredPoints: OPPORTUNITY_CARD_MIN_POINTS,
      meetsBasicQualification: true,
      meetsBasicLanguage: false,
      meetsFinancial,
      meetsPoints,
      breakdown,
      missingRequirements,
      summary:
        "The points-based Opportunity Card requires certified German A1 or English B2 as a baseline prerequisite. Your preliminary points tally is shown below for planning.",
    };
  }

  if (!meetsPoints) {
    return {
      pathway: "points_system",
      eligible: false,
      reason: "points_insufficient",
      score,
      requiredPoints: OPPORTUNITY_CARD_MIN_POINTS,
      meetsBasicQualification: true,
      meetsBasicLanguage: true,
      meetsFinancial,
      meetsPoints: false,
      breakdown,
      missingRequirements,
      summary: `Based on your answers, you currently score ${score} of the 6 points required for the points-based Opportunity Card.`,
    };
  }

  if (!meetsFinancial) {
    return {
      pathway: "points_system",
      eligible: false,
      reason: "financial_not_met",
      score,
      requiredPoints: OPPORTUNITY_CARD_MIN_POINTS,
      meetsBasicQualification: true,
      meetsBasicLanguage: true,
      meetsFinancial: false,
      meetsPoints: true,
      breakdown,
      missingRequirements,
      summary: `You reached ${score} points (meeting the 6-point minimum), but you still need proof of financial resources to apply for the Opportunity Card.`,
    };
  }

  return {
    pathway: "points_system",
    eligible: true,
    reason: "points_met",
    score,
    requiredPoints: OPPORTUNITY_CARD_MIN_POINTS,
    meetsBasicQualification: true,
    meetsBasicLanguage: true,
    meetsFinancial: true,
    meetsPoints: true,
    breakdown,
    missingRequirements: [],
    summary: `Based on your answers, you score ${score} points and appear to meet the basic criteria for the Germany Opportunity Card (minimum 6 points). Final approval rests with the German embassy or consulate.`,
  };
}

export function buildOpportunityCardRecord(
  answers: OpportunityCardAnswers,
  result: OpportunityCardResult,
): OpportunityCardRecord {
  return {
    score: result.score,
    eligible: result.eligible,
    pathway: result.pathway,
    reason: result.reason,
    breakdown: result.breakdown,
    missingRequirements: result.missingRequirements,
    summary: result.summary,
    answers,
    calculatedAt: new Date().toISOString(),
    ruleVersion: OPPORTUNITY_CARD_RULE_VERSION,
  };
}

export interface OpportunityCardBadge {
  label: string;
  shortLabel: string;
  scoreLabel: string;
  pathwayLabel: string;
  tone: "emerald" | "amber" | "red" | "slate";
}

/**
 * Formats an Opportunity Card record (new or legacy) consistently across
 * Candidate Dashboard, Admin Table, Admin Detail Drawer, and CSV export.
 */
export function formatOpportunityCardBadge(
  record: Partial<OpportunityCardRecord> | null | undefined,
): OpportunityCardBadge {
  if (!record) {
    return {
      label: "Not taken",
      shortLabel: "Not taken",
      scoreLabel: "—",
      pathwayLabel: "Not assessed",
      tone: "slate",
    };
  }

  const isDirect =
    record.pathway === "direct_skilled_worker" ||
    record.reason === "direct_skilled_worker" ||
    record.reason === "fully_recognized";
  const score = typeof record.score === "number" ? record.score : 0;

  if (isDirect) {
    if (record.reason === "financial_not_met" || record.eligible === false) {
      return {
        label: "Funds Proof Needed",
        shortLabel: "Direct · Funds Needed",
        scoreLabel: "Direct",
        pathwayLabel: "Direct Skilled Worker (Full Recognition)",
        tone: "amber",
      };
    }
    return {
      label: "Eligible (Direct Route)",
      shortLabel: "Direct Route",
      scoreLabel: "Direct",
      pathwayLabel: "Direct Skilled Worker (Full Recognition)",
      tone: "emerald",
    };
  }

  if (record.reason === "financial_not_met") {
    return {
      label: "Funds Proof Needed",
      shortLabel: `Funds Needed (${score} pts)`,
      scoreLabel: `${score} / 6+`,
      pathwayLabel: "Points System (§ 20b AufenthG)",
      tone: "amber",
    };
  }

  if (record.eligible) {
    return {
      label: "Eligible",
      shortLabel: `Eligible (${score} pts)`,
      scoreLabel: `${score} / 6+`,
      pathwayLabel: "Points System (§ 20b AufenthG)",
      tone: "emerald",
    };
  }

  if (record.reason === "prerequisites_not_met") {
    return {
      label: "Prerequisites Not Met",
      shortLabel:
        record.pathway === "points_system"
          ? `Prereqs Missing (${score} pts)`
          : "Prereqs Missing",
      scoreLabel: record.pathway === "points_system" ? `${score} / 6` : "N/A",
      pathwayLabel:
        record.pathway === "points_system"
          ? "Points System (§ 20b AufenthG)"
          : "Not eligible yet",
      tone: "red",
    };
  }

  return {
    label: "Below 6 Points",
    shortLabel: `Ineligible (${score} pts)`,
    scoreLabel: `${score} / 6`,
    pathwayLabel: "Points System (§ 20b AufenthG)",
    tone: "red",
  };
}
