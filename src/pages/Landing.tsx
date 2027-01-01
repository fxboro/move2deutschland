import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Briefcase, ArrowRight, Compass, Calculator, ListChecks, FileCheck2, Pause, Play, Handshake, Building2, ShieldCheck } from "lucide-react";
import LeadQuestionnaire from "../components/LeadQuestionnaire";
import FAQ, { faqs } from "../components/FAQ";
import { useSeo, buildFaqJsonLd } from "../utils/seo";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SocialProof from "../components/SocialProof";
import PartnerMarquee from "../components/PartnerMarquee";
import TestimonialCarousel from "../components/TestimonialCarousel";
import CostsSupport from "../components/CostsSupport";
import { Goal, clearProgress, hasResumableProgress } from "../utils/assessment";
import { authUrl, scrollToId } from "../utils/navigation";
import { captureReferralFromUrl } from "../services/partnerService";

const steps = [
  { icon: Compass, title: "Find your route", text: "Answer a few questions to see whether study or the Opportunity Card fits you. No account needed." },
  { icon: Calculator, title: "See the costs", text: "Understand service fees, university charges, living costs and proof of funds, kept separate." },
  { icon: ListChecks, title: "Get your next steps", text: "Receive a plain-language list of what is in place and what is missing." },
  { icon: FileCheck2, title: "Prepare and apply", text: "Request a quote if you want help preparing documents. Universities and authorities make the final decisions." },
];

export default function Landing() {
  const [resume, setResume] = useState(false);
  const [presetGoal, setPresetGoal] = useState<Goal | undefined>(undefined);
  const [quizKey, setQuizKey] = useState(0);
  const [isHeroMotionPaused, setIsHeroMotionPaused] = useState(false);

  useSeo({
    title: "Move2Deutschland | Relocate, Study & Build a Career in Germany & Europe from Africa",
    description:
      "Relocation advisory helping applicants from Nigeria and across Africa study at German universities or build a career in Germany and Europe via the Opportunity Card (Chancenkarte). Check your fit, review transparent costs, and see official sources.",
    path: "/",
    keywords: [
      "relocate to Germany from Africa",
      "move to Europe from Nigeria",
      "career in Germany from Africa",
      "career in Europe for Africans",
      "study in Germany from Nigeria",
      "German Opportunity Card",
      "Chancenkarte",
      "skilled worker visa Germany",
      "Sperrkonto blocked account",
      "Move2Deutschland",
    ],
    jsonLd: buildFaqJsonLd(faqs),
  });

  useEffect(() => {
    setResume(hasResumableProgress());
    captureReferralFromUrl(window.location.search);
  }, []);

  const startRoute = (goal: Goal) => {
    clearProgress();
    setResume(false);
    setPresetGoal(goal);
    setQuizKey((k) => k + 1);
    requestAnimationFrame(() => scrollToId("find-route", { focus: true }));
  };

  const goTo = (id: string, focus = true) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id, { focus });
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-[#0b1f33]">
      <div className="m2d-scroll-progress" aria-hidden="true" />
      <Navbar />

      <main id="main-content" tabIndex={-1}>
        {/* 1. Value proposition */}
        <section
          aria-labelledby="hero-heading"
          data-motion-paused={isHeroMotionPaused ? "true" : undefined}
          className="relative isolate flex min-h-[min(92dvh,54rem)] sm:min-h-[min(88dvh,54rem)] flex-col justify-center overflow-hidden overflow-clip bg-prussian-blue text-white"
        >
          {/*
            Hero image is the LCP candidate, so it is a real <img> (discoverable by the
            preload scanner) with fetchpriority="high" rather than a CSS background.
            Modern formats first; the browser picks the first type it supports.
          */}
          <picture className="hero-motion-layer absolute inset-0 -z-20">
            <source
              type="image/avif"
              srcSet="/images/hero/hero-640.avif 640w, /images/hero/hero-1024.avif 1024w"
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet="/images/hero/hero-640.webp 640w, /images/hero/hero-1024.webp 1024w"
              sizes="100vw"
            />
            <img
              src="/images/hero/hero-1024.jpg"
              srcSet="/images/hero/hero-640.jpg 640w, /images/hero/hero-1024.jpg 1024w"
              sizes="100vw"
              alt=""
              width={1024}
              height={1024}
              fetchPriority="high"
              className="hero-motion-img h-full w-full object-cover object-[center_45%]"
            />
          </picture>
          {/*
            Scrim instead of fading the whole photo: strong navy behind the text,
            clearing towards the right / top so the city and students stay visible.
          */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-prussian-blue/55 via-prussian-blue/75 via-45% to-prussian-blue/95 md:bg-gradient-to-r md:from-prussian-blue/95 md:via-prussian-blue/75 md:via-55% md:to-prussian-blue/15"
          />
          <div
            aria-hidden="true"
            className="m2d-grain absolute inset-0 -z-10 pointer-events-none"
          />
          <div className="container-page pt-36 pb-20 sm:pt-40 sm:pb-24 md:pt-44 md:pb-28">
            <p
              className="hero-entrance inline-flex items-center gap-3 text-xs sm:text-[0.8125rem] font-medium tracking-[0.14em] uppercase text-[#f3dfa0]/95 mb-6 sm:mb-7"
              style={{ ["--hero-delay" as string]: "40ms" }}
            >
              <span className="hero-eyebrow-rule" aria-hidden="true" />
              <span>Germany Study &amp; Work Advisory</span>
            </p>
            <h1
              id="hero-heading"
              className="hero-entrance hero-headline font-heading max-w-[15ch] text-[#fcfbf7]"
              style={{ ["--hero-delay" as string]: "110ms" }}
            >
              <span className="block">Know your route to Germany</span>
              <em className="hero-headline-italic block mt-1 sm:mt-1.5">
                before you spend a euro.
              </em>
            </h1>
            <p
              className="hero-entrance mt-6 sm:mt-7 text-[1.02rem] sm:text-[1.15rem] leading-[1.6] text-slate-100/90 max-w-[38ch] sm:max-w-[48ch] prose-pretty"
              style={{ ["--hero-delay" as string]: "180ms" }}
            >
              Compare university study and the Opportunity Card for your background, with separate cost breakdowns and clear next steps.
            </p>
            <div
              className="hero-entrance mt-8 sm:mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ ["--hero-delay" as string]: "250ms" }}
            >
              <a
                href="#find-route"
                onClick={goTo("find-route")}
                className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-[0.95rem] sm:text-base font-bold text-prussian-blue shadow-[0_12px_28px_-8px_rgba(7,26,43,0.45)] hover:bg-gold-hover"
              >
                Find my route <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a
                href="#pathways"
                onClick={goTo("pathways", false)}
                className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center rounded-full border border-white/35 bg-white/10 backdrop-blur-sm px-7 py-3 text-[0.95rem] sm:text-base font-semibold text-white hover:bg-white/20"
              >
                Explore pathways
              </a>
            </div>
            <div className="mt-10 sm:mt-12 border-t border-white/15 pt-5">
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-1 sm:gap-x-8 list-none p-0 text-sm">
                {[
                  ["Which route fits me?", "find-route"],
                  ["What will it cost?", "costs"],
                  ["What happens next?", "how-it-works"],
                ].map(([label, id]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={goTo(id, false)}
                      className="inline-flex min-h-11 items-center gap-1.5 font-medium text-slate-200 hover:text-gold-bright transition-colors"
                    >
                      <span>{label}</span>
                      <ArrowRight size={14} className="text-gold/80" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsHeroMotionPaused((paused) => !paused)}
            aria-label={isHeroMotionPaused ? "Play background motion" : "Pause background motion"}
            className="hero-motion-toggle absolute bottom-4 right-4 z-20 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/30 bg-prussian-blue/80 px-3.5 py-2 text-xs font-semibold text-white hover:bg-prussian-blue cursor-pointer"
          >
            {isHeroMotionPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            <span className="hidden sm:inline">{isHeroMotionPaused ? "Play motion" : "Pause motion"}</span>
          </button>
        </section>

        {/* 2. Asymmetric Editorial Split: Pathway choice */}
        <section id="pathways" aria-labelledby="pathways-heading" className="section-y bg-white border-b border-slate-200/80">
          <div className="container-page">
            <div className="max-w-2xl mb-8 sm:mb-10">
              <h2 id="pathways-heading" className="font-heading text-h2 font-bold text-prussian-blue">
                Two legal routes, side by side
              </h2>
              <p className="mt-3 text-[#435568] measure">
                Start with the route that matches your current qualification and goal.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-12 items-stretch">
              <article className="m2d-scroll-reveal lg:col-span-6 flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-4 border-t-prussian-blue bg-[#f7f6f2] p-7 sm:p-9">
                <div>
                  <GraduationCap className="text-prussian-blue" size={30} aria-hidden="true" />
                  <h3 className="font-heading text-h3 font-bold text-prussian-blue mt-4">
                    Study at a German university
                  </h3>
                  <p className="mt-3 text-[#435568] measure leading-relaxed">
                    Built for Bachelor's, Master's, and doctoral applicants. Many public universities charge no tuition,
                    though some federal states and programmes do, and visa applicants must show proof of living funds.
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-slate-300/70 pt-5 text-sm text-[#0b1f33] list-none p-0">
                    <li>Public and English-taught degree programme shortlisting</li>
                    <li>Nigerian 5.0, 4.0, and percentage scale guidance</li>
                    <li>Separate semester contribution and blocked-account planning</li>
                  </ul>
                </div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => startRoute("study")}
                    className="m2d-pressable inline-flex min-h-11 items-center justify-center rounded-full bg-prussian-blue px-6 py-3 font-bold text-white hover:bg-prussian-blue-light cursor-pointer"
                  >
                    Check my study fit
                  </button>
                  <Link
                    to="/programs"
                    className="inline-flex min-h-11 items-center justify-center rounded-full px-4 py-3 font-semibold text-prussian-blue underline hover:text-prussian-blue-light"
                  >
                    Read about study
                  </Link>
                </div>
              </article>

              <article className="m2d-scroll-reveal lg:col-span-6 relative overflow-hidden flex flex-col justify-between rounded-2xl border border-[#071a2b] bg-[#071a2b] p-7 sm:p-9 text-white">
                <div aria-hidden="true" className="m2d-grain absolute inset-0 pointer-events-none" />
                <div className="relative z-10">
                  <Briefcase className="text-gold" size={30} aria-hidden="true" />
                  <h3 className="font-heading text-h3 font-bold text-white mt-4">
                    Work via the Opportunity Card
                  </h3>
                  <p className="mt-3 text-slate-200 measure leading-relaxed">
                    Designed for skilled professionals entering Germany under §§ 20a and 20b AufenthG to search for
                    qualified work locally for up to 12 months before signing a permanent contract.
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-white/15 pt-5 text-sm text-slate-100 list-none p-0">
                    <li>Direct Skilled Worker path for fully recognized qualifications</li>
                    <li>Official 6-point rubric covering language, age, and experience</li>
                    <li>anabin and Anerkennung in Deutschland recognition links</li>
                  </ul>
                </div>
                <div className="relative z-10 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => startRoute("work")}
                    className="m2d-pressable inline-flex min-h-11 items-center justify-center rounded-full bg-gold px-6 py-3 font-bold text-prussian-blue hover:bg-gold-hover cursor-pointer"
                  >
                    Check my work fit
                  </button>
                  <Link
                    to="/opportunity-card"
                    className="inline-flex min-h-11 items-center justify-center rounded-full px-4 py-3 font-semibold text-gold-soft underline hover:text-gold-bright"
                  >
                    Opportunity Card details
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 3. Engineered Peak: Interactive route diagnostic */}
        <section aria-labelledby="find-route" className="section-y bg-[#f7f6f2]">
          <div className="container-page">
            <div className="grid gap-10 lg:grid-cols-12 items-start">
              <div className="lg:col-span-4 lg:sticky lg:top-28">
                <h2 id="find-route" tabIndex={-1} className="font-heading text-h2 font-bold text-prussian-blue">
                  Find your route in two minutes
                </h2>
                <p className="mt-3 text-[#435568] measure leading-relaxed">
                  Answer a few questions about your goal and background. You receive a suggested route, missing
                  requirements, and clear next steps without creating an account.
                </p>
                <dl className="mt-6 space-y-3 border-t border-slate-300/80 pt-5 text-sm">
                  <div className="flex justify-between gap-4 border-b border-slate-200/80 pb-3">
                    <dt className="text-[#435568]">Account required</dt>
                    <dd className="font-semibold text-prussian-blue">None</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-slate-200/80 pb-3">
                    <dt className="text-[#435568]">Data storage</dt>
                    <dd className="font-semibold text-prussian-blue">This browser only</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#435568]">Time to complete</dt>
                    <dd className="font-semibold text-prussian-blue tabular-nums">About 2 minutes</dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-8">
                {resume && (
                  <div role="region" aria-label="Resume your route check" className="mb-6 flex flex-col gap-3 rounded-xl border border-gold bg-gold-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-medium text-slate-900">You have an unfinished route check saved in this browser.</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setResume(false);
                          requestAnimationFrame(() => scrollToId("find-route", { focus: true }));
                        }}
                        className="m2d-pressable min-h-11 rounded-full bg-prussian-blue px-5 text-sm font-bold text-white cursor-pointer"
                      >
                        Continue
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearProgress();
                          setResume(false);
                          setPresetGoal(undefined);
                          setQuizKey((k) => k + 1);
                        }}
                        className="min-h-11 rounded-full px-4 text-sm font-semibold text-slate-800 underline cursor-pointer"
                      >
                        Start over
                      </button>
                    </div>
                  </div>
                )}

                <div key={quizKey}>
                  <LeadQuestionnaire presetGoal={presetGoal} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Architectural horizontal sequence: How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="section-y bg-white border-y border-slate-200/80">
          <div className="container-page">
            <h2 id="how-heading" className="font-heading text-h2 font-bold text-prussian-blue mb-10">
              How it works
            </h2>
            <ol className="grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="m2d-scroll-reveal border-t-2 border-prussian-blue/20 pt-5">
                  <div className="flex items-center justify-between text-prussian-blue">
                    <span className="font-heading text-2xl font-bold tabular-nums text-[#9a740e]" aria-hidden="true">
                      0{i + 1}
                    </span>
                    <s.icon size={20} className="text-prussian-blue/70" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading mt-4 text-lg font-bold text-prussian-blue">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#435568]">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Costs and support */}
        <CostsSupport />

        {/* 5. Verified evidence (renders only approved content) */}
        <SocialProof />
        <PartnerMarquee />
        <TestimonialCarousel />

        {/* 5b. Strategic Partnership Band */}
        <section
          aria-labelledby="partner-band-heading"
          className="section-y bg-white border-t border-slate-200/80"
        >
          <div className="container-page">
            <div className="relative overflow-hidden rounded-3xl bg-[#071a2b] p-8 sm:p-10 lg:p-14 text-white">
              <div
                aria-hidden="true"
                className="m2d-grain absolute inset-0 pointer-events-none"
              />
              <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6">
                  <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-gold-soft mb-4">
                    <ShieldCheck size={15} className="text-gold" aria-hidden="true" />
                    <span>Partner program operated by Buytripsnow OÜ</span>
                  </p>
                  <h2
                    id="partner-band-heading"
                    className="font-heading text-h2 font-bold text-white"
                  >
                    Partner with Move2Deutschland
                  </h2>
                  <p className="mt-4 text-slate-200 measure text-sm sm:text-base leading-relaxed">
                    We work with independent education and career advisors alongside European
                    institutions building compliant Africa-to-Germany pipelines, backed by
                    written terms, 90-day digital attribution, and strict ethical recruitment rules.
                  </p>
                  <div className="mt-7 flex flex-col sm:flex-row gap-3">
                    <Link
                      to="/partners"
                      className="m2d-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm sm:text-base font-bold text-prussian-blue hover:bg-gold-hover"
                    >
                      Explore Partnership Program{" "}
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link
                      to="/auth?mode=login&redirect=/partner/dashboard"
                      className="m2d-pressable inline-flex min-h-12 items-center justify-center rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
                    >
                      Partner Portal Login
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 divide-y divide-white/15 border-t border-white/15 lg:border-t-0 lg:border-l lg:border-white/15 lg:pl-10">
                  <div className="py-5 lg:pt-2">
                    <div className="flex items-center gap-2.5 text-gold-soft font-bold text-base">
                      <Handshake size={18} className="text-gold shrink-0" aria-hidden="true" />
                      <span>Independent Consultants &amp; Referral Agents</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                      Tiered net-revenue commissions (10% to 15%), unique{" "}
                      <span className="font-mono text-gold-soft">?ref=</span> attribution link,
                      and live pipeline tracking in your own dashboard.
                    </p>
                  </div>
                  <div className="py-5 lg:pb-2">
                    <div className="flex items-center gap-2.5 text-gold-soft font-bold text-base">
                      <Building2 size={18} className="text-gold shrink-0" aria-hidden="true" />
                      <span>Companies, Hospitals, Universities &amp; Recruiters</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                      Cohort readiness aligned with the WHO 2023 Safeguards List, the ILO
                      Employer-Pays Principle, and Opportunity Card §§ 20a/20b rules.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ */}
        <FAQ />

        {/* 7. Final CTA */}
        <section aria-labelledby="final-cta" className="relative overflow-hidden section-y bg-[#071a2b] text-white">
          <div aria-hidden="true" className="m2d-grain absolute inset-0 pointer-events-none" />
          <div className="container-page relative z-10 text-center">
            <h2 id="final-cta" className="font-heading text-h2 font-bold">
              Ready to see where you stand?
            </h2>
            <p className="mx-auto mt-3 text-slate-200 measure">
              Check your route first. Create an account only when you want to save and continue an application.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#find-route"
                onClick={goTo("find-route")}
                className="m2d-pressable inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-8 py-3 font-bold text-prussian-blue hover:bg-gold-hover sm:w-auto"
              >
                Find my route
              </a>
              <Link
                to={authUrl({ mode: "signup", redirect: "/dashboard" })}
                className="m2d-pressable inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/50 px-8 py-3 font-bold text-white hover:bg-white/10 sm:w-auto"
              >
                Start application
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
