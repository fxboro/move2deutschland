import { describe, it, expect } from "vitest";
import {
  EMPTY_ANSWERS,
  STORAGE_KEY,
  STORAGE_VERSION,
  Answers,
  effectiveRoute,
  evaluate,
  getSteps,
  hasResumableProgress,
  isMeaningfulProgress,
  parseSaved,
  validateGrade,
  validateStep,
} from "../src/utils/assessment";

const answers = (patch: Partial<Answers>): Answers => ({ ...EMPTY_ANSWERS, ...patch });

describe("assessment branching", () => {
  it("asks for the applicant's goal first", () => {
    expect(getSteps(EMPTY_ANSWERS)).toEqual(["goal"]);
  });

  it("branches into study questions", () => {
    expect(getSteps(answers({ goal: "study" }))).toEqual(["goal", "academic", "field", "funds"]);
  });

  it("branches into work questions", () => {
    expect(getSteps(answers({ goal: "work" }))).toEqual(["goal", "qualification", "experience", "funds"]);
  });

  it("asks a clarifying question when unsure, then resolves the route", () => {
    expect(getSteps(answers({ goal: "unsure" }))).toEqual(["goal", "background"]);
    const school = answers({ goal: "unsure", background: "school" });
    expect(effectiveRoute(school)).toBe("study");
    expect(getSteps(school)).toEqual(["goal", "background", "academic", "field", "funds"]);
    const worker = answers({ goal: "unsure", background: "degree-work" });
    expect(effectiveRoute(worker)).toBe("work");
    expect(getSteps(worker)).toEqual(["goal", "background", "qualification", "experience", "funds"]);
  });

  it("does not require an email or account before showing a result", () => {
    const all = (["goal", "academic", "field", "funds"] as const).flatMap((s) => Object.keys(validateStep(s, EMPTY_ANSWERS)));
    expect(all).not.toContain("email");
  });
});

describe("grade validation against the selected scale", () => {
  it("requires a scale", () => {
    expect(validateGrade("3.5", "")).toMatch(/grading scale/i);
  });
  it("accepts values within the scale", () => {
    expect(validateGrade("3.8", "5.0")).toBeNull();
    expect(validateGrade("3.8", "4.0")).toBeNull();
    expect(validateGrade("72", "percent")).toBeNull();
  });
  it("rejects values outside the scale", () => {
    expect(validateGrade("4.5", "4.0")).toMatch(/between 0 and 4/);
    expect(validateGrade("5.5", "5.0")).toMatch(/between 0 and 5/);
    expect(validateGrade("101", "percent")).toMatch(/percentage/);
    expect(validateGrade("-1", "5.0")).not.toBeNull();
  });
  it("rejects non-numeric input and empty input", () => {
    expect(validateGrade("abc", "5.0")).toMatch(/number/);
    expect(validateGrade("", "5.0")).not.toBeNull();
  });
  it("step validation reports a missing scale next to the grade", () => {
    const e = validateStep("academic", answers({ goal: "study", academicStatus: "Bachelor's", cgpa: "3.8", programName: "CS" }));
    expect(e.gradingScale).toBeTruthy();
  });
});

describe("resume-banner conditions", () => {
  const now = Date.now();
  const store = (v: object | null) => (v ? JSON.stringify(v) : null);
  const saved = (a: Answers, updatedAt = new Date(now).toISOString()) =>
    store({ v: STORAGE_VERSION, stepId: "academic", answers: a, updatedAt });

  it("is not meaningful on a first visit (nothing answered)", () => {
    expect(isMeaningfulProgress(EMPTY_ANSWERS)).toBe(false);
    expect(parseSaved(saved(EMPTY_ANSWERS), now)).toBeNull();
  });

  it("is not meaningful after only choosing a goal", () => {
    expect(isMeaningfulProgress(answers({ goal: "study" }))).toBe(false);
    expect(parseSaved(saved(answers({ goal: "study" })), now)).toBeNull();
  });

  it("is meaningful once a goal and one follow-up answer exist", () => {
    const a = answers({ goal: "study", academicStatus: "Bachelor's" });
    expect(isMeaningfulProgress(a)).toBe(true);
    expect(parseSaved(saved(a), now)?.answers.academicStatus).toBe("Bachelor's");
  });

  it("discards legacy v1 drafts, which stored an email address", () => {
    const legacy = store({ step: 3, formData: { email: "a@b.co", academicStatus: "Master's", fieldOfInterest: "IT" } });
    expect(parseSaved(legacy, now)).toBeNull();
  });

  it("discards stale drafts and corrupt data", () => {
    const a = answers({ goal: "work", workQualification: "degree" });
    const old = new Date(now - 45 * 24 * 3600 * 1000).toISOString();
    expect(parseSaved(saved(a, old), now)).toBeNull();
    expect(parseSaved("{not json", now)).toBeNull();
  });

  it("hasResumableProgress clears legacy data it rejects", () => {
    const data: Record<string, string> = { [STORAGE_KEY]: JSON.stringify({ step: 2, formData: { email: "x@y.zz" } }) };
    const fake = { getItem: (k: string) => data[k] ?? null, removeItem: (k: string) => void delete data[k] };
    expect(hasResumableProgress(fake)).toBe(false);
    expect(data[STORAGE_KEY]).toBeUndefined();
  });
});

describe("results", () => {
  it("never promises admission or visa approval", () => {
    const study = evaluate(
      answers({
        goal: "study",
        academicStatus: "Bachelor's",
        gradingScale: "5.0",
        cgpa: "4.5",
        programName: "CS",
        fieldOfInterest: "IT & Computer Science",
        financialReadiness: "ready",
      }),
    )!;
    const text = JSON.stringify(study).toLowerCase();
    expect(text).toContain("not a decision");
    expect(text).not.toMatch(/guarantee[sd]?\b(?! )|you will be admitted|visa is approved/);
    expect(study.route).toBe("study");
  });

  it("explains missing requirements for the work route", () => {
    const r = evaluate(
      answers({
        goal: "work",
        workQualification: "degree",
        qualificationRecognition: "not-started",
        experience: "lt2",
        germanLevel: "none",
        financialReadiness: "saving",
      }),
    )!;
    expect(r.route).toBe("work");
    expect(r.missing.length).toBeGreaterThanOrEqual(3);
    expect(r.nextSteps.length).toBeGreaterThan(0);
  });
});

