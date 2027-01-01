import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Handshake,
  Building2,
  Users,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Download,
  FileText,
  Globe,
  HeartPulse,
  GraduationCap,
  Briefcase,
  Scale,
  Landmark,
  AlertCircle,
  Clock,
  Link2,
  Mail,
  BadgeCheck,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  useSeo,
  buildBreadcrumbJsonLd,
  SITE_URL,
} from "../utils/seo";
import { supabase } from "../lib/supabase";
import {
  submitPartnerApplication,
  type PartnerType,
  type OrganizationType,
  type ReferralRoute,
} from "../services/partnerService";
import { CONTACT } from "../content/facts";
import { scrollToId } from "../utils/navigation";

const ROUTE_OPTIONS: { value: ReferralRoute; label: string; description: string }[] = [
  {
    value: "study",
    label: "Study in Germany",
    description: "Bachelor's, Master's, doctoral & Studienkolleg readiness",
  },
  {
    value: "opportunity_card",
    label: "Opportunity Card (Chancenkarte)",
    description: "Skilled workers under §§ 20a & 20b AufenthG",
  },
  {
    value: "healthcare_nursing",
    label: "Healthcare & Nursing",
    description: "WHO 2023 safeguarded & G2G-mandated pathways only",
  },
  {
    value: "vocational_ausbildung",
    label: "Vocational Ausbildung",
    description: "Dual training & language preparation cohorts",
  },
  {
    value: "other",
    label: "Custom / Other",
    description: "Advisory briefings, institutional workshops or bilateral cohorts",
  },
];

const ORG_TYPE_OPTIONS: { value: Exclude<OrganizationType, "independent_consultant">; label: string }[] = [
  { value: "hospital_healthcare", label: "Hospital / Healthcare Group" },
  { value: "employer_company", label: "Employer / Company" },
  { value: "university_school", label: "University / Ausbildung School" },
  { value: "licensed_recruiter", label: "Licensed Recruitment Agency" },
  { value: "public_institution", label: "Public / NGO Institution" },
];

const COMMISSION_TIERS = [
  {
    tier: "Bronze",
    volume: "1–4 settled candidates / year",
    rate: "10%",
    basis: "Net collected non-placement service revenue",
    benefits: "Partner code, 90-day attribution, Partner Dashboard, digital handbook",
  },
  {
    tier: "Silver",
    volume: "5–14 settled candidates / year",
    rate: "12.5%",
    basis: "Net collected non-placement service revenue",
    benefits: "Priority counselor review, co-branded briefing materials",
  },
  {
    tier: "Gold",
    volume: "15+ settled candidates / year",
    rate: "15%",
    basis: "Net collected non-placement service revenue",
    benefits: "Quarterly portfolio reviews, dedicated escalation contact",
  },
  {
    tier: "Strategic / Institutional",
    volume: "Cohort & B2B agreements",
    rate: "Custom MoU",
    basis: "Agreed per-cohort advisory scope (Employer-Pays for placement)",
    benefits: "Tailored institutional MoU, GDPR Art. 28 schedule, joint readiness QA",
  },
];

const INSTITUTIONAL_MODELS = [
  {
    icon: HeartPulse,
    title: "Hospitals & Healthcare Groups",
    focus: "Ethical nursing & allied-health readiness",
    detail:
      "Strictly aligned with the WHO 2023 Safeguards List and Triple Win / Faire Anwerbung Pflege principles. Active health-worker recruitment from safeguarded countries occurs only under an authorized government-to-government (G2G) mandate.",
    tag: "WHO 2023 Safeguards",
  },
  {
    icon: Briefcase,
    title: "Employers & Companies",
    focus: "Skilled talent & Opportunity Card pipelines",
    detail:
      "Structured pre-relocation preparation for candidates arriving via the Opportunity Card (§§ 20a/20b AufenthG) or employer-sponsored pathways. All placement-related costs follow the ILO Employer-Pays Principle.",
    tag: "ILO Employer-Pays",
  },
  {
    icon: GraduationCap,
    title: "Universities & Ausbildung Schools",
    focus: "Prepared international student & trainee cohorts",
    detail:
      "Pre-screened documentation readiness covering academic scale orientation, motivation letter guidance, language milestones, and transparent proof-of-funds planning.",
    tag: "Academic Integrity",
  },
  {
    icon: Scale,
    title: "Licensed Recruiters",
    focus: "Compliant cross-border referral & onboarding",
    detail:
      "Clear division of responsibilities between licensed placement activities, Move2Deutschland's non-legal relocation advisory, and qualified German lawyers where RDG § 2 legal advice is required.",
    tag: "RDG § 2 Boundary",
  },
  {
    icon: Landmark,
    title: "Public & NGO Institutions",
    focus: "Non-exclusive mobility & readiness initiatives",
    detail:
      "Collaborative information sessions, ethical migration workshops, and structured cohort tracking with GDPR-aligned data handling and zero unauthorized promises of visas or employment.",
    tag: "Transparent Governance",
  },
];

const GOVERNANCE_DOCS = [
  {
    title: "Independent Agent Agreement",
    file: "INDEPENDENT_AGENT_AGREEMENT.md",
    href: "/resources/partnerships/INDEPENDENT_AGENT_AGREEMENT.md",
    version: "2026-v1",
    description:
      "Standard contract template covering appointment, ?ref=M2D-XXXXXX attribution, commission schedule, RDG § 2 limits, GDPR Art. 28, and electronic acceptance.",
  },
  {
    title: "Partner Program Terms",
    file: "PARTNER_PROGRAM_TERMS.md",
    href: "/resources/partnerships/PARTNER_PROGRAM_TERMS.md",
    version: "2026-v1",
    description:
      "Public rules for both Independent Agents and Institutional Partners including KYC checks, ethical marketing standards, grievance SLA, and suspension triggers.",
  },
  {
    title: "Institutional MoU Framework",
    file: "INSTITUTIONAL_MOU_FRAMEWORK.md",
    href: "/resources/partnerships/INSTITUTIONAL_MOU_FRAMEWORK.md",
    version: "2026-v1",
    description:
      "B2B Memorandum of Understanding template for hospitals, employers, universities, licensed recruiters, and public bodies, including Employer-Pays cost tables.",
  },
  {
    title: "Agent Onboarding Handbook",
    file: "AGENT_ONBOARDING_HANDBOOK.md",
    href: "/resources/partnerships/AGENT_ONBOARDING_HANDBOOK.md",
    version: "2026-v1",
    description:
      "Operational walkthrough of the Partner Portal, candidate readiness checklists, grading scale guidance, do's & don'ts, and payout invoicing steps.",
  },
];

const COUNTRIES = [
  "Nigeria",
  "Ghana",
  "Kenya",
  "South Africa",
  "Egypt",
  "Morocco",
  "Cameroon",
  "Ethiopia",
  "Uganda",
  "Tanzania",
  "Germany",
  "Estonia",
  "United Kingdom",
  "Austria",
  "Switzerland",
  "Netherlands",
  "France",
  "Other",
];

interface FormSubmissionResult {
  id?: string;
  partnerType: PartnerType;
  email: string;
  contactName: string;
  organizationName?: string;
}

export default function Partners() {
  const [activeTrack, setActiveTrack] = useState<PartnerType>("independent_agent");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<FormSubmissionResult | null>(null);

  const tabRefs = useRef<Record<PartnerType, HTMLButtonElement | null>>({
    independent_agent: null,
    institutional: null,
  });

  // Shared fields
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [otherCountry, setOtherCountry] = useState("");
  const [city, setCity] = useState("");
  const [website, setWebsite] = useState("");
  const [estimatedAnnualVolume, setEstimatedAnnualVolume] = useState("");
  const [focusRoutes, setFocusRoutes] = useState<ReferralRoute[]>([
    "study",
    "opportunity_card",
  ]);
  const [message, setMessage] = useState("");
  const [complianceAccepted, setComplianceAccepted] = useState(false);

  // Track 1 specific
  const [experienceSummary, setExperienceSummary] = useState("");

  // Track 2 specific
  const [organizationName, setOrganizationName] = useState("");
  const [organizationType, setOrganizationType] = useState<
    Exclude<OrganizationType, "independent_consultant">
  >("employer_company");
  const [targetSectors, setTargetSectors] = useState("");

  useSeo({
    title: "Partner Program | Agents & Institutional Relocation Partnerships | Move2Deutschland",
    description:
      "Join Move2Deutschland's Dual Partnership Program for Germany & Europe relocation: transparent referral tiers for independent consultants and ethical B2B collaborations for hospitals, employers, universities, and licensed recruiters.",
    path: "/partners",
    keywords: [
      "Germany relocation partner program",
      "education agent Germany Africa",
      "healthcare recruitment partner Germany",
      "institutional relocation partnership Europe",
      "Opportunity Card partner",
      "Chancenkarte referral partner",
      "ethical recruitment Germany Africa",
      "Move2Deutschland partners",
    ],
    jsonLd: [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/partners#webpage`,
        url: `${SITE_URL}/partners`,
        name: "Move2Deutschland Dual Partnership Program",
        description:
          "Partnership pathways for independent referral agents and institutional partners supporting compliant relocation from Africa to Germany and Europe.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/partners#service`,
        name: "Move2Deutschland Dual Partnership Program",
        url: `${SITE_URL}/partners`,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: ["Nigeria", "Africa", "Germany", "Europe"],
        serviceType: [
          "Education and Relocation Referral Agent Program",
          "B2B Institutional Talent and Student Readiness Partnerships",
        ],
        description:
          "Private advisory partnership program operating under Buytripsnow OÜ. Not a university, embassy, or government authority.",
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Partners", path: "/partners" },
      ]),
    ],
  });

  // Pre-fill contact details if signed in
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (!mounted || !user) return;
      const metaName =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        "";
      if (metaName) setContactName((prev) => prev || metaName);
      if (user.email) setEmail((prev) => prev || user.email || "");
    });
    return () => {
      mounted = false;
    };
  }, []);

  const selectTrackAndScroll = (track: PartnerType) => {
    setActiveTrack(track);
    setSubmitError(null);
    setSubmission(null);
    requestAnimationFrame(() => {
      scrollToId("partner-application", { focus: false });
      tabRefs.current[track]?.focus({ preventScroll: true });
    });
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    current: PartnerType,
  ) => {
    const order: PartnerType[] = ["independent_agent", "institutional"];
    const idx = order.indexOf(current);
    let next: PartnerType | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      next = order[(idx + 1) % order.length];
    } else if (e.key === "Home") {
      next = order[0];
    } else if (e.key === "End") {
      next = order[order.length - 1];
    }
    if (next) {
      e.preventDefault();
      setActiveTrack(next);
      setSubmitError(null);
      tabRefs.current[next]?.focus();
    }
  };

  const toggleFocusRoute = (route: ReferralRoute) => {
    setFocusRoutes((prev) =>
      prev.includes(route) ? prev.filter((r) => r !== route) : [...prev, route],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const resolvedCountry =
      country === "Other" ? otherCountry.trim() : country.trim();

    if (!contactName.trim() || !email.trim() || !resolvedCountry || !message.trim()) {
      setSubmitError("Please complete all required fields before submitting.");
      return;
    }
    if (activeTrack === "institutional" && !organizationName.trim()) {
      setSubmitError("Please enter your organization name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSubmitError("Please enter a valid email address.");
      return;
    }
    if (focusRoutes.length === 0) {
      setSubmitError("Please select at least one focus route.");
      return;
    }
    if (!complianceAccepted) {
      setSubmitError(
        "Please confirm your acknowledgment of our ethical recruitment, GDPR, and non-legal advisory standards.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitPartnerApplication({
        partnerType: activeTrack,
        organizationName:
          activeTrack === "institutional" ? organizationName.trim() : undefined,
        organizationType:
          activeTrack === "institutional"
            ? organizationType
            : "independent_consultant",
        contactName: contactName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        country: resolvedCountry,
        city: city.trim() || undefined,
        website: website.trim() || undefined,
        estimatedAnnualVolume: estimatedAnnualVolume.trim() || undefined,
        focusRoutes,
        targetSectors:
          activeTrack === "institutional"
            ? targetSectors.trim() || undefined
            : undefined,
        experienceSummary:
          activeTrack === "independent_agent"
            ? experienceSummary.trim() || undefined
            : undefined,
        message: message.trim(),
      });

      setSubmission({
        id: result.id,
        partnerType: activeTrack,
        email: email.trim().toLowerCase(),
        contactName: contactName.trim(),
        organizationName:
          activeTrack === "institutional" ? organizationName.trim() : undefined,
      });
      requestAnimationFrame(() => scrollToId("partner-application", { focus: true }));
    } catch (err: any) {
      console.error("Partner application failed:", err);
      setSubmitError(
        err?.message ||
          `We could not submit your application right now. Please try again or email ${CONTACT.email}.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-[#0b1f33]">
      <div className="m2d-scroll-progress" aria-hidden="true" />
      <Navbar isAlwaysSolid />

      <main id="main-content" tabIndex={-1}>
        {/* Hero Section */}
        <section
          aria-labelledby="partners-hero-heading"
          className="relative isolate overflow-hidden bg-[#071a2b] text-white"
        >
          <picture className="absolute inset-0 -z-20">
            <source
              type="image/avif"
              srcSet="/images/heroes/partners-hero-640.avif 640w, /images/heroes/partners-hero-1440.avif 1440w"
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet="/images/heroes/partners-hero-640.webp 640w, /images/heroes/partners-hero-1440.webp 1440w"
              sizes="100vw"
            />
            <img
              src="/images/heroes/partners-hero-1440.jpg"
              srcSet="/images/heroes/partners-hero-640.jpg 640w, /images/heroes/partners-hero-1440.jpg 1440w"
              sizes="100vw"
              alt=""
              width={1440}
              height={810}
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
          </picture>

          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-[#071a2b]/65 via-[#071a2b]/80 via-45% to-[#071a2b]/96 md:bg-gradient-to-r md:from-[#071a2b]/96 md:via-[#071a2b]/76 md:via-58% md:to-[#071a2b]/22"
          />

          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-60 -z-10 bg-gradient-to-t from-[#071a2b]/92 via-[#071a2b]/45 to-transparent pointer-events-none"
          />

          <div
            aria-hidden="true"
            className="m2d-grain absolute inset-0 -z-10 pointer-events-none"
          />

          <div className="container-page pt-36 pb-20 sm:pt-40 sm:pb-24 md:pt-44 md:pb-28">
            <div className="max-w-3xl">
              <p
                className="hero-entrance inline-flex items-center gap-3 text-xs sm:text-[0.8125rem] font-medium tracking-[0.14em] uppercase text-[#f3dfa0]/95 mb-6 sm:mb-7"
                style={{ ["--hero-delay" as string]: "40ms" }}
              >
                <span className="hero-eyebrow-rule" aria-hidden="true" />
                <span>Partnership Program under Buytripsnow OÜ</span>
              </p>

              <h1
                id="partners-hero-heading"
                className="hero-entrance hero-headline font-heading max-w-[18ch] text-[#fcfbf7]"
                style={{ ["--hero-delay" as string]: "110ms" }}
              >
                <span className="block">Partner with Move2Deutschland</span>
                <em className="hero-headline-italic block mt-1 sm:mt-1.5">
                  on Africa-to-Germany mobility.
                </em>
              </h1>

              <p
                className="hero-entrance mt-6 sm:mt-7 text-[1.02rem] sm:text-[1.15rem] leading-[1.6] text-slate-100/90 max-w-[52ch] prose-pretty"
                style={{ ["--hero-delay" as string]: "180ms" }}
              >
                Two structured tracks: referral commissions and a live dashboard for independent consultants, and compliant talent pipelines for employers, hospitals, universities, and licensed recruiters.
              </p>

              <p
                className="hero-entrance mt-3 text-sm text-slate-200/85 measure"
                style={{ ["--hero-delay" as string]: "210ms" }}
              >
                Move2Deutschland is a private advisory service under Buytripsnow OÜ. We are not a university, embassy, law firm, or government authority.
              </p>

              <div
                className="hero-entrance mt-8 sm:mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
                style={{ ["--hero-delay" as string]: "250ms" }}
              >
                <button
                  type="button"
                  onClick={() => selectTrackAndScroll("independent_agent")}
                  className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm sm:text-base font-bold text-prussian-blue shadow-[0_12px_28px_-8px_rgba(7,26,43,0.45)] hover:bg-gold-hover cursor-pointer"
                >
                  <Handshake size={18} aria-hidden="true" />
                  Become a Referral Agent
                </button>
                <button
                  type="button"
                  onClick={() => selectTrackAndScroll("institutional")}
                  className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 backdrop-blur-sm px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-white/20 cursor-pointer"
                >
                  <Building2 size={18} aria-hidden="true" />
                  Institutional Partnerships
                </button>
              </div>
            </div>

            {/* Governance pillars strip */}
            <dl
              className="hero-entrance mt-12 grid grid-cols-1 gap-4 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-4"
              style={{ ["--hero-delay" as string]: "300ms" }}
            >
              {[
                {
                  label: "Attribution Window",
                  value: "90-Day First-Touch",
                  note: "Tracked via ?ref=M2D-XXXXXX",
                },
                {
                  label: "Jobseeker Placement Fees",
                  value: "0% Fee Standard",
                  note: "SGB III §§ 296–297 aligned",
                },
                {
                  label: "Healthcare Safeguards",
                  value: "WHO 2023 Aligned",
                  note: "G2G mandate required where listed",
                },
                {
                  label: "Portal & Contract",
                  value: "Digital 2026-v1",
                  note: "Live referral & payout ledger",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="overflow-hidden min-w-0 rounded-2xl border border-white/15 bg-[#071a2b]/55 backdrop-blur-md p-5"
                >
                  <dt className="text-xs font-semibold uppercase tracking-wider text-gold-soft break-words">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-heading text-xl font-bold text-white break-words">
                    {item.value}
                  </dd>
                  <p className="mt-1 text-xs text-slate-200 break-words">{item.note}</p>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Track Comparison Cards */}
        <section aria-labelledby="tracks-heading" className="section-y bg-white">
          <div className="container-page">
            <div className="max-w-3xl mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-prussian-blue/75 mb-2">
                Two Purpose-Built Tracks
              </p>
              <h2
                id="tracks-heading"
                className="font-heading text-h2 font-bold text-prussian-blue"
              >
                Choose the partnership track that fits your work
              </h2>
              <p className="mt-3 text-slate-700 measure">
                Benchmarked against Berlin&apos;s established international education
                portal model while differentiating through transparent published rules,
                digital attribution, and explicit ethical recruitment safeguards.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Track 1 */}
              <article className="flex flex-col overflow-hidden min-w-0 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-prussian-blue text-gold">
                    <Users size={24} aria-hidden="true" />
                  </div>
                  <span className="inline-flex items-center rounded-full bg-gold-soft border border-gold/40 px-3 py-1 text-xs font-bold text-prussian-blue">
                    Track 1: Independent
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-h3 font-bold text-prussian-blue break-words">
                  Independent Consultants &amp; Referral Agents
                </h3>
                <p className="mt-2 text-slate-700 text-sm sm:text-base leading-relaxed break-words">
                  For education advisors, career coaches, community mentors, and
                  consultancy practices guiding prospective students and skilled workers
                  toward Germany.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-700 flex-grow">
                  {[
                    "Dedicated Partner Dashboard (/partner/dashboard) with live pipeline status",
                    "Unique ?ref=M2D-XXXXXX referral link with 90-day first-touch attribution",
                    "Transparent Bronze (10%), Silver (12.5%), Gold (15%), and Strategic tiers",
                    "Commission paid strictly on net collected non-placement service revenue",
                    "Digital Partner Agreement acceptance (version 2026-v1) & payout ledger",
                    "Ethical standards aligned with ICEF & the London Statement",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 break-words">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => selectTrackAndScroll("independent_agent")}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-prussian-blue px-6 py-2.5 text-sm font-bold text-white hover:bg-prussian-blue-light transition-colors cursor-pointer"
                  >
                    Apply as Referral Agent <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <Link
                    to="/auth?mode=login&redirect=/partner/dashboard"
                    className="inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-prussian-blue underline hover:text-prussian-blue-light"
                  >
                    Existing partner login
                  </Link>
                </div>
              </article>

              {/* Track 2 */}
              <article className="flex flex-col overflow-hidden min-w-0 rounded-3xl border-2 border-prussian-blue/20 bg-slate-50 p-6 sm:p-8 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-prussian-blue text-gold">
                    <Building2 size={24} aria-hidden="true" />
                  </div>
                  <span className="inline-flex items-center rounded-full bg-prussian-blue px-3 py-1 text-xs font-bold text-gold-soft">
                    Track 2: B2B &amp; Institutional
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-h3 font-bold text-prussian-blue break-words">
                  Companies, Hospitals, Universities, Recruiters &amp; Public Institutions
                </h3>
                <p className="mt-2 text-slate-700 text-sm sm:text-base leading-relaxed break-words">
                  For German and European organizations building sustainable, ethical,
                  and well-prepared student, vocational, or skilled-worker pathways from
                  Africa.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-700 flex-grow">
                  {[
                    "Custom non-exclusive Institutional MoU aligned with your intake cycle",
                    "Strict WHO 2023 Safeguards List compliance for African health workers",
                    "ILO Employer-Pays Principle & Faire Anwerbung Pflege commitment",
                    "Opportunity Card (§§ 20a & 20b AufenthG) readiness coordination",
                    "GDPR Art. 28 data-processing structure & German RDG § 2 escalation boundaries",
                    "Dedicated onboarding contact and consolidated cohort reporting",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-prussian-blue"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 break-words">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => selectTrackAndScroll("institutional")}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-prussian-blue hover:bg-gold-hover transition-colors cursor-pointer"
                  >
                    Request Institutional Partnership{" "}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <a
                    href={`mailto:${CONTACT.email}?subject=Institutional%20Partnership%20Inquiry`}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-prussian-blue underline hover:text-prussian-blue-light"
                  >
                    <Mail size={15} aria-hidden="true" /> Email team
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Commission Tiers Table (Track 1 Transparency) */}
        <section
          aria-labelledby="tiers-heading"
          className="section-y bg-slate-50 border-y border-slate-200/80"
        >
          <div className="container-page">
            <div className="max-w-3xl mb-8">
              <p className="text-xs font-bold uppercase tracking-widest text-prussian-blue/75 mb-2">
                Published Economics
              </p>
              <h2
                id="tiers-heading"
                className="font-heading text-h2 font-bold text-prussian-blue"
              >
                Transparent Commission Tiers
              </h2>
              <p className="mt-2 text-slate-700 measure">
                Commissions apply strictly to net collected non-placement advisory
                service revenue after a 4–6 week census/clawback window.
              </p>
            </div>

            {/* Stacked mobile cards so no tier text clips on narrow viewports */}
            <div className="grid gap-4 md:hidden">
              {COMMISSION_TIERS.map((row) => (
                <article
                  key={row.tier}
                  className="overflow-hidden min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <h3 className="font-heading text-lg font-bold text-prussian-blue break-words">
                      {row.tier}
                    </h3>
                    <span className="inline-flex items-center rounded-full bg-prussian-blue px-3 py-1 text-xs font-extrabold text-gold-soft shrink-0">
                      {row.rate}
                    </span>
                  </div>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Annual Settled Volume
                      </dt>
                      <dd className="text-slate-800 break-words mt-0.5">
                        {row.volume}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Revenue Basis
                      </dt>
                      <dd className="text-slate-700 break-words mt-0.5">
                        {row.basis}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Key Support
                      </dt>
                      <dd className="text-slate-700 break-words mt-0.5">
                        {row.benefits}
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="tiers-table-caption"
              className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <table className="w-full text-left border-collapse min-w-[640px]">
                <caption id="tiers-table-caption" className="sr-only">
                  Move2Deutschland Partner Commission Tiers and Eligibility Basis
                </caption>
                <thead className="bg-prussian-blue text-white sticky top-0">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">
                      Tier
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">
                      Annual Settled Volume
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">
                      Commission Rate
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">
                      Revenue Basis
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider">
                      Key Support
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {COMMISSION_TIERS.map((row) => (
                    <tr key={row.tier} className="hover:bg-slate-50/80 transition-colors">
                      <th
                        scope="row"
                        className="px-5 py-4 font-heading font-bold text-prussian-blue whitespace-nowrap"
                      >
                        {row.tier}
                      </th>
                      <td className="px-5 py-4 whitespace-nowrap">{row.volume}</td>
                      <td className="px-5 py-4 font-extrabold text-prussian-blue whitespace-nowrap">
                        {row.rate}
                      </td>
                      <td className="px-5 py-4">{row.basis}</td>
                      <td className="px-5 py-4">{row.benefits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 text-sm text-amber-950 flex items-start gap-3">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber-800" aria-hidden="true" />
              <p className="measure">
                <strong>Zero Pass-Through &amp; Zero Placement Fee Rule:</strong> No
                commission is paid on university tuition/semester contributions, blocked
                accounts, government visa fees, or insurance deposits. Under German SGB
                III §§ 296–297 and the ILO Employer-Pays Principle,{" "}
                <strong>0% jobseeker placement fees</strong> apply.
              </p>
            </div>
          </div>
        </section>

        {/* Institutional Collaboration Models Matrix */}
        <section aria-labelledby="models-heading" className="section-y bg-white">
          <div className="container-page">
            <div className="max-w-3xl mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-prussian-blue/75 mb-2">
                Track 2 · Collaboration Matrix
              </p>
              <h2
                id="models-heading"
                className="font-heading text-h2 font-bold text-prussian-blue"
              >
                How institutions partner with us
              </h2>
              <p className="mt-2 text-slate-700 measure">
                Designed to give European organizations structured Africa-to-Germany
                readiness pipelines with clear regulatory, ethical, and data-protection
                guardrails.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {INSTITUTIONAL_MODELS.map((model) => {
                const Icon = model.icon;
                return (
                  <article
                    key={model.title}
                    className="flex flex-col overflow-hidden min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-prussian-blue/10 text-prussian-blue">
                        <Icon size={22} aria-hidden="true" />
                      </div>
                      <span className="inline-flex items-center rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-bold text-prussian-blue border border-gold/30">
                        {model.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-bold text-prussian-blue break-words">
                      {model.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-600 break-words">
                      {model.focus}
                    </p>
                    <p className="mt-3 text-sm text-slate-700 leading-relaxed flex-grow break-words">
                      {model.detail}
                    </p>
                  </article>
                );
              })}

              {/* Summary callout card to complete balanced 3x2 grid */}
              <article className="flex flex-col justify-between overflow-hidden min-w-0 rounded-2xl bg-prussian-blue p-6 text-white shadow-sm">
                <div>
                  <Globe size={24} className="text-gold" aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-lg font-bold text-white break-words">
                    Opportunity Card (§§ 20a &amp; 20b) Alignment
                  </h3>
                  <p className="mt-2 text-sm text-slate-200 leading-relaxed break-words">
                    Coordinating pre-arrival recognition pointers (anabin / Anerkennung
                    in Deutschland), language prep, and proof-of-funds orientation before
                    candidates enter Germany&apos;s job market.
                  </p>
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => selectTrackAndScroll("institutional")}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 py-2 text-sm font-bold text-prussian-blue hover:bg-gold-hover transition-colors cursor-pointer"
                  >
                    Start B2B inquiry <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Interactive Tabbed Application Form */}
        <section
          id="partner-application"
          tabIndex={-1}
          aria-labelledby="apply-heading"
          className="section-y bg-slate-50 border-t border-slate-200/80"
        >
          <div className="container-page max-w-4xl">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <p className="text-xs font-bold uppercase tracking-widest text-prussian-blue/75 mb-2">
                Partner Intake
              </p>
              <h2
                id="apply-heading"
                className="font-heading text-h2 font-bold text-prussian-blue"
              >
                Submit a partnership application
              </h2>
              <p className="mt-2 text-slate-700">
                Select your track below. Every application undergoes a manual compliance
                and fit review before Partner Portal access is activated.
              </p>
            </div>

            {submission ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-3xl border border-emerald-300 bg-white p-8 sm:p-10 shadow-sm text-center"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <BadgeCheck size={30} aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-heading text-h3 font-bold text-prussian-blue">
                  Application received — thank you, {submission.contactName}
                </h3>
                <p className="mt-3 text-slate-700 max-w-xl mx-auto">
                  We have logged your{" "}
                  <strong>
                    {submission.partnerType === "institutional"
                      ? "Institutional Partnership inquiry"
                      : "Independent Referral Agent application"}
                  </strong>
                  {submission.organizationName ? ` for ${submission.organizationName}` : ""}{" "}
                  under <strong>{submission.email}</strong>.
                </p>
                {submission.id && (
                  <p className="mt-2 text-xs font-mono text-slate-600">
                    Reference ID: {submission.id}
                  </p>
                )}

                <div className="mt-8 grid gap-4 text-left sm:grid-cols-3 bg-slate-50 rounded-2xl border border-slate-200 p-5 text-sm">
                  <div>
                    <p className="font-bold text-prussian-blue flex items-center gap-1.5">
                      <Clock size={15} aria-hidden="true" /> 1. Review &amp; Due Diligence
                    </p>
                    <p className="mt-1 text-slate-600">
                      Our partnerships team verifies your profile, ethical alignment, and
                      pathway focus.
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-prussian-blue flex items-center gap-1.5">
                      <Mail size={15} aria-hidden="true" /> 2. Decision &amp; Code Issue
                    </p>
                    <p className="mt-1 text-slate-600">
                      Approved partners receive their unique M2D partner code and portal
                      invitation by email.
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-prussian-blue flex items-center gap-1.5">
                      <Link2 size={15} aria-hidden="true" /> 3. Sign &amp; Launch
                    </p>
                    <p className="mt-1 text-slate-600">
                      Accept Agreement 2026-v1 inside the Partner Portal to unlock
                      referral submission.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    to="/auth?mode=login&redirect=/partner/dashboard"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-prussian-blue px-6 py-2.5 text-sm font-bold text-white hover:bg-prussian-blue-light transition-colors"
                  >
                    Go to Partner Login <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    <Mail size={16} aria-hidden="true" /> {CONTACT.email}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmission(null);
                      setMessage("");
                      setComplianceAccepted(false);
                    }}
                    className="inline-flex min-h-11 items-center justify-center px-4 text-sm font-semibold text-prussian-blue underline cursor-pointer"
                  >
                    Submit another inquiry
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                {/* Accessible Tablist */}
                <div
                  role="tablist"
                  aria-label="Partnership application track"
                  className="grid grid-cols-1 sm:grid-cols-2 border-b border-slate-200 bg-slate-50/80"
                >
                  <button
                    ref={(el) => {
                      tabRefs.current.independent_agent = el;
                    }}
                    id="tab-independent-agent"
                    type="button"
                    role="tab"
                    aria-selected={activeTrack === "independent_agent"}
                    tabIndex={activeTrack === "independent_agent" ? 0 : -1}
                    onClick={() => {
                      setActiveTrack("independent_agent");
                      setSubmitError(null);
                    }}
                    onKeyDown={(e) => handleTabKeyDown(e, "independent_agent")}
                    className={`relative w-full min-h-14 px-4 py-3.5 text-sm font-bold flex items-center justify-center gap-2 text-center transition-colors cursor-pointer border-b-[3px] ${
                      activeTrack === "independent_agent"
                        ? "text-prussian-blue bg-white border-gold"
                        : "text-slate-600 hover:text-prussian-blue border-transparent"
                    }`}
                  >
                    <Handshake size={18} className="shrink-0" aria-hidden="true" />
                    <span>Independent Referral Agent</span>
                  </button>
                  <button
                    ref={(el) => {
                      tabRefs.current.institutional = el;
                    }}
                    id="tab-institutional"
                    type="button"
                    role="tab"
                    aria-selected={activeTrack === "institutional"}
                    tabIndex={activeTrack === "institutional" ? 0 : -1}
                    onClick={() => {
                      setActiveTrack("institutional");
                      setSubmitError(null);
                    }}
                    onKeyDown={(e) => handleTabKeyDown(e, "institutional")}
                    className={`relative w-full min-h-14 px-4 py-3.5 text-sm font-bold flex items-center justify-center gap-2 text-center transition-colors cursor-pointer border-b-[3px] ${
                      activeTrack === "institutional"
                        ? "text-prussian-blue bg-white border-gold"
                        : "text-slate-600 hover:text-prussian-blue border-transparent"
                    }`}
                  >
                    <Building2 size={18} className="shrink-0" aria-hidden="true" />
                    <span>Institutional Partnership</span>
                  </button>
                </div>

                {/* Single Shared Form wrapped inside accessible tabpanel semantics */}
                <div
                  role="tabpanel"
                  aria-labelledby={
                    activeTrack === "independent_agent"
                      ? "tab-independent-agent"
                      : "tab-institutional"
                  }
                >
                  <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-6" noValidate>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-700 break-words">
                      {activeTrack === "independent_agent" ? (
                        <>
                          <strong className="text-prussian-blue">Track 1: Independent Consultants &amp; Referral Agents.</strong>{" "}
                          For solo advisors and agencies earning tiered commissions on net
                          collected non-placement advisory revenue.
                        </>
                      ) : (
                        <>
                          <strong className="text-prussian-blue">Track 2: Companies, Hospitals, Universities, Recruiters &amp; Public Bodies.</strong>{" "}
                          For B2B collaborations aligned with WHO 2023 Safeguards and the
                          ILO Employer-Pays Principle.
                        </>
                      )}
                    </div>

                    {/* Institutional-only Organization Fields */}
                    {activeTrack === "institutional" && (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="partner-org-name"
                            className="block text-sm font-semibold text-slate-800 mb-1.5"
                          >
                            Organization Name{" "}
                            <span aria-hidden="true" className="text-red-700">*</span>
                          </label>
                          <input
                            id="partner-org-name"
                            type="text"
                            required
                            value={organizationName}
                            onChange={(e) => setOrganizationName(e.target.value)}
                            placeholder="e.g. Charité Partner Clinic / Tech GmbH"
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="partner-org-type"
                            className="block text-sm font-semibold text-slate-800 mb-1.5"
                          >
                            Organization Type{" "}
                            <span aria-hidden="true" className="text-red-700">*</span>
                          </label>
                          <select
                            id="partner-org-type"
                            value={organizationType}
                            onChange={(e) =>
                              setOrganizationType(
                                e.target.value as Exclude<
                                  OrganizationType,
                                  "independent_consultant"
                                >,
                              )
                            }
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                          >
                            {ORG_TYPE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Contact Name & Email */}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="partner-contact-name"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          {activeTrack === "institutional"
                            ? "Primary Contact Full Name"
                            : "Full Legal Name"}{" "}
                          <span aria-hidden="true" className="text-red-700">*</span>
                        </label>
                        <input
                          id="partner-contact-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Full name"
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="partner-email"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          {activeTrack === "institutional"
                            ? "Work / Business Email"
                            : "Email Address"}{" "}
                          <span aria-hidden="true" className="text-red-700">*</span>
                        </label>
                        <input
                          id="partner-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={
                            activeTrack === "institutional"
                              ? "partnerships@organization.de"
                              : "you@example.com"
                          }
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        />
                      </div>
                    </div>

                    {/* Phone, Country, City */}
                    <div className="grid gap-5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="partner-phone"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Phone (with country code)
                        </label>
                        <input
                          id="partner-phone"
                          type="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+49 / +234 ..."
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="partner-country"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Country{" "}
                          <span aria-hidden="true" className="text-red-700">*</span>
                        </label>
                        <select
                          id="partner-country"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="partner-city"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          City
                        </label>
                        <input
                          id="partner-city"
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="e.g. Lagos / Berlin"
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        />
                      </div>
                    </div>

                    {country === "Other" && (
                      <div>
                        <label
                          htmlFor="partner-other-country"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Specify Country{" "}
                          <span aria-hidden="true" className="text-red-700">*</span>
                        </label>
                        <input
                          id="partner-other-country"
                          type="text"
                          required
                          value={otherCountry}
                          onChange={(e) => setOtherCountry(e.target.value)}
                          placeholder="Enter country name"
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        />
                      </div>
                    )}

                    {/* Website & Volume */}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="partner-website"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Website or LinkedIn Profile
                        </label>
                        <input
                          id="partner-website"
                          type="url"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          placeholder="https://"
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="partner-volume"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Estimated Annual Volume
                        </label>
                        <select
                          id="partner-volume"
                          value={estimatedAnnualVolume}
                          onChange={(e) => setEstimatedAnnualVolume(e.target.value)}
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        >
                          <option value="">Select estimate</option>
                          <option value="1-5 candidates/year">1–5 candidates / year</option>
                          <option value="6-15 candidates/year">6–15 candidates / year</option>
                          <option value="16-50 candidates/year">16–50 candidates / year</option>
                          <option value="50+ candidates/year">50+ candidates / year</option>
                          <option value="Exploratory / pilot cohort">Exploratory / pilot cohort</option>
                        </select>
                      </div>
                    </div>

                    {/* Focus Routes Multi-Checkbox */}
                    <fieldset>
                      <legend className="text-sm font-semibold text-slate-800 mb-2">
                        Focus Pathways{" "}
                        <span aria-hidden="true" className="text-red-700">*</span>
                      </legend>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {ROUTE_OPTIONS.map((route) => {
                          const checked = focusRoutes.includes(route.value);
                          return (
                            <label
                              key={route.value}
                              className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                                checked
                                  ? "border-prussian-blue bg-prussian-blue/5"
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleFocusRoute(route.value)}
                                className="auth-checkbox mt-0.5"
                              />
                              <span>
                                <span className="block text-sm font-semibold text-prussian-blue">
                                  {route.label}
                                </span>
                                <span className="block text-xs text-slate-600 mt-0.5">
                                  {route.description}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* Track-Specific Field */}
                    {activeTrack === "independent_agent" ? (
                      <div>
                        <label
                          htmlFor="partner-experience"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Advisory Background &amp; Network
                        </label>
                        <textarea
                          id="partner-experience"
                          rows={3}
                          value={experienceSummary}
                          onChange={(e) => setExperienceSummary(e.target.value)}
                          placeholder="Briefly share your background in education advising, career coaching, or community mentorship and the regions you serve."
                          className="w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-900 focus:border-prussian-blue"
                        />
                      </div>
                    ) : (
                      <div>
                        <label
                          htmlFor="partner-sectors"
                          className="block text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Target Sectors, Roles, or Intake Programs
                        </label>
                        <input
                          id="partner-sectors"
                          type="text"
                          value={targetSectors}
                          onChange={(e) => setTargetSectors(e.target.value)}
                          placeholder="e.g. Engineering, IT, Geriatric Care (G2G only), Master's CS, Dual Ausbildung"
                          className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900"
                        />
                      </div>
                    )}

                    {/* Message */}
                    <div>
                      <label
                        htmlFor="partner-message"
                        className="block text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        {activeTrack === "institutional"
                          ? "Collaboration Goals & Timeline"
                          : "How You Plan to Refer Candidates"}{" "}
                        <span aria-hidden="true" className="text-red-700">*</span>
                      </label>
                      <textarea
                        id="partner-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={
                          activeTrack === "institutional"
                            ? "Tell us about your intake goals, preferred collaboration format, compliance needs, and target start window."
                            : "Tell us about the audience you advise and how you ensure transparent, ethical communication."
                        }
                        className="w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-900 focus:border-prussian-blue"
                      />
                    </div>

                    {/* Compliance Checkbox */}
                    <label className="auth-checkbox-label flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 cursor-pointer text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={complianceAccepted}
                        onChange={(e) => setComplianceAccepted(e.target.checked)}
                        className="auth-checkbox mt-0.5"
                      />
                      <span>
                        {activeTrack === "institutional" ? (
                          <>
                            I confirm our organization supports ethical cross-border
                            mobility principles—including the{" "}
                            <strong>ILO Employer-Pays Principle</strong>,{" "}
                            <strong>WHO 2023 Safeguards List</strong> for healthcare, GDPR
                            data-protection standards, and German RDG § 2 non-legal
                            advisory boundaries.
                          </>
                        ) : (
                          <>
                            I acknowledge the{" "}
                            <a
                              href="/resources/partnerships/PARTNER_PROGRAM_TERMS.md"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-prussian-blue underline"
                            >
                              Partner Program Terms
                            </a>{" "}
                            and confirm I will not guarantee visas, admissions, or jobs,
                            will not charge jobseeker placement fees, and will respect
                            GDPR and German RDG § 2 boundaries.
                          </>
                        )}{" "}
                        <span aria-hidden="true" className="text-red-700">*</span>
                      </span>
                    </label>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 flex items-start gap-2.5"
                      >
                        <AlertCircle
                          size={18}
                          className="mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                      <p className="text-xs text-slate-600">
                        Questions before applying? Email{" "}
                        <a
                          href={`mailto:${CONTACT.email}`}
                          className="font-semibold text-prussian-blue underline"
                        >
                          {CONTACT.email}
                        </a>
                        .
                      </p>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-prussian-blue px-8 py-3 text-sm font-bold text-white hover:bg-prussian-blue-light transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {isSubmitting
                          ? "Submitting application..."
                          : activeTrack === "institutional"
                            ? "Submit Institutional Inquiry"
                            : "Submit Agent Application"}
                        {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Program Documents & Governance */}
        <section
          aria-labelledby="governance-heading"
          className="section-y bg-white border-t border-slate-200/80"
        >
          <div className="container-page">
            <div className="max-w-3xl mb-8">
              <p className="text-xs font-bold uppercase tracking-widest text-prussian-blue/75 mb-2">
                Program Governance &amp; Downloads
              </p>
              <h2
                id="governance-heading"
                className="font-heading text-h2 font-bold text-prussian-blue"
              >
                Review the full partnership frameworks
              </h2>
              <p className="mt-2 text-slate-700 measure">
                Download our draft agreement templates, public program terms, and
                onboarding handbook directly. Final executed agreements are reviewed with
                qualified EU/Estonian and German legal counsel.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {GOVERNANCE_DOCS.map((doc) => (
                <article
                  key={doc.file}
                  className="flex flex-col overflow-hidden min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-prussian-blue shrink-0">
                      <FileText size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading text-lg font-bold text-prussian-blue break-words leading-snug">
                        {doc.title}
                      </h3>
                      <p className="mt-1 inline-flex items-center rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        Version {doc.version}
                      </p>
                      <p className="text-xs font-mono text-slate-600 break-all mt-1.5 leading-snug">
                        {doc.file}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-700 leading-relaxed flex-grow break-words">
                    {doc.description}
                  </p>
                  <div className="mt-5">
                    <a
                      href={doc.href}
                      download={doc.file}
                      className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-prussian-blue/30 bg-white px-5 py-2 text-sm font-bold text-prussian-blue hover:bg-prussian-blue hover:text-white transition-colors text-center"
                    >
                      <Download size={16} className="shrink-0" aria-hidden="true" />
                      <span>Download Document (.md)</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-prussian-blue-dark text-slate-100 p-6 text-sm leading-relaxed">
              <p className="font-semibold text-gold-soft mb-1">
                Important Regulatory &amp; Scope Notice
              </p>
              <p className="measure text-slate-200">
                Move2Deutschland operates under Buytripsnow OÜ as a private relocation
                and study advisory service. We are not a German university, embassy,
                consulate, licensed placement agency, or law firm. We do not provide
                reserved German legal advice under RDG § 2 and never guarantee university
                admission, visa issuance, or employment outcomes.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
