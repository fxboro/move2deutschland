import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, AlertCircle, RotateCcw } from "lucide-react";
import { GRADING_SCALES, FINANCIAL_FACTS, formatEuro } from "../content/facts";
import {
  Answers,
  Goal,
  DEFAULT_SUBJECTS,
  EMPTY_ANSWERS,
  Errors,
  RESULT_DISCLAIMER,
  STORAGE_KEY,
  STORAGE_VERSION,
  StepId,
  clearProgress,
  effectiveRoute,
  evaluate,
  getSteps,
  isMeaningfulProgress,
  parseSaved,
  validateStep,
} from "../utils/assessment";
import { authUrl } from "../utils/navigation";

/* ----------------------------- small widgets ---------------------------- */

interface Option {
  value: string;
  label: string;
  description?: string;
}

function RadioGroup(props: {
  legend: string;
  name: string;
  value: string;
  options: Option[];
  onChange: (v: string) => void;
  error?: string;
  hint?: React.ReactNode;
  columns?: 1 | 2 | 3;
}) {
  const { legend, name, value, options, onChange, error, hint, columns = 1 } = props;
  const uid = useId();
  const hintId = `${uid}-hint`;
  const errId = `${uid}-err`;
  const grid = columns === 3 ? "sm:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : "";
  return (
    <fieldset
      className="min-w-0"
      aria-describedby={[hint ? hintId : "", error ? errId : ""].filter(Boolean).join(" ") || undefined}
      aria-invalid={error ? true : undefined}
    >
      <legend className="text-sm font-semibold text-slate-800 mb-1">{legend}</legend>
      {hint && (
        <p id={hintId} className="text-sm text-slate-600 mb-3 measure">
          {hint}
        </p>
      )}
      <div className={`grid grid-cols-1 gap-3 ${grid}`}>
        {options.map((o) => {
          const id = `${uid}-${o.value}`;
          const checked = value === o.value;
          return (
            <div key={o.value}>
              <input
                id={id}
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className="flex items-start gap-3 min-h-11 w-full cursor-pointer rounded-xl border-2 border-slate-300 bg-white p-3.5 text-sm text-slate-800 transition-colors hover:border-prussian-blue/60 peer-checked:border-prussian-blue peer-checked:bg-blue-50 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    checked ? "border-prussian-blue bg-prussian-blue text-white" : "border-slate-400"
                  }`}
                >
                  {checked && <Check size={12} strokeWidth={3} />}
                </span>
                <span>
                  <span className="font-medium">{o.label}</span>
                  {o.description && <span className="mt-0.5 block text-slate-600">{o.description}</span>}
                </span>
              </label>
            </div>
          );
        })}
      </div>
      {error && (
        <p id={errId} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Explainer({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 measure">
      <strong className="text-prussian-blue">{term}:</strong> {children}
    </p>
  );
}

const inputCls =
  "w-full min-h-11 rounded-xl border-2 border-slate-300 bg-white p-3 text-base text-slate-900 focus:border-prussian-blue";
const errInputCls = "border-red-600 bg-red-50";

/* ------------------------------ step titles ----------------------------- */

const STEP_TITLES: Record<StepId, string> = {
  goal: "What would you like to do in Germany?",
  background: "Which best describes you?",
  academic: "Your academic background",
  field: "Your field of interest",
  qualification: "Your qualification",
  experience: "Experience and language",
  funds: "Proof of funds",
};

/* -------------------------------- component ----------------------------- */

interface Props {
  /** Start on a route chosen elsewhere (e.g. a pathway card). */
  presetGoal?: Goal;
}

export default function LeadQuestionnaire({ presetGoal }: Props) {
  const saved = useRef(
    (() => {
      try {
        return parseSaved(localStorage.getItem(STORAGE_KEY));
      } catch {
        return null;
      }
    })(),
  ).current;

  const [answers, setAnswers] = useState<Answers>(() => ({
    ...(saved?.answers ?? EMPTY_ANSWERS),
    ...(presetGoal ? { goal: presetGoal } : {}),
  }));
  const [stepIndex, setStepIndex] = useState(() => {
    if (presetGoal && presetGoal !== "unsure") return 1;
    if (!saved) return 0;
    const i = getSteps(saved.answers).indexOf(saved.stepId);
    return i >= 0 ? i : 0;
  });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [announce, setAnnounce] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);

  const steps = getSteps(answers);
  const stepId = steps[Math.min(stepIndex, steps.length - 1)];
  const total = steps.length;
  const route = effectiveRoute(answers);

  const update = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const { [key as string]: _removed, ...rest } = prev;
      return rest;
    });
  };

  // Persist only meaningful, incomplete progress. Never write on first visit.
  useEffect(() => {
    try {
      if (done || !isMeaningfulProgress(answers)) {
        if (done) clearProgress();
        return;
      }
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ v: STORAGE_VERSION, stepId, answers, updatedAt: new Date().toISOString() }),
      );
    } catch {
      /* storage may be blocked - the assessment still works */
    }
  }, [answers, stepId, done]);

  // Move focus to the new heading when advancing/going back (not on first render).
  useEffect(() => {
    if (shouldFocus.current) {
      headingRef.current?.focus();
      shouldFocus.current = false;
    }
  }, [stepIndex, done]);

  useEffect(() => {
    setAnnounce(done ? "Your results are ready." : `Question ${stepIndex + 1} of ${total}: ${STEP_TITLES[stepId]}`);
  }, [stepIndex, total, stepId, done]);

  const goNext = () => {
    const e = validateStep(stepId, answers);
    setErrors(e);
    if (Object.keys(e).length) {
      // Focus the first invalid control for keyboard / screen-reader users.
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>('[data-assessment] [aria-invalid="true"] input, [data-assessment] input[aria-invalid="true"], [data-assessment] select[aria-invalid="true"]')
          ?.focus();
      });
      return;
    }
    shouldFocus.current = true;
    if (stepIndex >= total - 1) setDone(true);
    else setStepIndex(stepIndex + 1);
  };

  const goBack = () => {
    shouldFocus.current = true;
    setErrors({});
    if (done) setDone(false);
    else setStepIndex(Math.max(0, stepIndex - 1));
  };

  const reset = () => {
    clearProgress();
    setAnswers(EMPTY_ANSWERS);
    setErrors({});
    setDone(false);
    setStepIndex(0);
    shouldFocus.current = true;
  };

  /* ------------------------------ step bodies ----------------------------- */

  const renderStep = () => {
    switch (stepId) {
      case "goal":
        return (
          <RadioGroup
            legend="Choose one"
            name="goal"
            value={answers.goal}
            onChange={(v) => update("goal", v as Answers["goal"])}
            error={errors.goal}
            options={[
              { value: "study", label: "Study at a German university", description: "Bachelor's, Master's or doctoral study." },
              { value: "work", label: "Work as a skilled professional", description: "Opportunity Card (Chancenkarte) to look for work in Germany." },
              { value: "unsure", label: "I'm not sure yet", description: "We'll ask a quick question to suggest a route." },
            ]}
          />
        );
      case "background":
        return (
          <RadioGroup
            legend="Choose one"
            name="background"
            value={answers.background}
            onChange={(v) => update("background", v as Answers["background"])}
            error={errors.background}
            options={[
              { value: "school", label: "I have finished (or will soon finish) secondary school" },
              { value: "degree-further", label: "I have a degree and want to study further" },
              { value: "degree-work", label: "I have a degree or vocational training and work experience" },
            ]}
          />
        );
      case "academic":
        return (
          <div className="space-y-6">
            <RadioGroup
              legend="Current academic status"
              name="academicStatus"
              columns={3}
              value={answers.academicStatus}
              error={errors.academicStatus}
              onChange={(v) => {
                update("academicStatus", v as Answers["academicStatus"]);
                if (v === "High School" && answers.subjects.length === 0) {
                  update("subjects", DEFAULT_SUBJECTS);
                }
              }}
              options={[
                { value: "High School", label: "Secondary school" },
                { value: "Bachelor's", label: "Bachelor's degree" },
                { value: "Master's", label: "Master's degree" },
              ]}
            />

            {answers.academicStatus === "High School" && (
              <>
                <RadioGroup
                  legend="Examination type"
                  name="highSchoolExam"
                  columns={2}
                  value={answers.highSchoolExam}
                  error={errors.highSchoolExam}
                  onChange={(v) => update("highSchoolExam", v as Answers["highSchoolExam"])}
                  options={[
                    { value: "WAEC", label: "WAEC" },
                    { value: "NECO", label: "NECO" },
                  ]}
                />
                <fieldset className="space-y-3 min-w-0">
                  <legend className="text-sm font-semibold text-slate-800">Subjects and grades</legend>
                  <p className="text-sm text-slate-600">Enter at least 5 subjects with your grades.</p>
                  {answers.subjects.map((s, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        type="text"
                        aria-label={`Subject ${i + 1} name`}
                        placeholder="Subject (e.g. Physics)"
                        value={s.name}
                        onChange={(e) =>
                          update("subjects", answers.subjects.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))
                        }
                        className={`${inputCls} flex-1 min-w-0`}
                      />
                      <select
                        aria-label={`Subject ${i + 1} grade`}
                        value={s.grade}
                        onChange={(e) =>
                          update("subjects", answers.subjects.map((x, j) => (j === i ? { ...x, grade: e.target.value } : x)))
                        }
                        className={`${inputCls} w-24 shrink-0`}
                      >
                        <option value="">Grade</option>
                        {["A1", "B2", "B3", "C4", "C5", "C6", "D7", "E8", "F9"].map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label={`Remove subject ${i + 1}`}
                        onClick={() => update("subjects", answers.subjects.filter((_x, j) => j !== i))}
                        className="touch-target shrink-0 rounded-xl border-2 border-slate-300 text-slate-700 hover:bg-slate-100"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => update("subjects", [...answers.subjects, { name: "", grade: "" }])}
                    className="min-h-11 rounded-lg px-3 text-sm font-semibold text-prussian-blue underline"
                  >
                    + Add subject
                  </button>
                  {errors.subjects && (
                    <p className="flex items-start gap-1.5 text-sm font-medium text-red-700">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      {errors.subjects}
                    </p>
                  )}
                </fieldset>
              </>
            )}

            {(answers.academicStatus === "Bachelor's" || answers.academicStatus === "Master's") && (
              <>
                <Explainer term="CGPA">
                  Cumulative Grade Point Average: your overall average across the whole degree. Universities use different
                  scales, so tell us which one yours uses.
                </Explainer>
                <RadioGroup
                  legend="Grading scale"
                  name="gradingScale"
                  value={answers.gradingScale}
                  error={errors.gradingScale}
                  onChange={(v) => update("gradingScale", v as Answers["gradingScale"])}
                  options={GRADING_SCALES.map((s) => ({ value: s.id, label: s.label }))}
                />
                <div>
                  <label htmlFor="cgpa" className="mb-1 block text-sm font-semibold text-slate-800">
                    Your CGPA or average
                  </label>
                  <input
                    id="cgpa"
                    type="text"
                    inputMode="decimal"
                    value={answers.cgpa}
                    onChange={(e) => update("cgpa", e.target.value)}
                    aria-invalid={errors.cgpa ? true : undefined}
                    aria-describedby={errors.cgpa ? "cgpa-err" : "cgpa-hint"}
                    className={`${inputCls} ${errors.cgpa ? errInputCls : ""}`}
                  />
                  {errors.cgpa ? (
                    <p id="cgpa-err" className="mt-2 flex items-start gap-1.5 text-sm font-medium text-red-700">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      {errors.cgpa}
                    </p>
                  ) : (
                    <p id="cgpa-hint" className="mt-2 text-sm text-slate-600">
                      {answers.gradingScale
                        ? `Enter a value for the ${answers.gradingScale === "percent" ? "percentage" : answers.gradingScale} scale.`
                        : "Choose a grading scale first."}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="programName" className="mb-1 block text-sm font-semibold text-slate-800">
                    Programme or course name
                  </label>
                  <input
                    id="programName"
                    type="text"
                    placeholder="e.g. B.Sc Computer Science"
                    value={answers.programName}
                    onChange={(e) => update("programName", e.target.value)}
                    aria-invalid={errors.programName ? true : undefined}
                    aria-describedby={errors.programName ? "programName-err" : undefined}
                    className={`${inputCls} ${errors.programName ? errInputCls : ""}`}
                  />
                  {errors.programName && (
                    <p id="programName-err" className="mt-2 flex items-start gap-1.5 text-sm font-medium text-red-700">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      {errors.programName}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        );
      case "field":
        return (
          <RadioGroup
            legend="Choose the closest match"
            name="fieldOfInterest"
            columns={2}
            value={answers.fieldOfInterest}
            error={errors.fieldOfInterest}
            onChange={(v) => update("fieldOfInterest", v)}
            options={["Engineering", "IT & Computer Science", "Healthcare & Medicine", "Business & Finance", "Arts & Humanities", "Other"].map(
              (f) => ({ value: f, label: f }),
            )}
          />
        );
      case "qualification":
        return (
          <div className="space-y-6">
            <RadioGroup
              legend="Highest qualification"
              name="workQualification"
              value={answers.workQualification}
              error={errors.workQualification}
              onChange={(v) => update("workQualification", v as Answers["workQualification"])}
              options={[
                { value: "degree", label: "University degree" },
                { value: "vocational", label: "Vocational training (at least 2 years)" },
                { value: "none", label: "Neither of these" },
              ]}
            />
            <Explainer term="Qualification recognition">
              German authorities check that your degree or training is equivalent to a German one. It is usually required for
              the Opportunity Card and can take time, so it is often the first step.
            </Explainer>
            <RadioGroup
              legend="Status of your qualification recognition"
              name="qualificationRecognition"
              value={answers.qualificationRecognition}
              error={errors.qualificationRecognition}
              onChange={(v) => update("qualificationRecognition", v as Answers["qualificationRecognition"])}
              options={[
                { value: "recognised", label: "Recognised" },
                { value: "in-progress", label: "Application in progress" },
                { value: "not-started", label: "Not started" },
                { value: "unsure", label: "I'm not sure what this is" },
              ]}
            />
          </div>
        );
      case "experience":
        return (
          <div className="space-y-6">
            <RadioGroup
              legend="Years of relevant work experience"
              name="experience"
              value={answers.experience}
              error={errors.experience}
              onChange={(v) => update("experience", v as Answers["experience"])}
              options={[
                { value: "lt2", label: "Less than 2 years" },
                { value: "2to5", label: "2 to 5 years" },
                { value: "5plus", label: "More than 5 years" },
              ]}
            />
            <RadioGroup
              legend="German language level"
              name="germanLevel"
              value={answers.germanLevel}
              error={errors.germanLevel}
              onChange={(v) => update("germanLevel", v as Answers["germanLevel"])}
              options={[
                { value: "none", label: "No German yet" },
                { value: "a1a2", label: "A1-A2 (beginner)" },
                { value: "b1plus", label: "B1 or higher" },
              ]}
            />
          </div>
        );
      case "funds": {
        const amount = route === "work" ? FINANCIAL_FACTS.opportunityCardYearly.amount : FINANCIAL_FACTS.studyBlockedAccountYearly.amount;
        return (
          <div className="space-y-6">
            <Explainer term="Blocked account (Sperrkonto)">
              A German bank account that holds money you must show for living costs and from which you can withdraw only a
              fixed amount each month. The required total is set by the German authorities and changes over time. For this
              route it is currently about {formatEuro(amount)} for 12 months; confirm the latest figure before paying anything.
            </Explainer>
            <RadioGroup
              legend="Which best describes your situation?"
              name="financialReadiness"
              value={answers.financialReadiness}
              error={errors.financialReadiness}
              onChange={(v) => update("financialReadiness", v as Answers["financialReadiness"])}
              options={[
                { value: "ready", label: "I can show the required amount from personal or family funds" },
                { value: "sponsor", label: "I have a sponsor in Germany (declaration of commitment)" },
                { value: "saving", label: "I am saving towards it" },
                ...(route === "study" ? [{ value: "loan", label: "I plan to take an education loan" }] : []),
                ...(route === "study" ? [{ value: "scholarship", label: "I need a scholarship to proceed" }] : []),
                { value: "unsure", label: "I'm not sure yet" },
              ]}
            />
          </div>
        );
      }
    }
  };

  /* ------------------------------ results view ---------------------------- */

  const result = done ? evaluate(answers) : null;

  if (done && result) {
    const primary =
      result.route === "work"
        ? { to: "/opportunity-card", label: "Continue to the Opportunity Card points check" }
        : { to: authUrl({ mode: "signup", redirect: "/dashboard", route: "study" }), label: "Create a free account to continue your application" };
    return (
      <div data-assessment className="rounded-2xl border border-slate-200 bg-white p-5 md:p-8 shadow-md">
        <p role="status" className="sr-only">
          {announce}
        </p>
        <div className="mb-4 flex items-center gap-2 text-prussian-blue">
          <CheckCircle2 size={24} className="text-gold" aria-hidden="true" />
          <span className="text-sm font-bold uppercase tracking-wide">Your suggested route</span>
        </div>
        <h3 ref={headingRef} tabIndex={-1} className="font-heading text-h3 font-bold text-prussian-blue">
          {result.headline}
        </h3>
        <p className="mt-3 text-slate-700 measure">{result.summary}</p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section aria-labelledby="res-strengths">
            <h4 id="res-strengths" className="font-bold text-prussian-blue">
              What looks good
            </h4>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-700">
              {result.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="res-missing">
            <h4 id="res-missing" className="font-bold text-prussian-blue">
              What may be missing
            </h4>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-700">
              {result.missing.length ? result.missing.map((s) => <li key={s}>{s}</li>) : <li>Nothing obvious from these answers.</li>}
            </ul>
          </section>
        </div>

        <section aria-labelledby="res-next" className="mt-6">
          <h4 id="res-next" className="font-bold text-prussian-blue">
            Suggested next steps
          </h4>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-700">
            {result.nextSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>

        <p className="mt-6 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{RESULT_DISCLAIMER}</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            to={primary.to}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 font-bold text-prussian-blue hover:bg-gold-hover"
          >
            {primary.label} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link
            to="/contact?topic=quote"
            className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-prussian-blue px-6 py-3 font-bold text-prussian-blue hover:bg-blue-50"
          >
            Request a quote
          </Link>
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-3 font-semibold text-slate-700 underline"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Change my answers
          </button>
        </div>
        <p className="mt-4 text-xs text-slate-600">
          No account is needed to see this result. Nothing from this check has been sent to us.
        </p>
      </div>
    );
  }

  /* ------------------------------ question view --------------------------- */

  const pct = Math.round(((stepIndex + 1) / total) * 100);
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div data-assessment className="rounded-2xl border border-slate-200 bg-white p-5 md:p-8 shadow-md">
      <p role="status" className="sr-only">
        {announce}
      </p>

      <div className="mb-6">
        <div className="mb-2 flex justify-between text-sm font-semibold text-slate-700">
          <span>
            Question {stepIndex + 1} of {total}
          </span>
          <span aria-hidden="true">{pct}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Assessment progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={stepIndex + 1}
          aria-valuetext={`Question ${stepIndex + 1} of ${total}`}
          className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
        >
          <div className="h-full bg-prussian-blue transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          goNext();
        }}
      >
        <h3 ref={headingRef} tabIndex={-1} className="font-heading text-h3 font-bold text-prussian-blue mb-4">
          {STEP_TITLES[stepId]}
        </h3>

        {hasErrors && (
          <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-800">
            Please fix the highlighted question{Object.keys(errors).length > 1 ? "s" : ""} to continue.
          </div>
        )}

        {renderStep()}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={goBack}
            disabled={stepIndex === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold text-slate-700 hover:text-prussian-blue disabled:cursor-not-allowed disabled:text-slate-400"
          >
            <ArrowLeft size={18} aria-hidden="true" /> Back
          </button>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-prussian-blue px-7 py-3 font-bold text-white hover:bg-prussian-blue-light"
          >
            {stepIndex >= total - 1 ? "See my result" : "Next"} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </form>

      <div className="mt-5 flex flex-col gap-2 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p className="measure">
          Your answers are saved in this browser only, so you can resume later. We do not ask for your name or email here.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-lg px-2 font-semibold text-slate-700 underline sm:self-auto"
        >
          <RotateCcw size={14} aria-hidden="true" /> Clear my answers
        </button>
      </div>
    </div>
  );
}
