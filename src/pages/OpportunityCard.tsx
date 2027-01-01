import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  useSeo,
  buildOpportunityCardJsonLd,
  buildBreadcrumbJsonLd,
} from "../utils/seo";
import {
  CheckCircle,
  Briefcase,
  GraduationCap,
  Clock,
  Star,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Lock,
  User,
  Mail,
  ShieldAlert,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { supabase, toAppUser, type AppUser } from "../lib/supabase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { checkIsAdmin } from "../utils/auth";
import { useToast } from "../components/Toast";
import { FINANCIAL_FACTS, formatFact } from "../content/facts";
import { authUrl } from "../utils/navigation";
import {
  INITIAL_OPPORTUNITY_CARD_ANSWERS,
  MAKE_IT_IN_GERMANY_URL,
  OPPORTUNITY_CARD_STORAGE_KEY,
  buildOpportunityCardRecord,
  calculateOpportunityCard,
  formatOpportunityCardBadge,
  type AgeBracket,
  type EnglishLevel,
  type GermanLevel,
  type OpportunityCardAnswers,
  type OpportunityCardRecord,
  type OpportunityCardResult,
  type QualificationType,
  type WorkExperience,
  type YesNo,
} from "../utils/opportunityCard";

export default function OpportunityCard() {
  const [searchParams] = useSearchParams();
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPreviewMode, setAdminPreviewMode] = useState(false);
  const [showQuiz, setShowQuiz] = useState(searchParams.get("start") === "1");
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState<OpportunityCardAnswers>(
    INITIAL_OPPORTUNITY_CARD_ANSWERS,
  );
  const [quizResult, setQuizResult] = useState<OpportunityCardResult | null>(
    null,
  );
  const [savingState, setSavingState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [stepError, setStepError] = useState<string | null>(null);

  const quizHeadingRef = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const toast = useToast();

  useSeo({
    title: "German Opportunity Card (Chancenkarte) 6-Point Calculator & Career Visa | Move2Deutschland",
    description:
      "Check your eligibility for Germany's Opportunity Card (Chancenkarte) under §§ 20a & 20b AufenthG. Interactive self-check covering the Direct Skilled Worker route and 6-point career relocation rubric for applicants from Nigeria and Africa.",
    path: "/opportunity-card",
    keywords: [
      "Opportunity Card Germany",
      "Chancenkarte 6 point calculator",
      "work in Germany from Nigeria",
      "career in Europe from Africa",
      "skilled worker visa Germany",
      "§§ 20a 20b AufenthG",
      "anabin degree recognition",
      "Move2Deutschland",
    ],
    jsonLd: [
      ...buildOpportunityCardJsonLd(),
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Opportunity Card", path: "/opportunity-card" },
      ]),
    ],
  });

  useEffect(() => {
    window.scrollTo(0, 0);

    let mounted = true;
    const syncUser = async (rawUser: any) => {
      const appUser = toAppUser(rawUser);
      if (!mounted) return;
      setCurrentUser(appUser);
      if (appUser) {
        const isAdminUser = await checkIsAdmin(appUser);
        if (mounted) setIsAdmin(isAdminUser);
      } else {
        setIsAdmin(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      syncUser(data.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        syncUser(session?.user ?? null);
      },
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (showQuiz) {
      window.scrollTo({ top: 0, behavior: "auto" });
      requestAnimationFrame(() => {
        quizHeadingRef.current?.focus({ preventScroll: true });
      });
    }
  }, [showQuiz, currentStep]);

  const updateAnswer = <K extends keyof OpportunityCardAnswers>(
    field: K,
    value: OpportunityCardAnswers[K],
  ) => {
    setStepError(null);
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  const persistGuestDraft = (record: OpportunityCardRecord) => {
    try {
      localStorage.setItem(OPPORTUNITY_CARD_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // ignore storage errors
    }
  };

  const saveCandidateRecord = async (
    user: AppUser,
    record: OpportunityCardRecord,
  ) => {
    setSavingState("saving");
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ opportunity_card: record })
        .eq("id", user.id);

      if (error) throw error;
      try {
        localStorage.removeItem(OPPORTUNITY_CARD_STORAGE_KEY);
      } catch {
        // ignore
      }
      setSavingState("saved");
      toast.success("Opportunity Card score saved to your dashboard!");
    } catch (err) {
      console.error("Error saving Opportunity Card score:", err);
      setSavingState("error");
      toast.error("Could not save your score automatically. Please try again.");
    }
  };

  const finalizeAssessment = async (finalAnswers: OpportunityCardAnswers) => {
    const result = calculateOpportunityCard(finalAnswers);
    const record = buildOpportunityCardRecord(finalAnswers, result);
    setQuizResult(result);
    setCurrentStep(3);

    if (currentUser && !isAdmin) {
      await saveCandidateRecord(currentUser, record);
    } else if (!currentUser) {
      // Guest: keep result stored locally until they create an account / log in
      persistGuestDraft(record);
      setSavingState("idle");
    } else {
      // Admin preview mode: never overwrite an admin profile record
      setSavingState("idle");
    }
  };

  const handleNextStep = async () => {
    setStepError(null);
    if (currentStep === 1) {
      if (!answers.qualificationType) {
        setStepError("Please select your qualification status to continue.");
        return;
      }
      if (!answers.financialReadiness) {
        setStepError("Please indicate whether you can show proof of funds.");
        return;
      }
      // Direct skilled worker or no formal qualification skips Step 2
      if (answers.qualificationType !== "foreign_recognized_home") {
        await finalizeAssessment(answers);
        return;
      }
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      if (
        !answers.partialRecognition ||
        !answers.age ||
        !answers.shortageOccupation ||
        !answers.germanyStay ||
        !answers.spouseApplying
      ) {
        setStepError("Please answer all points criteria questions before continuing.");
        return;
      }
      await finalizeAssessment(answers);
    }
  };

  const handleBack = () => {
    setStepError(null);
    if (currentStep === 3 && answers.qualificationType !== "foreign_recognized_home") {
      setCurrentStep(1);
    } else if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      setShowQuiz(false);
    }
  };

  const handleStartQuiz = () => {
    setShowQuiz(true);
    setCurrentStep(1);
    setStepError(null);
    setSavingState("idle");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleResetQuiz = () => {
    setAnswers(INITIAL_OPPORTUNITY_CARD_ANSWERS);
    setQuizResult(null);
    setStepError(null);
    setSavingState("idle");
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleGuestAuthRedirect = (mode: "signup" | "login") => {
    if (quizResult) {
      persistGuestDraft(buildOpportunityCardRecord(answers, quizResult));
    }
    navigate(authUrl({ mode, redirect: "/dashboard", route: "work" }));
  };

  const totalSteps =
    answers.qualificationType && answers.qualificationType !== "foreign_recognized_home"
      ? 2
      : 3;
  const displayStep =
    totalSteps === 2 && currentStep === 3 ? 2 : currentStep;

  const badge = quizResult ? formatOpportunityCardBadge(quizResult) : null;
  const toneClasses = {
    emerald: "bg-emerald-50 border-emerald-200 text-emerald-800",
    amber: "bg-amber-50 border-amber-200 text-amber-800",
    red: "bg-red-50 border-red-200 text-red-800",
    slate: "bg-slate-100 border-slate-200 text-slate-700",
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-[#0b1f33]">
      <div className="m2d-scroll-progress" aria-hidden="true" />
      <Navbar isAlwaysSolid={true} />

      <main id="main-content" tabIndex={-1}>
        <AnimatePresence mode="wait">
          {showQuiz && isAdmin && !adminPreviewMode ? (
            /* Admin notice with optional preview mode */
            <motion.div
              key="admin-restricted"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="pt-28 sm:pt-32 pb-16 px-5 md:px-12 max-w-md mx-auto"
            >
              <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10 text-center space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-amber-500" />
                <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto border border-amber-200/50">
                  <ShieldAlert size={32} aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <h1 className="font-heading text-2xl font-extrabold text-prussian-blue">
                    Signed In as Admin
                  </h1>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    You can preview the Opportunity Card self-check calculator to
                    test the rules without saving a candidate score to your admin
                    profile.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <button
                    type="button"
                    onClick={() => setAdminPreviewMode(true)}
                    className="w-full min-h-11 bg-gold text-prussian-blue font-bold py-3 px-6 rounded-xl hover:bg-gold-hover shadow-md transition-all text-sm cursor-pointer"
                  >
                    Test Calculator (Preview Only)
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/admin")}
                    className="w-full min-h-11 bg-prussian-blue text-white font-bold py-3 px-6 rounded-xl hover:bg-prussian-blue-light shadow-md transition-all text-sm cursor-pointer"
                  >
                    Go to Admin Panel
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuiz(false)}
                    className="w-full min-h-11 bg-white border border-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl hover:bg-slate-50 transition-all text-sm cursor-pointer"
                  >
                    Back to Details
                  </button>
                </div>
              </div>
            </motion.div>
          ) : !showQuiz ? (
            /* Informational Landing Page View */
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Hero Section */}
              <section
                aria-labelledby="oc-hero-heading"
                className="relative isolate overflow-hidden bg-[#071a2b] text-white"
              >
                <picture className="absolute inset-0 -z-20">
                  <source
                    type="image/avif"
                    srcSet="https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=640&q=75&fm=avif 640w, https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=80&fm=avif 1200w, https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1600&q=80&fm=avif 1600w"
                    sizes="100vw"
                  />
                  <source
                    type="image/webp"
                    srcSet="https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=640&q=75&fm=webp 640w, https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=80&fm=webp 1200w, https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1600&q=80&fm=webp 1600w"
                    sizes="100vw"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=80"
                    srcSet="https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=640&q=75 640w, https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=80 1200w, https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1600&q=80 1600w"
                    sizes="100vw"
                    alt=""
                    width={1200}
                    height={800}
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                </picture>

                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-gradient-to-b from-[#071a2b]/60 via-[#071a2b]/78 via-45% to-[#071a2b]/95 md:bg-gradient-to-r md:from-[#071a2b]/95 md:via-[#071a2b]/72 md:via-55% md:to-[#071a2b]/18"
                />

                <div
                  aria-hidden="true"
                  className="m2d-grain absolute inset-0 -z-10 pointer-events-none"
                />

                <div className="container-page pt-36 pb-28 sm:pt-40 sm:pb-32 md:pt-44 md:pb-36">
                  <p
                    className="hero-entrance inline-flex items-center gap-3 text-xs sm:text-[0.8125rem] font-medium tracking-[0.14em] uppercase text-[#f3dfa0]/95 mb-6 sm:mb-7"
                    style={{ ["--hero-delay" as string]: "40ms" }}
                  >
                    <span className="hero-eyebrow-rule" aria-hidden="true" />
                    <span>Skilled Worker Route (§§ 20a &amp; 20b AufenthG)</span>
                  </p>

                  <h1
                    id="oc-hero-heading"
                    className="hero-entrance hero-headline font-heading max-w-[17ch] text-[#fcfbf7]"
                    style={{ ["--hero-delay" as string]: "110ms" }}
                  >
                    <span className="block">The German Opportunity Card</span>
                    <em className="hero-headline-italic block mt-1 sm:mt-1.5">
                      Chancenkarte, scored in two minutes.
                    </em>
                  </h1>

                  <p
                    className="hero-entrance mt-6 sm:mt-7 text-[1.02rem] sm:text-[1.15rem] leading-[1.6] text-slate-100/90 max-w-[38ch] sm:max-w-[50ch] prose-pretty"
                    style={{ ["--hero-delay" as string]: "180ms" }}
                  >
                    Live in Germany for up to 12 months while searching for qualified work. Check your fit under the direct skilled-worker route or the official 6-point rubric.
                  </p>

                  <div
                    className="hero-entrance mt-8 sm:mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
                    style={{ ["--hero-delay" as string]: "250ms" }}
                  >
                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-[0.95rem] sm:text-base font-bold text-prussian-blue shadow-[0_12px_28px_-8px_rgba(7,26,43,0.45)] hover:bg-gold-hover cursor-pointer"
                    >
                      Take the Free Points Self-Check
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                    <a
                      href="#oc-overview"
                      className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center rounded-full border border-white/35 bg-white/10 backdrop-blur-sm px-7 py-3 text-[0.95rem] sm:text-base font-semibold text-white hover:bg-white/20"
                    >
                      See how the points work
                    </a>
                  </div>
                </div>
              </section>

              {/* Main Content */}
              <section id="oc-overview" className="py-16 px-5 md:px-12 max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl shadow-[0_16px_44px_-12px_rgba(7,26,43,0.12)] border border-slate-200/90 p-6 sm:p-8 md:p-12 -mt-20 relative z-20">
                  <h2 className="font-heading text-2xl md:text-3xl font-bold text-prussian-blue mb-5">
                    What is the Opportunity Card?
                  </h2>
                  <p className="text-[#435568] mb-10 leading-relaxed text-base sm:text-lg prose-pretty measure">
                    The Opportunity Card (Chancenkarte, §§ 20a &amp; 20b AufenthG)
                    lets qualified professionals from non-EU countries travel to
                    Germany to search for work locally before signing a permanent
                    employment contract.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-8 mb-12">
                    <div className="border-t-2 border-prussian-blue/20 pt-5">
                      <Clock className="text-[#9a740e] mb-3.5" size={24} aria-hidden="true" />
                      <h3 className="font-heading text-lg font-bold text-prussian-blue mb-2">
                        Up to 1 Year to Search
                      </h3>
                      <p className="text-sm leading-relaxed text-[#435568]">
                        Stay in Germany for up to 12 months to find qualified
                        employment.
                      </p>
                    </div>
                    <div className="border-t-2 border-prussian-blue/20 pt-5">
                      <Briefcase className="text-[#9a740e] mb-3.5" size={24} aria-hidden="true" />
                      <h3 className="font-heading text-lg font-bold text-prussian-blue mb-2">
                        Work Part-Time
                      </h3>
                      <p className="text-sm leading-relaxed text-[#435568]">
                        Work up to 20 hours per week to support yourself while
                        job hunting.
                      </p>
                    </div>
                    <div className="border-t-2 border-prussian-blue/20 pt-5">
                      <Star className="text-[#9a740e] mb-3.5" size={24} aria-hidden="true" />
                      <h3 className="font-heading text-lg font-bold text-prussian-blue mb-2">
                        Trial Employment
                      </h3>
                      <p className="text-sm leading-relaxed text-[#435568]">
                        Complete up to two weeks of trial work per prospective
                        employer.
                      </p>
                    </div>
                  </div>

                  <div className="text-center mb-14">
                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="min-h-12 bg-gold text-prussian-blue font-extrabold text-base sm:text-lg py-3.5 px-8 sm:px-10 rounded-full shadow-lg hover:shadow-xl hover:bg-gold-hover transition-all duration-300 cursor-pointer"
                    >
                      Take the Self-Check Quiz
                    </button>
                  </div>

                  <h2 className="font-heading text-2xl md:text-3xl font-bold text-prussian-blue mb-4">
                    How do you qualify?
                  </h2>
                  <p className="text-slate-600 mb-8 leading-relaxed text-base sm:text-lg prose-pretty">
                    Based on Germany's official{" "}
                    <a
                      href={MAKE_IT_IN_GERMANY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-prussian-blue font-semibold underline inline-flex items-center gap-1"
                    >
                      Make it in Germany <ExternalLink size={14} aria-hidden="true" />
                    </a>{" "}
                    guidance, there are two ways to qualify—both require proof of
                    funds (currently about{" "}
                    {formatFact(FINANCIAL_FACTS.opportunityCardMonthly)} /{" "}
                    {formatFact(FINANCIAL_FACTS.opportunityCardYearly)}).
                  </p>

                  <div className="space-y-8">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-11 h-11 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center">
                        <CheckCircle size={22} aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-prussian-blue mb-2">
                          Option 1: Direct Skilled Worker (Full Recognition)
                        </h3>
                        <p className="text-slate-600 leading-relaxed prose-pretty">
                          If you hold a German university degree or vocational
                          training, or a foreign qualification fully recognized in
                          Germany, you bypass the points system and language
                          gateway completely.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-11 h-11 bg-blue-100 text-prussian-blue rounded-full flex items-center justify-center">
                        <GraduationCap size={22} aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-prussian-blue mb-2">
                          Option 2: The 6-Point System (§ 20b AufenthG)
                        </h3>
                        <p className="text-slate-600 leading-relaxed mb-4 prose-pretty">
                          If you hold a foreign university degree or 2-year
                          vocational training recognized in your home country, you
                          must show basic language skills (<strong>German A1</strong>{" "}
                          or <strong>English B2</strong>), proof of funds, and
                          at least <strong>6 points</strong>:
                        </p>

                        <div className="bg-slate-50 p-5 sm:p-6 rounded-xl border border-slate-200">
                          <h4 className="font-bold text-prussian-blue mb-4 text-sm sm:text-base">
                            Official points table:
                          </h4>
                          <ul className="space-y-3 text-sm sm:text-base">
                            {[
                              [
                                "4",
                                "Partial recognition",
                                "notice (Defizitbescheid) or regulated profession permission.",
                              ],
                              [
                                "3",
                                "5+ years experience",
                                "(within last 7 years after qualifying) OR German B2+.",
                              ],
                              [
                                "2",
                                "Age 35 or under",
                                "OR 2+ years experience (last 5 years) OR German B1.",
                              ],
                              [
                                "1",
                                "Age 36–40",
                                "OR German A2, English C1+, shortage occupation, 6+ months legal stay in Germany (last 5 years), or joint eligible spouse application.",
                              ],
                            ].map(([pts, title, desc]) => (
                              <li key={pts} className="flex items-start gap-3">
                                <span className="w-6 h-6 rounded-full bg-prussian-blue text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 font-heading">
                                  {pts}
                                </span>
                                <span className="text-slate-700">
                                  <strong>{title}</strong> {desc}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Bottom CTA */}
              <section className="py-20 px-5 md:px-12 text-center bg-gradient-to-b from-transparent to-blue-50/30">
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-prussian-blue mb-6">
                  Find out if you qualify today.
                </h2>
                <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto prose-pretty">
                  Complete our 2-minute self-check to see if you meet the
                  Opportunity Card criteria—or explore studying at a German
                  university.
                </p>
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="min-h-12 bg-gold text-prussian-blue font-extrabold text-base sm:text-lg py-3.5 px-8 sm:px-10 rounded-full shadow-lg hover:shadow-xl hover:bg-gold-hover transition-all duration-300 cursor-pointer"
                >
                  Check My Eligibility Now
                </button>
              </section>
            </motion.div>
          ) : (
            /* Interactive Points Questionnaire Assessment */
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="pt-28 sm:pt-32 pb-16 px-5 md:px-12 max-w-2xl mx-auto"
            >
              <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 md:p-10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-slate-100">
                  <div
                    className="h-full bg-gold transition-all duration-500"
                    style={{ width: `${(displayStep / totalSteps) * 100}%` }}
                  />
                </div>

                {adminPreviewMode && (
                  <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 flex items-center gap-2">
                    <ShieldAlert size={16} className="shrink-0" aria-hidden="true" />
                    <span>
                      Admin Preview — results are not saved to a candidate profile.
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-600 hover:text-prussian-blue mb-4 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} className="mr-1.5" aria-hidden="true" />
                  {currentStep === 1 ? "Cancel Assessment" : "Back"}
                </button>

                <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-prussian-blue bg-gold-soft border border-gold/40 px-3 py-1 rounded-full">
                    Step {displayStep} of {totalSteps}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    Chancenkarte Self-Check (§§ 20a &amp; 20b)
                  </span>
                </div>

                {/* STEP 1: Pathway & Basic Requirements */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h1
                        ref={quizHeadingRef}
                        tabIndex={-1}
                        className="font-heading text-2xl sm:text-3xl font-extrabold text-prussian-blue mb-2"
                      >
                        Basic Requirements
                      </h1>
                      <p className="text-sm text-slate-600">
                        Start with your qualification status and proof of funds,
                        matching Germany's official self-check.
                      </p>
                    </div>

                    {/* 1. Qualification & Recognition */}
                    <fieldset className="space-y-3">
                      <legend className="block text-sm font-bold text-slate-800">
                        1. What best describes your highest formal qualification?
                      </legend>
                      <p className="text-xs text-slate-600">
                        You can verify German recognition of foreign degrees via{" "}
                        <a
                          href="https://anabin.kmk.org/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-prussian-blue underline font-medium"
                        >
                          anabin
                        </a>{" "}
                        or{" "}
                        <a
                          href="https://www.anerkennung-in-deutschland.de/html/en/index.php"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-prussian-blue underline font-medium"
                        >
                          Anerkennung in Deutschland
                        </a>
                        .
                      </p>
                      <div className="space-y-2.5">
                        {(
                          [
                            {
                              value: "german_or_fully_recognized",
                              title:
                                "German degree/vocational training OR fully recognized foreign qualification",
                              sub: "Direct Skilled Worker route — bypasses the 6-point system.",
                            },
                            {
                              value: "foreign_recognized_home",
                              title:
                                "Foreign university degree OR 2+ year vocational training (recognized in home country)",
                              sub: "Evaluated under the 6-point system (§ 20b AufenthG).",
                            },
                            {
                              value: "none",
                              title: "No formal degree or 2-year vocational qualification yet",
                              sub: "Does not meet the baseline qualification rule.",
                            },
                          ] as Array<{
                            value: QualificationType;
                            title: string;
                            sub: string;
                          }>
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={answers.qualificationType === opt.value}
                            onClick={() => updateAnswer("qualificationType", opt.value)}
                            className={`w-full min-h-11 text-left p-4 rounded-xl border transition-all cursor-pointer ${answers.qualificationType === opt.value
                              ? "bg-prussian-blue text-white border-prussian-blue shadow-md"
                              : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50"
                              }`}
                          >
                            <span className="block text-sm font-bold">{opt.title}</span>
                            <span
                              className={`block text-xs mt-1 ${answers.qualificationType === opt.value
                                ? "text-slate-200"
                                : "text-slate-600"
                                }`}
                            >
                              {opt.sub}
                            </span>
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {/* Language fields (required for points-system pathway) */}
                    {answers.qualificationType === "foreign_recognized_home" && (
                      <div className="space-y-5 pt-4 border-t border-slate-100">
                        <div>
                          <label
                            htmlFor="oc-german-level"
                            className="block text-sm font-bold text-slate-800 mb-1.5"
                          >
                            2. Highest certified German language level (CEFR)
                          </label>
                          <p className="text-xs text-slate-600 mb-2">
                            Only your highest single German level counts. A1 meets
                            the baseline; A2 (+1), B1 (+2), and B2+ (+3) award
                            points.
                          </p>
                          <select
                            id="oc-german-level"
                            value={answers.germanLevel}
                            onChange={(e) =>
                              updateAnswer("germanLevel", e.target.value as GermanLevel)
                            }
                            className="w-full min-h-11 px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-prussian-blue font-medium"
                          >
                            <option value="none">None / Below A1</option>
                            <option value="A1">A1 — Beginner (0 extra pts)</option>
                            <option value="A2">A2 — Elementary (+1 pt)</option>
                            <option value="B1">B1 — Intermediate (+2 pts)</option>
                            <option value="B2_plus">B2 or higher (+3 pts)</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="oc-english-level"
                            className="block text-sm font-bold text-slate-800 mb-1.5"
                          >
                            3. Highest certified English language level (CEFR)
                          </label>
                          <p className="text-xs text-slate-600 mb-2">
                            English B2 meets the baseline requirement; C1+ adds
                            +1 point on top of any German points.
                          </p>
                          <select
                            id="oc-english-level"
                            value={answers.englishLevel}
                            onChange={(e) =>
                              updateAnswer("englishLevel", e.target.value as EnglishLevel)
                            }
                            className="w-full min-h-11 px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-prussian-blue font-medium"
                          >
                            <option value="none">None / Below B2</option>
                            <option value="B2">B2 — Upper-Intermediate (0 extra pts)</option>
                            <option value="C1_plus">C1 or higher — Advanced (+1 pt)</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Financial proof (mandatory for both pathways) */}
                    <fieldset className="space-y-3 pt-4 border-t border-slate-100">
                      <legend className="block text-sm font-bold text-slate-800">
                        {answers.qualificationType === "foreign_recognized_home" ? "4." : "2."}{" "}
                        Can you show proof of financial resources to cover your stay?
                      </legend>
                      <p className="text-xs text-slate-600">
                        Currently about{" "}
                        <strong>
                          {formatFact(FINANCIAL_FACTS.opportunityCardMonthly)}
                        </strong>{" "}
                        ({formatFact(FINANCIAL_FACTS.opportunityCardYearly)} for 12
                        months) via a blocked account (<em>Sperrkonto</em>), formal
                        sponsor declaration of commitment, or qualifying part-time
                        job contract. Confirm the latest amount on Make it in
                        Germany.
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {(["yes", "no"] as const).map((val) => (
                          <button
                            key={val}
                            type="button"
                            aria-pressed={answers.financialReadiness === val}
                            onClick={() => updateAnswer("financialReadiness", val)}
                            className={`min-h-11 py-3 px-5 rounded-xl border text-sm font-bold capitalize transition-all cursor-pointer ${answers.financialReadiness === val
                              ? "bg-prussian-blue text-white border-prussian-blue shadow-md"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                          >
                            {val === "yes" ? "Yes, I can" : "Not yet"}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                )}

                {/* STEP 2: Official § 20b Points System Criteria */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h1
                        ref={quizHeadingRef}
                        tabIndex={-1}
                        className="font-heading text-2xl sm:text-3xl font-extrabold text-prussian-blue mb-2"
                      >
                        Points System Criteria
                      </h1>
                      <p className="text-sm text-slate-600">
                        Answer these § 20b AufenthG criteria to calculate your
                        score toward the 6-point minimum.
                      </p>
                    </div>

                    {/* Partial recognition */}
                    <fieldset className="space-y-3">
                      <legend className="block text-sm font-bold text-slate-800">
                        1. Do you hold a partial recognition notice (<em>Defizitbescheid</em>)
                        or permission to practice a regulated profession in Germany? (+4 pts)
                      </legend>
                      <div className="grid grid-cols-2 gap-3">
                        {(["yes", "no"] as const).map((val) => (
                          <button
                            key={val}
                            type="button"
                            aria-pressed={answers.partialRecognition === val}
                            onClick={() => updateAnswer("partialRecognition", val)}
                            className={`min-h-11 py-3 px-5 rounded-xl border text-sm font-bold capitalize transition-all cursor-pointer ${answers.partialRecognition === val
                              ? "bg-prussian-blue text-white border-prussian-blue shadow-md"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {/* Work experience */}
                    <div>
                      <label
                        htmlFor="oc-experience"
                        className="block text-sm font-bold text-slate-800 mb-1.5"
                      >
                        2. Post-qualification work experience in your field
                      </label>
                      <p className="text-xs text-slate-600 mb-2">
                        Only experience gained <em>after</em> completing your
                        degree/vocational qualification counts (highest tier only).
                      </p>
                      <select
                        id="oc-experience"
                        value={answers.experience}
                        onChange={(e) =>
                          updateAnswer("experience", e.target.value as WorkExperience)
                        }
                        className="w-full min-h-11 px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-prussian-blue font-medium"
                      >
                        <option value="under2">Less than 2 years (0 pts)</option>
                        <option value="2to4_in_5">
                          2 to 4 years within the last 5 years (+2 pts)
                        </option>
                        <option value="5plus_in_7">
                          5+ years within the last 7 years (+3 pts)
                        </option>
                      </select>
                    </div>

                    {/* Age */}
                    <fieldset className="space-y-3">
                      <legend className="block text-sm font-bold text-slate-800">
                        3. What will your age be when you apply?
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(
                          [
                            { value: "35_or_under", label: "35 or younger (+2)" },
                            { value: "36_to_40", label: "36 to 40 (+1)" },
                            { value: "over_40", label: "Over 40 (0)" },
                          ] as Array<{ value: AgeBracket; label: string }>
                        ).map((item) => (
                          <button
                            key={item.value}
                            type="button"
                            aria-pressed={answers.age === item.value}
                            onClick={() => updateAnswer("age", item.value)}
                            className={`min-h-11 py-3 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${answers.age === item.value
                              ? "bg-prussian-blue text-white border-prussian-blue shadow-md"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {/* Shortage occupation */}
                    <fieldset className="space-y-3">
                      <legend className="block text-sm font-bold text-slate-800">
                        4. Is your qualification in a designated shortage occupation (<em>Engpassberuf</em>)? (+1 pt)
                      </legend>
                      <p className="text-xs text-slate-600">
                        Examples include IT/software, engineering, healthcare,
                        nursing, medicine, mathematics, natural sciences, and
                        skilled trades.
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {(["yes", "no"] as const).map((val) => (
                          <button
                            key={val}
                            type="button"
                            aria-pressed={answers.shortageOccupation === val}
                            onClick={() => updateAnswer("shortageOccupation", val)}
                            className={`min-h-11 py-3 px-5 rounded-xl border text-sm font-bold capitalize transition-all cursor-pointer ${answers.shortageOccupation === val
                              ? "bg-prussian-blue text-white border-prussian-blue shadow-md"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {/* Previous stay */}
                    <fieldset className="space-y-3">
                      <legend className="block text-sm font-bold text-slate-800">
                        5. Have you legally lived in Germany for at least 6 consecutive months within the last 5 years? (+1 pt)
                      </legend>
                      <p className="text-xs text-slate-600">
                        E.g., study, language course, or work. Tourist/visitor
                        stays do not count.
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {(["yes", "no"] as const).map((val) => (
                          <button
                            key={val}
                            type="button"
                            aria-pressed={answers.germanyStay === val}
                            onClick={() => updateAnswer("germanyStay", val)}
                            className={`min-h-11 py-3 px-5 rounded-xl border text-sm font-bold capitalize transition-all cursor-pointer ${answers.germanyStay === val
                              ? "bg-prussian-blue text-white border-prussian-blue shadow-md"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {/* Joint spouse/partner application */}
                    <fieldset className="space-y-3">
                      <legend className="block text-sm font-bold text-slate-800">
                        6. Are you applying together with a spouse or registered partner who also meets the Opportunity Card basic requirements? (+1 pt)
                      </legend>
                      <div className="grid grid-cols-2 gap-3">
                        {(["yes", "no"] as const).map((val) => (
                          <button
                            key={val}
                            type="button"
                            aria-pressed={answers.spouseApplying === val}
                            onClick={() => updateAnswer("spouseApplying", val)}
                            className={`min-h-11 py-3 px-5 rounded-xl border text-sm font-bold capitalize transition-all cursor-pointer ${answers.spouseApplying === val
                              ? "bg-prussian-blue text-white border-prussian-blue shadow-md"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                )}

                {/* STEP 3: Gate for Guests / Full Results for Signed-In Users & Admin Preview */}
                {currentStep === 3 && quizResult && (
                  <div className="space-y-6">
                    {!currentUser && !adminPreviewMode ? (
                      /* GUEST SIGN-UP GATE — numeric score & breakdown intentionally withheld */
                      <>
                        <div className="text-center">
                          <div className="w-16 h-16 bg-gold/15 text-prussian-blue rounded-full flex items-center justify-center mx-auto mb-4 border border-gold/40">
                            <Lock size={28} aria-hidden="true" />
                          </div>
                          <h1
                            ref={quizHeadingRef}
                            tabIndex={-1}
                            className="font-heading text-2xl sm:text-3xl font-extrabold text-prussian-blue mb-2"
                          >
                            Your Eligibility Check Is Ready
                          </h1>
                          <p className="text-sm text-slate-600 max-w-md mx-auto prose-pretty">
                            We have calculated your Opportunity Card score using
                            Germany's official §§ 20a &amp; 20b criteria. Create a
                            free account to unlock and save your score report on
                            your private dashboard.
                          </p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 p-5 sm:p-6 rounded-2xl space-y-4">
                          <div className="flex gap-3 text-slate-700 text-xs sm:text-sm">
                            <User size={18} className="shrink-0 text-prussian-blue mt-0.5" aria-hidden="true" />
                            <p>
                              <strong>Saved automatically:</strong> Your answers
                              are stored temporarily in this browser and will be
                              linked to your private dashboard as soon as you
                              sign up or log in.
                            </p>
                          </div>
                          <div className="flex gap-3 text-slate-700 text-xs sm:text-sm border-t border-slate-200 pt-3">
                            <Mail size={18} className="shrink-0 text-prussian-blue mt-0.5" aria-hidden="true" />
                            <p>
                              <strong>Email verification:</strong> Email/password
                              accounts require clicking the verification link we
                              send before viewing the dashboard. Google Sign-In
                              opens your dashboard immediately.
                            </p>
                          </div>

                          <div className="space-y-3 pt-2">
                            <button
                              type="button"
                              onClick={() => handleGuestAuthRedirect("signup")}
                              className="w-full min-h-12 bg-gold text-prussian-blue font-bold py-3.5 px-6 rounded-xl hover:bg-gold-hover shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              Create Free Account to View Your Score{" "}
                              <ArrowRight size={18} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGuestAuthRedirect("login")}
                              className="w-full min-h-11 bg-white border border-slate-300 text-slate-800 font-bold py-3 px-6 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                            >
                              Sign In to View Your Score
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      /* SIGNED-IN CANDIDATE (or Admin Preview): Show full score, breakdown & missing items */
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h1
                              ref={quizHeadingRef}
                              tabIndex={-1}
                              className="font-heading text-2xl sm:text-3xl font-extrabold text-prussian-blue mb-1"
                            >
                              Your Opportunity Card Result
                            </h1>
                            <p className="text-sm text-slate-600">
                              {badge?.pathwayLabel}
                            </p>
                          </div>
                          {badge && (
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-bold ${toneClasses[badge.tone]}`}
                            >
                              {badge.label}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-center">
                            <p className="font-heading text-3xl font-extrabold text-prussian-blue">
                              {badge?.scoreLabel}
                            </p>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mt-1">
                              {quizResult.pathway === "direct_skilled_worker"
                                ? "Qualification Route"
                                : "Points Score"}
                            </p>
                          </div>
                          <div className="sm:col-span-2 bg-slate-50 p-5 rounded-xl border border-slate-200 flex items-center">
                            <p className="text-sm text-slate-700 leading-relaxed">
                              {quizResult.summary}
                            </p>
                          </div>
                        </div>

                        {quizResult.breakdown.length > 0 && (
                          <div className="border-t border-slate-100 pt-5">
                            <h2 className="font-bold text-sm text-slate-800 mb-3">
                              Points &amp; Criteria Breakdown
                            </h2>
                            <ul className="space-y-2">
                              {quizResult.breakdown.map((item, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2.5 text-sm text-slate-700"
                                >
                                  <CheckCircle
                                    size={16}
                                    className="text-emerald-600 shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {quizResult.missingRequirements.length > 0 && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2">
                            <h2 className="font-bold text-sm text-amber-900">
                              What You Still Need
                            </h2>
                            <ul className="space-y-1.5 text-sm text-amber-900 list-disc pl-5">
                              {quizResult.missingRequirements.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {currentUser && !isAdmin && (
                          <div className="text-xs font-medium text-slate-600">
                            {savingState === "saving" && "Saving score to your dashboard..."}
                            {savingState === "saved" && "Saved to your private Move2Deutschland dashboard."}
                            {savingState === "error" && (
                              <button
                                type="button"
                                onClick={() =>
                                  saveCandidateRecord(
                                    currentUser,
                                    buildOpportunityCardRecord(answers, quizResult),
                                  )
                                }
                                className="text-red-700 font-bold underline cursor-pointer"
                              >
                                Save failed — click to retry
                              </button>
                            )}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                          <Link
                            to={isAdmin ? "/admin" : "/dashboard"}
                            className="flex-1 min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 font-bold text-prussian-blue hover:bg-gold-hover shadow-md transition-colors"
                          >
                            {isAdmin
                              ? "Back to Admin Panel"
                              : "View Saved Score on Dashboard"}
                            <ArrowRight size={18} aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={handleResetQuiz}
                            className="min-h-12 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <RotateCcw size={16} aria-hidden="true" />
                            Retake
                          </button>
                        </div>

                        <p className="text-xs text-slate-500 pt-2">
                          This self-check is guidance only and does not guarantee
                          visa approval. Official rules:{" "}
                          <a
                            href={MAKE_IT_IN_GERMANY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline text-prussian-blue font-medium"
                          >
                            Make it in Germany
                          </a>
                          .
                        </p>
                      </>
                    )}
                  </div>
                )}

                {stepError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
                  >
                    <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{stepError}</span>
                  </div>
                )}

                {currentStep < 3 && (
                  <div className="flex justify-end items-center mt-8 pt-6 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="min-h-11 bg-prussian-blue text-white font-bold py-3 px-6 rounded-xl hover:bg-prussian-blue-light shadow-md transition-all flex items-center gap-1.5 cursor-pointer text-sm"
                    >
                      Continue <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
