/**
 * Pure logic for the general eligibility assessment: branching, validation,
 * persistence rules and result evaluation. Kept free of React so it can be
 * unit-tested directly.
 */
import { FINANCIAL_FACTS, formatEuro, getScale } from "../content/facts";

export type Goal = "study" | "work" | "unsure";
export type Route = "study" | "work";

export interface SubjectGrade {
  name: string;
  grade: string;
}

export interface Answers {
  goal: Goal | "";
  /** Only asked when goal === "unsure" */
  background: "school" | "degree-further" | "degree-work" | "";
  academicStatus: "High School" | "Bachelor's" | "Master's" | "";
  highSchoolExam: "WAEC" | "NECO" | "";
  subjects: SubjectGrade[];
  gradingScale: "5.0" | "4.0" | "percent" | "";
  cgpa: string;
  programName: string;
  fieldOfInterest: string;
  workQualification: "degree" | "vocational" | "none" | "";
  qualificationRecognition: "recognised" | "in-progress" | "not-started" | "unsure" | "";
  experience: "lt2" | "2to5" | "5plus" | "";
  germanLevel: "none" | "a1a2" | "b1plus" | "";
  financialReadiness: "ready" | "sponsor" | "saving" | "loan" | "scholarship" | "unsure" | "";
}

export type StepId =
  | "goal"
  | "background"
  | "academic"
  | "field"
  | "qualification"
  | "experience"
  | "funds";

export const EMPTY_ANSWERS: Answers = {
  goal: "",
  background: "",
  academicStatus: "",
  highSchoolExam: "",
  subjects: [],
  gradingScale: "",
  cgpa: "",
  programName: "",
  fieldOfInterest: "",
  workQualification: "",
  qualificationRecognition: "",
  experience: "",
  germanLevel: "",
  financialReadiness: "",
};

export const DEFAULT_SUBJECTS: SubjectGrade[] = [
  { name: "Mathematics", grade: "" },
  { name: "English Language", grade: "" },
  { name: "", grade: "" },
  { name: "", grade: "" },
  { name: "", grade: "" },
];

/* ------------------------------ branching ------------------------------ */

/** The route implied by the answers so far (null until known). */
export function effectiveRoute(a: Answers): Route | null {
  if (a.goal === "study") return "study";
  if (a.goal === "work") return "work";
  if (a.goal === "unsure") {
    if (a.background === "school" || a.background === "degree-further") return "study";
    if (a.background === "degree-work") return "work";
  }
  return null;
}

/** Ordered steps for the current answers. Changes as the user branches. */
export function getSteps(a: Answers): StepId[] {
  if (!a.goal) return ["goal"];
  if (a.goal === "unsure" && !a.background) return ["goal", "background"];
  const route = effectiveRoute(a);
  const head: StepId[] = a.goal === "unsure" ? ["goal", "background"] : ["goal"];
  if (route === "study") return [...head, "academic", "field", "funds"];
  return [...head, "qualification", "experience", "funds"];
}

/* ------------------------------ validation ----------------------------- */

export type Errors = Record<string, string>;

/** Validate a CGPA against its selected grading scale. */
export function validateGrade(value: string, scaleId: string): string | null {
  const scale = getScale(scaleId);
  if (!scale) return "Choose the grading scale your university uses.";
  if (value.trim() === "") return "Enter your CGPA or average.";
  const n = Number(value);
  if (!Number.isFinite(n)) return "Enter a number, for example 3.8.";
  if (n < scale.min || n > scale.max) {
    return `Enter a value between ${scale.min} and ${scale.max} for the ${
      scale.id === "percent" ? "percentage" : scale.id
    } scale.`;
  }
  return null;
}

export function validateStep(step: StepId, a: Answers): Errors {
  const e: Errors = {};
  switch (step) {
    case "goal":
      if (!a.goal) e.goal = "Choose what you would like to do in Germany.";
      break;
    case "background":
      if (!a.background) e.background = "Choose the option that fits you best.";
      break;
    case "academic": {
      if (!a.academicStatus) {
        e.academicStatus = "Select your current academic status.";
        break;
      }
      if (a.academicStatus === "High School") {
        if (!a.highSchoolExam) e.highSchoolExam = "Select your examination type.";
        const filled = a.subjects.filter((s) => s.name.trim() && s.grade);
        if (filled.length < 5) e.subjects = "Enter at least 5 subjects, each with a grade.";
      } else {
        if (!a.gradingScale) e.gradingScale = "Choose the grading scale your university uses.";
        const g = validateGrade(a.cgpa, a.gradingScale);
        if (a.gradingScale && g) e.cgpa = g;
        if (!a.programName.trim()) e.programName = "Enter your programme or course name.";
      }
      break;
    }
    case "field":
      if (!a.fieldOfInterest) e.fieldOfInterest = "Select a field of interest.";
      break;
    case "qualification":
      if (!a.workQualification) e.workQualification = "Select your highest qualification.";
      if (!a.qualificationRecognition)
        e.qualificationRecognition = "Select the status of your qualification recognition.";
      break;
    case "experience":
      if (!a.experience) e.experience = "Select your years of relevant work experience.";
      if (!a.germanLevel) e.germanLevel = "Select your German language level.";
      break;
    case "funds":
      if (!a.financialReadiness) e.financialReadiness = "Select the option that fits your situation.";
      break;
  }
  return e;
}

/* ------------------------ persistence & resume ------------------------- */

export const STORAGE_KEY = "move2deutschland_lead_form";
export const STORAGE_VERSION = 2;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export interface SavedProgress {
  v: number;
  stepId: StepId;
  answers: Answers;
  updatedAt: string;
}

/** Number of distinct questions the user has actually answered. */
export function countAnswered(a: Answers): number {
  let n = 0;
  if (a.goal) n++;
  if (a.background) n++;
  if (a.academicStatus) n++;
  if (a.highSchoolExam) n++;
  if (a.subjects.some((s) => s.grade)) n++;
  if (a.gradingScale) n++;
  if (a.cgpa.trim()) n++;
  if (a.programName.trim()) n++;
  if (a.fieldOfInterest) n++;
  if (a.workQualification) n++;
  if (a.qualificationRecognition) n++;
  if (a.experience) n++;
  if (a.germanLevel) n++;
  if (a.financialReadiness) n++;
  return n;
}

/** Progress is "meaningful" once a goal is chosen and a follow-up answered. */
export function isMeaningfulProgress(a: Answers): boolean {
  return !!a.goal && countAnswered(a) >= 2;
}

export function parseSaved(raw: string | null, now = Date.now()): SavedProgress | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    // Legacy v1 drafts stored an email address and no version: discard.
    if (!p || p.v !== STORAGE_VERSION || !p.answers) return null;
    const answers: Answers = { ...EMPTY_ANSWERS, ...p.answers };
    if (now - new Date(p.updatedAt).getTime() > MAX_AGE_MS) return null;
    if (!isMeaningfulProgress(answers)) return null;
    return { v: p.v, stepId: p.stepId, answers, updatedAt: p.updatedAt };
  } catch {
    return null;
  }
}

/** Used by the landing page to decide whether to show the resume banner. */
export function hasResumableProgress(storage: Pick<Storage, "getItem" | "removeItem"> = localStorage): boolean {
  const raw = storage.getItem(STORAGE_KEY);
  const parsed = parseSaved(raw);
  if (!parsed && raw) storage.removeItem(STORAGE_KEY); // clear legacy/expired data
  return !!parsed;
}

export function clearProgress(storage: Pick<Storage, "removeItem"> = localStorage) {
  storage.removeItem(STORAGE_KEY);
}

/* ------------------------------- results ------------------------------- */

export interface AssessmentResult {
  route: Route;
  headline: string;
  summary: string;
  strengths: string[];
  missing: string[];
  nextSteps: string[];
}

const NO_PROMISE =
  "This is an indicative self-check, not a decision. Universities and German authorities decide on admission and visas.";

export const RESULT_DISCLAIMER = NO_PROMISE;

export function evaluate(a: Answers): AssessmentResult | null {
  const route = effectiveRoute(a);
  if (!route) return null;
  return route === "study" ? evaluateStudy(a) : evaluateWork(a);
}

function fundsBullets(a: Answers, route: Route, strengths: string[], missing: string[]) {
  const target =
    route === "study"
      ? FINANCIAL_FACTS.studyBlockedAccountYearly.amount
      : FINANCIAL_FACTS.opportunityCardYearly.amount;
  const unit = route === "study" ? "student blocked account" : "Opportunity Card proof of funds";
  switch (a.financialReadiness) {
    case "ready":
      strengths.push(`You say you can show proof of funds (about ${formatEuro(target)} for the ${unit}; confirm the current amount).`);
      break;
    case "sponsor":
      strengths.push("You have a possible sponsor. A formal declaration of commitment has specific legal requirements, so check it is accepted for your route.");
      break;
    case "saving":
    case "loan":
      missing.push(`Proof of funds: about ${formatEuro(target)} for the ${unit}. Confirm the current amount and how you will reach it.`);
      break;
    case "scholarship":
      missing.push("Funding: scholarships are competitive and not guaranteed, so plan an alternative way to show proof of funds.");
      break;
    default:
      missing.push("Proof of funds: find out which amount applies to your route and how it can be shown.");
  }
}

function evaluateStudy(a: Answers): AssessmentResult {
  const strengths: string[] = [];
  const missing: string[] = [];
  const nextSteps = [
    "Shortlist programmes and check each university's own entry requirements and deadlines.",
    "Prepare certified transcripts and check how your qualification is assessed (for example on the anabin database or via uni-assist).",
    "Plan language evidence (English or German) required by your chosen programme.",
  ];

  if (a.academicStatus === "High School") {
    const strong = a.subjects.filter((s) => ["A1", "B2", "B3"].includes(s.grade)).length;
    if (strong >= 5) strengths.push(`${strong} subjects at A1-B3, which is a solid base.`);
    else missing.push("Stronger WAEC/NECO results (at least 5 subjects at A1-B3) would help.");
    missing.push(
      "Secondary-school results alone do not usually give direct entry to German degree programmes. A foundation route (such as Studienkolleg) or prior university study is commonly required. Confirm for your target programme.",
    );
  } else {
    const scale = getScale(a.gradingScale);
    const value = Number(a.cgpa);
    if (scale && Number.isFinite(value)) {
      const ratio = (value - scale.min) / (scale.max - scale.min);
      if (ratio >= scale.strongThreshold) strengths.push(`A grade of ${a.cgpa} on the ${scale.id === "percent" ? "percentage" : scale.id} scale is competitive for many programmes.`);
      else missing.push("Your grade is below the level many competitive programmes look for. Some programmes still admit on other criteria, so check each one.");
    }
    missing.push("Recognition of your degree: check that your institution and degree are recognised for study in Germany.");
    if (a.academicStatus === "Master's") nextSteps.unshift("Consider doctoral or second-Master's options and contact potential supervisors early.");
  }

  strengths.push(`Interest area: ${a.fieldOfInterest}.`);
  fundsBullets(a, "study", strengths, missing);

  return {
    route: "study",
    headline: "Study in Germany looks like a sensible route to explore",
    summary: `Based on your answers, the study route is the best match. ${NO_PROMISE}`,
    strengths,
    missing,
    nextSteps,
  };
}

function evaluateWork(a: Answers): AssessmentResult {
  const strengths: string[] = [];
  const missing: string[] = [];
  const nextSteps = [
    "Complete the detailed Opportunity Card points check, which looks at qualifications, experience, language, age and ties to Germany.",
    "Start (or confirm) recognition of your qualification with the relevant German body.",
    "Check the current proof-of-funds amount and which ways of showing it are accepted.",
  ];

  if (a.workQualification === "none") {
    missing.push("The Opportunity Card generally requires a recognised degree or at least two years of vocational training. Without one, this route is unlikely to apply.");
  } else {
    strengths.push(a.workQualification === "degree" ? "You hold a university degree." : "You hold a vocational qualification.");
  }

  switch (a.qualificationRecognition) {
    case "recognised":
      strengths.push("Your qualification is already recognised.");
      break;
    case "in-progress":
      missing.push("Recognition is in progress. Keep your confirmation, as you will need the outcome.");
      break;
    default:
      missing.push("Qualification recognition has not been completed. This is a key requirement, so it is usually the first step.");
  }

  if (a.experience === "lt2") missing.push("Less than two years of experience gives fewer points. Check which other criteria you can strengthen.");
  else strengths.push(a.experience === "5plus" ? "5+ years of relevant experience." : "2-5 years of relevant experience.");

  if (a.germanLevel === "none") missing.push("No German yet. Even A1-A2 can add points, and daily life is easier with it.");
  else strengths.push(a.germanLevel === "b1plus" ? "German at B1 or above." : "Some German (A1-A2).");

  fundsBullets(a, "work", strengths, missing);

  return {
    route: "work",
    headline: "The Opportunity Card (work route) is worth exploring",
    summary: `Based on your answers, the work route is the best match. This quick check is not the official points test. ${NO_PROMISE}`,
    strengths,
    missing,
    nextSteps,
  };
}

