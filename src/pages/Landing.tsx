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
    <div className="min-h-screen bg-white font-sans text-slate-900">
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
          <div className="container-page pt-36 pb-20 sm:pt-40 sm:pb-24 md:pt-44 md:pb-28">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold tracking-wide text-gold-soft mb-5 sm:mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              <span>Nigeria &amp; Africa to Germany</span>
            </div>
            <h1 id="hero-heading" className="font-heading text-display font-bold max-w-3xl text-white">
              Find your route to Germany, <span className="text-gold">with clear costs and next steps</span>
            </h1>
            <p className="mt-4 sm:mt-5 text-[1rem] sm:text-lg leading-relaxed text-slate-200 max-w-[36ch] sm:max-w-[52ch] prose-pretty">
              Explore German universities or the Opportunity Card—with transparent costs and step-by-step guidance.
            </p>
            <div className="mt-8 sm:mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#find-route"
                onClick={goTo("find-route")}
                className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-[0.95rem] sm:text-base font-bold text-prussian-blue shadow-[0_12px_28px_-6px_rgba(212,175,55,0.45)] hover:bg-gold-hover transition-colors"
              >
                Find my route <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a
                href="#pathways"
                onClick={goTo("pathways", false)}
                className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center rounded-full border border-white/35 bg-white/10 backdrop-blur-sm px-7 py-3 text-[0.95rem] sm:text-base font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Explore pathways
              </a>
            </div>
            <div className="mt-9 sm:mt-12 border-t border-white/15 pt-5">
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

        {/* 2. Pathway choice */}
        <section id="pathways" aria-labelledby="pathways-heading" className="section-y bg-white">
          <div className="container-page">
            <p className="text-xs font-bold uppercase tracking-widest text-prussian-blue/70 mb-2">
              Two clear pathways
            </p>
            <h2 id="pathways-heading" className="font-heading text-h2 font-bold text-prussian-blue mb-6 sm:mb-8">
              Choose your pathway
            </h2>
            <div className="grid gap-5 sm:gap-6 md:grid-cols-2">
              <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm transition-shadow hover:shadow-md">
                <GraduationCap className="text-prussian-blue" size={32} aria-hidden="true" />
                <h3 className="font-heading text-h3 font-bold text-prussian-blue mt-3">Study in Germany</h3>
                <p className="mt-2 text-slate-700 measure">
                  For Bachelor's, Master's and doctoral applicants. Many public universities charge no tuition, but some
                  states and programmes do, and you must show proof of funds.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => startRoute("study")}
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-prussian-blue px-6 py-3 font-bold text-white hover:bg-prussian-blue-light"
                  >
                    Check my study fit
                  </button>
                  <Link to="/programs" className="inline-flex min-h-11 items-center justify-center rounded-full px-4 py-3 font-semibold text-prussian-blue underline">
                    Read about study
                  </Link>
                </div>
              </article>

              <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm transition-shadow hover:shadow-md">
                <Briefcase className="text-prussian-blue" size={32} aria-hidden="true" />
                <h3 className="font-heading text-h3 font-bold text-prussian-blue mt-3">Work / Opportunity Card</h3>
                <p className="mt-2 text-slate-700 measure">
                  For skilled professionals. The Opportunity Card lets qualified people look for work in Germany, using a
                  points system and proof of funds.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => startRoute("work")}
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-prussian-blue px-6 py-3 font-bold text-white hover:bg-prussian-blue-light"
                  >
                    Check my work fit
                  </button>
                  <Link to="/opportunity-card" className="inline-flex min-h-11 items-center justify-center rounded-full px-4 py-3 font-semibold text-prussian-blue underline">
                    Opportunity Card details
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Assessment, integrated into the journey */}
        <section aria-labelledby="find-route" className="section-y bg-slate-50">
          <div className="container-page max-w-3xl">
            <h2 id="find-route" tabIndex={-1} className="font-heading text-h2 font-bold text-prussian-blue">
              Find my route
            </h2>
            <p className="mt-2 mb-6 text-slate-700 measure">
              Answer a few questions about your goal and background. You will get a suggested route, what may be missing and
              your next steps. It takes about two minutes and needs no account.
            </p>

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
                    className="min-h-11 rounded-full bg-prussian-blue px-5 text-sm font-bold text-white"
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
                    className="min-h-11 rounded-full px-4 text-sm font-semibold text-slate-800 underline"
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
        </section>

        {/* 3. How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="section-y bg-white">
          <div className="container-page">
            <h2 id="how-heading" className="font-heading text-h2 font-bold text-prussian-blue mb-8">
              How it works
            </h2>
            <ol className="grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center gap-3 text-prussian-blue">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-prussian-blue text-sm font-bold text-white" aria-hidden="true">
                      {i + 1}
                    </span>
                    <s.icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-heading mt-3 text-lg font-bold text-prussian-blue">{s.title}</h3>
                  <p className="mt-1 text-sm text-slate-700">{s.text}</p>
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
            <div className="rounded-3xl bg-gradient-premium p-8 sm:p-10 lg:p-12 text-white shadow-lg relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"
              />
              <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-3.5 py-1 text-xs font-semibold text-gold-soft mb-4">
                    <ShieldCheck size={14} className="text-gold" aria-hidden="true" />
                    <span>Dual Partnership Program · Buytripsnow OÜ</span>
                  </div>
                  <h2
                    id="partner-band-heading"
                    className="font-heading text-h2 font-bold text-white"
                  >
                    Partner With Move2Deutschland
                  </h2>
                  <p className="mt-3 text-slate-100 measure text-sm sm:text-base leading-relaxed">
                    We collaborate with both independent education and career advisors
                    and European institutions building compliant Africa-to-Germany
                    pathways—backed by transparent rules, 90-day digital attribution,
                    and strict ethical recruitment safeguards.
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <Link
                      to="/partners"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm sm:text-base font-bold text-prussian-blue hover:bg-gold-hover transition-colors"
                    >
                      Explore Partnership Program{" "}
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link
                      to="/auth?mode=login&redirect=/partner/dashboard"
                      className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                    >
                      Partner Portal Login
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                    <div className="flex items-center gap-2.5 text-gold-soft font-bold text-sm">
                      <Handshake size={18} className="text-gold" aria-hidden="true" />
                      Independent Consultants &amp; Referral Agents
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                      Tiered net-revenue commissions (10%–15%), unique{" "}
                      <span className="font-mono text-gold-soft">?ref=</span> link, and
                      live Partner Dashboard tracking.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                    <div className="flex items-center gap-2.5 text-gold-soft font-bold text-sm">
                      <Building2 size={18} className="text-gold" aria-hidden="true" />
                      Companies, Hospitals, Universities &amp; Recruiters
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                      B2B readiness cohorts aligned with the WHO 2023 Safeguards List,
                      ILO Employer-Pays Principle, and Opportunity Card §§ 20a/20b.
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
        <section aria-labelledby="final-cta" className="section-y bg-prussian-blue text-white">
          <div className="container-page text-center">
            <h2 id="final-cta" className="font-heading text-h2 font-bold">
              Ready to see where you stand?
            </h2>
            <p className="mx-auto mt-3 text-slate-100 measure">Check your route first. Create an account only when you want to save and continue an application.</p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#find-route"
                onClick={goTo("find-route")}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-8 py-3 font-bold text-prussian-blue hover:bg-gold-hover sm:w-auto"
              >
                Find my route
              </a>
              <Link
                to={authUrl({ mode: "signup", redirect: "/dashboard" })}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-white px-8 py-3 font-bold text-white hover:bg-white/10 sm:w-auto"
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
