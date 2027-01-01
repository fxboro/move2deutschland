import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Copy,
  Check,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Download,
  UserPlus,
  Search,
  Wallet,
  Award,
  Users,
  TrendingUp,
  Clock,
  AlertCircle,
  ArrowRight,
  LogOut,
  CheckCircle2,
  Building2,
  Mail,
  ExternalLink,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useSeo } from "../utils/seo";
import { supabase, toAppUser, type AppUser } from "../lib/supabase";
import { clearRoleCache } from "../utils/auth";
import { useToast } from "../components/Toast";
import { CONTACT } from "../content/facts";
import {
  getMyPartnerProfile,
  getMyPartnerApplications,
  acceptPartnerContract,
  updatePartnerPayoutDetails,
  submitPartnerReferral,
  subscribeToMyPartnerReferrals,
  type PartnerRecord,
  type PartnerApplicationItem,
  type PartnerReferralItem,
  type PartnerPayoutDetails,
  type ReferralRoute,
  type ReferralStatus,
  type PayoutStatus,
} from "../services/partnerService";

const CONTRACT_VERSION = "2026-v1";

const ROUTE_LABELS: Record<ReferralRoute, string> = {
  study: "Study in Germany",
  opportunity_card: "Opportunity Card",
  healthcare_nursing: "Healthcare / Nursing",
  vocational_ausbildung: "Vocational Ausbildung",
  other: "Other",
};

const REFERRAL_STATUS_STYLES: Record<
  ReferralStatus,
  { label: string; className: string }
> = {
  submitted: {
    label: "Submitted",
    className: "bg-slate-100 text-slate-800 border-slate-300",
  },
  contacted: {
    label: "Contacted",
    className: "bg-blue-50 text-blue-800 border-blue-200",
  },
  in_review: {
    label: "In Review",
    className: "bg-amber-50 text-amber-900 border-amber-300",
  },
  enrolled: {
    label: "Enrolled",
    className: "bg-emerald-50 text-emerald-900 border-emerald-300",
  },
  visa_granted: {
    label: "Visa Granted",
    className: "bg-emerald-100 text-emerald-900 border-emerald-400",
  },
  ineligible: {
    label: "Ineligible",
    className: "bg-red-50 text-red-800 border-red-200",
  },
  withdrawn: {
    label: "Withdrawn",
    className: "bg-slate-100 text-slate-600 border-slate-300",
  },
};

const PAYOUT_STATUS_STYLES: Record<
  PayoutStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-slate-100 text-slate-700 border-slate-300",
  },
  eligible: {
    label: "Eligible",
    className: "bg-amber-50 text-amber-900 border-amber-300",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-900 border-emerald-300",
  },
  void: {
    label: "Void",
    className: "bg-red-50 text-red-800 border-red-200",
  },
};

const APP_STATUS_STYLES: Record<
  PartnerApplicationItem["status"],
  { label: string; className: string }
> = {
  pending: {
    label: "Pending Review",
    className: "bg-amber-50 text-amber-900 border-amber-300",
  },
  under_review: {
    label: "Under Review",
    className: "bg-blue-50 text-blue-900 border-blue-200",
  },
  approved: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-900 border-emerald-300",
  },
  rejected: {
    label: "Not Approved",
    className: "bg-red-50 text-red-800 border-red-200",
  },
};

const PARTNER_RESOURCES = [
  {
    title: "Independent Agent Agreement (2026-v1)",
    file: "INDEPENDENT_AGENT_AGREEMENT.md",
    href: "/resources/partnerships/INDEPENDENT_AGENT_AGREEMENT.md",
  },
  {
    title: "Partner Program Terms (2026-v1)",
    file: "PARTNER_PROGRAM_TERMS.md",
    href: "/resources/partnerships/PARTNER_PROGRAM_TERMS.md",
  },
  {
    title: "Institutional MoU Framework (2026-v1)",
    file: "INSTITUTIONAL_MOU_FRAMEWORK.md",
    href: "/resources/partnerships/INSTITUTIONAL_MOU_FRAMEWORK.md",
  },
  {
    title: "Agent Onboarding Handbook (2026-v1)",
    file: "AGENT_ONBOARDING_HANDBOOK.md",
    href: "/resources/partnerships/AGENT_ONBOARDING_HANDBOOK.md",
  },
];

type PortalTab = "referrals" | "payout" | "resources";

function formatEur(value: number): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function PartnerDashboard() {
  const navigate = useNavigate();
  const toast = useToast();

  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [partner, setPartner] = useState<PartnerRecord | null>(null);
  const [applications, setApplications] = useState<PartnerApplicationItem[]>([]);
  const [referrals, setReferrals] = useState<PartnerReferralItem[]>([]);

  const [activeTab, setActiveTab] = useState<PortalTab>("referrals");
  const tabRefs = useRef<Record<PortalTab, HTMLButtonElement | null>>({
    referrals: null,
    payout: null,
    resources: null,
  });

  // Referral link copy state
  const [copiedLink, setCopiedLink] = useState(false);

  // Contract acceptance state
  const [contractChecked, setContractChecked] = useState(false);
  const [signedName, setSignedName] = useState("");
  const [acceptingContract, setAcceptingContract] = useState(false);
  const [contractError, setContractError] = useState<string | null>(null);

  // Submit referral form state
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [candidatePhone, setCandidatePhone] = useState("");
  const [referralRoute, setReferralRoute] = useState<ReferralRoute>("study");
  const [referralNotes, setReferralNotes] = useState("");
  const [candidateConsent, setCandidateConsent] = useState(false);
  const [submittingReferral, setSubmittingReferral] = useState(false);
  const [referralError, setReferralError] = useState<string | null>(null);

  // Search/Filter referrals
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Payout & Organization form state
  const [orgNameInput, setOrgNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [payoutDetails, setPayoutDetails] = useState<PartnerPayoutDetails>({
    method: "sepa_bank",
    currency: "EUR",
  });
  const [savingPayout, setSavingPayout] = useState(false);
  const [payoutError, setPayoutError] = useState<string | null>(null);

  useSeo({
    title: "Partner Portal | Move2Deutschland",
    description:
      "Manage your Move2Deutschland referrals, digital partnership agreement, and payout settings.",
    path: "/partner/dashboard",
    noindex: true,
  });

  const loadPartnerData = async (appUser: AppUser) => {
    setLoading(true);
    setLoadError(null);
    try {
      const [profile, apps] = await Promise.all([
        getMyPartnerProfile(appUser.id),
        getMyPartnerApplications(appUser.id, appUser.email),
      ]);
      setPartner(profile);
      setApplications(apps);
      if (profile) {
        setSignedName((prev) => prev || profile.contactName || appUser.displayName || "");
        setOrgNameInput(profile.organizationName || "");
        setPhoneInput(profile.phone || "");
        setPayoutDetails({
          method: profile.payoutDetails?.method || "sepa_bank",
          accountHolderName: profile.payoutDetails?.accountHolderName || "",
          bankName: profile.payoutDetails?.bankName || "",
          iban: profile.payoutDetails?.iban || "",
          bicSwift: profile.payoutDetails?.bicSwift || "",
          accountNumber: profile.payoutDetails?.accountNumber || "",
          country: profile.payoutDetails?.country || profile.country || "",
          currency: profile.payoutDetails?.currency || "EUR",
          taxId: profile.payoutDetails?.taxId || "",
          invoiceEntityName: profile.payoutDetails?.invoiceEntityName || "",
          notes: profile.payoutDetails?.notes || "",
        });
      }
    } catch (err: any) {
      console.error("Failed to load partner portal:", err);
      setLoadError(
        err?.message || "We could not load your partner profile right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const handleSession = (rawUser: any) => {
      const appUser = toAppUser(rawUser);
      if (!mounted) return;
      if (!appUser) {
        navigate("/auth?mode=login&redirect=/partner/dashboard", {
          replace: true,
        });
        return;
      }
      setUser(appUser);
      loadPartnerData(appUser);
    };

    supabase.auth.getSession().then(({ data }) => {
      handleSession(data.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
        if (!session?.user) {
          navigate("/auth?mode=login&redirect=/partner/dashboard", {
            replace: true,
          });
        }
      },
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  // Real-time subscription to partner's referrals
  useEffect(() => {
    if (!partner?.id) return;
    const unsubscribe = subscribeToMyPartnerReferrals(
      partner.id,
      (rows) => setReferrals(rows),
      (err) => {
        console.error("Referral stream error:", err);
      },
    );
    return unsubscribe;
  }, [partner?.id]);

  const referralLink = partner
    ? `https://move2deutschland.com/?ref=${partner.partnerCode}`
    : "";

  const isContractAccepted = Boolean(partner?.contractAcceptedAt);
  const isActive = partner?.status === "active";
  const canSubmitReferrals = isActive && isContractAccepted;

  const kpis = useMemo(() => {
    const total = referrals.length;
    const converted = referrals.filter(
      (r) => r.status === "enrolled" || r.status === "visa_granted",
    ).length;
    const eligibleOrPaidEur = referrals
      .filter((r) => r.payoutStatus === "eligible" || r.payoutStatus === "paid")
      .reduce((sum, r) => sum + Number(r.commissionAmountEur || 0), 0);
    return { total, converted, eligibleOrPaidEur };
  }, [referrals]);

  const filteredReferrals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return referrals.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.candidateName.toLowerCase().includes(q) ||
        r.candidateEmail.toLowerCase().includes(q) ||
        (r.notes || "").toLowerCase().includes(q)
      );
    });
  }, [referrals, searchQuery, statusFilter]);

  const handleCopyReferralLink = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopiedLink(true);
      toast.success("Referral link copied to clipboard.");
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      toast.error("Could not copy link automatically. Please select and copy it.");
    }
  };

  const handleAcceptContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner) return;
    setContractError(null);

    if (!contractChecked) {
      setContractError(
        "Please tick the compliance confirmation box before accepting the agreement.",
      );
      return;
    }
    if (signedName.trim().length < 2) {
      setContractError("Please type your full legal name as your electronic signature.");
      return;
    }

    setAcceptingContract(true);
    try {
      const updated = await acceptPartnerContract(
        partner.id,
        signedName.trim(),
        CONTRACT_VERSION,
      );
      setPartner(updated);
      toast.success(`Partner Agreement (${CONTRACT_VERSION}) accepted and activated.`);
    } catch (err: any) {
      setContractError(err?.message || "Could not record agreement acceptance.");
    } finally {
      setAcceptingContract(false);
    }
  };

  const handleReferralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner || !canSubmitReferrals) return;
    setReferralError(null);

    if (!candidateName.trim() || !candidateEmail.trim()) {
      setReferralError("Candidate name and email are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateEmail.trim())) {
      setReferralError("Please enter a valid candidate email address.");
      return;
    }
    if (!candidateConsent) {
      setReferralError(
        "Please confirm the candidate consented to sharing their details with Move2Deutschland.",
      );
      return;
    }

    setSubmittingReferral(true);
    try {
      await submitPartnerReferral(partner.id, {
        candidateName: candidateName.trim(),
        candidateEmail: candidateEmail.trim().toLowerCase(),
        candidatePhone: candidatePhone.trim() || undefined,
        route: referralRoute,
        notes: referralNotes.trim() || undefined,
      });
      setCandidateName("");
      setCandidateEmail("");
      setCandidatePhone("");
      setReferralNotes("");
      setCandidateConsent(false);
      toast.success("Candidate referral submitted successfully.");
    } catch (err: any) {
      setReferralError(
        err?.message || "Could not submit referral. Please check your details and retry.",
      );
    } finally {
      setSubmittingReferral(false);
    }
  };

  const handleSavePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner) return;
    setPayoutError(null);
    setSavingPayout(true);
    try {
      const updated = await updatePartnerPayoutDetails(
        partner.id,
        {
          ...payoutDetails,
          accountHolderName: payoutDetails.accountHolderName?.trim() || undefined,
          bankName: payoutDetails.bankName?.trim() || undefined,
          iban: payoutDetails.iban?.trim() || undefined,
          bicSwift: payoutDetails.bicSwift?.trim() || undefined,
          accountNumber: payoutDetails.accountNumber?.trim() || undefined,
          country: payoutDetails.country?.trim() || undefined,
          taxId: payoutDetails.taxId?.trim() || undefined,
          invoiceEntityName: payoutDetails.invoiceEntityName?.trim() || undefined,
          notes: payoutDetails.notes?.trim() || undefined,
        },
        {
          phone: phoneInput,
          organizationName: orgNameInput,
        },
      );
      setPartner(updated);
      toast.success("Payout and organization details saved.");
    } catch (err: any) {
      setPayoutError(err?.message || "Could not save payout details.");
    } finally {
      setSavingPayout(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      clearRoleCache();
      navigate("/");
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    current: PortalTab,
  ) => {
    const order: PortalTab[] = ["referrals", "payout", "resources"];
    const idx = order.indexOf(current);
    let next: PortalTab | null = null;
    if (e.key === "ArrowRight") next = order[(idx + 1) % order.length];
    else if (e.key === "ArrowLeft")
      next = order[(idx - 1 + order.length) % order.length];
    else if (e.key === "Home") next = order[0];
    else if (e.key === "End") next = order[order.length - 1];
    if (next) {
      e.preventDefault();
      setActiveTab(next);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      <Navbar isAlwaysSolid />

      <main id="main-content" tabIndex={-1} className="flex-grow pt-28 pb-16 sm:pt-32">
        <div className="container-page">
          {loading ? (
            <div className="py-24 text-center text-prussian-blue font-semibold">
              Loading Partner Portal...
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="max-w-2xl mx-auto rounded-2xl border border-red-300 bg-white p-8 shadow-sm text-center"
            >
              <AlertCircle size={32} className="mx-auto text-red-700" aria-hidden="true" />
              <h1 className="mt-4 font-heading text-2xl font-bold text-prussian-blue">
                Unable to load Partner Portal
              </h1>
              <p className="mt-2 text-slate-700">{loadError}</p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => user && loadPartnerData(user)}
                  className="min-h-11 rounded-full bg-prussian-blue px-6 font-bold text-white hover:bg-prussian-blue-light cursor-pointer"
                >
                  Retry
                </button>
                <Link
                  to="/dashboard"
                  className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-6 font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Go to Candidate Dashboard
                </Link>
              </div>
            </div>
          ) : !partner ? (
            /* Not yet an approved partner: show application status or CTA */
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="rounded-3xl bg-gradient-premium text-white p-8 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-widest text-gold-soft">
                  Partner Application Status
                </p>
                <h1 className="mt-2 font-heading text-h2 font-bold text-white">
                  {applications.length > 0
                    ? "Your partnership application is on file"
                    : "Partner Portal Access"}
                </h1>
                <p className="mt-2 text-slate-200 measure">
                  {applications.length > 0
                    ? "Thank you for applying to Move2Deutschland's Dual Partnership Program. Once our team approves your profile, your unique referral code and full portal dashboard will unlock right here."
                    : "You do not have an active partner profile linked to this account yet. Apply on our Partners page to join as an Independent Referral Agent or Institutional Partner."}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {applications.length === 0 && (
                    <Link
                      to="/partners"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-prussian-blue hover:bg-gold-hover"
                    >
                      Apply to Partner Program <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                  <Link
                    to="/dashboard"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
                  >
                    Candidate Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-slate-200 hover:text-white cursor-pointer"
                  >
                    <LogOut size={16} aria-hidden="true" /> Sign Out
                  </button>
                </div>
              </div>

              {applications.length > 0 && (
                <div className="space-y-4">
                  {applications.map((app) => {
                    const style = APP_STATUS_STYLES[app.status];
                    return (
                      <article
                        key={app.id}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                              {app.partnerType === "institutional"
                                ? "Institutional Partnership"
                                : "Independent Referral Agent"}
                            </p>
                            <h2 className="mt-1 font-heading text-xl font-bold text-prussian-blue">
                              {app.organizationName || app.contactName}
                            </h2>
                            <p className="text-xs text-slate-600 mt-1">
                              Submitted {formatDate(app.createdAt)} · {app.email}
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${style.className}`}
                          >
                            {style.label}
                          </span>
                        </div>
                        {app.focusRoutes.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {app.focusRoutes.map((route) => (
                              <span
                                key={route}
                                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                              >
                                {ROUTE_LABELS[route] || route}
                              </span>
                            ))}
                          </div>
                        )}
                        {app.adminNotes && (
                          <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-700">
                            <strong className="text-prussian-blue">Review note:</strong>{" "}
                            {app.adminNotes}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="font-bold text-prussian-blue">
                    Questions about your application?
                  </p>
                  <p className="mt-0.5">
                    Contact our partnerships team at{" "}
                    <a
                      href={`mailto:${CONTACT.email}`}
                      className="font-semibold text-prussian-blue underline"
                    >
                      {CONTACT.email}
                    </a>
                    .
                  </p>
                </div>
                <Link
                  to="/partners"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-prussian-blue underline shrink-0"
                >
                  View program docs <ExternalLink size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            /* Approved Partner Portal */
            <div className="space-y-6">
              {/* Portal Header */}
              <div className="rounded-3xl bg-gradient-premium text-white p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-xs font-bold text-gold-soft uppercase tracking-wider">
                        {partner.partnerType === "institutional" ? (
                          <Building2 size={13} aria-hidden="true" />
                        ) : (
                          <Award size={13} aria-hidden="true" />
                        )}
                        {partner.partnerType === "institutional"
                          ? "Institutional Partner"
                          : "Independent Agent"}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-bold capitalize text-white">
                        {partner.tier} Tier
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                          partner.status === "active"
                            ? "bg-emerald-500/25 text-emerald-100 border border-emerald-300/40"
                            : "bg-red-500/30 text-red-100 border border-red-300/50"
                        }`}
                      >
                        {partner.status}
                      </span>
                    </div>
                    <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                      {partner.organizationName || partner.contactName}
                    </h1>
                    <p className="mt-1 text-sm text-slate-200">
                      Partner Code:{" "}
                      <span className="font-mono font-bold text-gold-soft">
                        {partner.partnerCode}
                      </span>{" "}
                      · Signed in as {partner.email}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to="/dashboard"
                      className="inline-flex min-h-11 items-center rounded-full border border-white/35 bg-white/10 px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                    >
                      Candidate View
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <LogOut size={15} aria-hidden="true" /> Sign Out
                    </button>
                  </div>
                </div>
              </div>

              {/* Suspended / Terminated Status Banner */}
              {!isActive && (
                <div
                  role="alert"
                  className="rounded-2xl border-2 border-red-400 bg-red-50 p-5 sm:p-6 text-red-950 flex items-start gap-3.5"
                >
                  <ShieldAlert
                    size={24}
                    className="mt-0.5 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-heading text-lg font-bold text-red-900">
                      Account {partner.status === "terminated" ? "Terminated" : "Suspended"}
                    </h2>
                    <p className="mt-1 text-sm text-red-900">
                      New candidate referral submissions are currently disabled for this
                      partner account. You may still review existing referral history and
                      governance documents. Please contact{" "}
                      <a
                        href={`mailto:${CONTACT.email}`}
                        className="font-bold underline"
                      >
                        {CONTACT.email}
                      </a>{" "}
                      for assistance or appeal information.
                    </p>
                  </div>
                </div>
              )}

              {/* Digital Partner Agreement Acceptance Banner (gated until signed) */}
              {isActive && !isContractAccepted && (
                <section
                  aria-labelledby="agreement-gate-heading"
                  className="rounded-3xl border-2 border-gold bg-gold-soft p-6 sm:p-8 shadow-sm"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-prussian-blue text-gold shrink-0">
                      <FileText size={22} aria-hidden="true" />
                    </div>
                    <div className="flex-grow">
                      <h2
                        id="agreement-gate-heading"
                        className="font-heading text-xl sm:text-2xl font-bold text-prussian-blue"
                      >
                        Action Required: Accept Partner Agreement ({CONTRACT_VERSION})
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-800 measure">
                        Before submitting candidate referrals, please review the agreement
                        documents below and electronically sign your acceptance.
                      </p>

                      <div className="mt-4 flex flex-wrap gap-3">
                        <a
                          href="/resources/partnerships/INDEPENDENT_AGENT_AGREEMENT.md"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white border border-prussian-blue/25 px-4 py-2 text-xs sm:text-sm font-bold text-prussian-blue hover:bg-slate-50"
                        >
                          <Download size={15} aria-hidden="true" />
                          Independent Agent Agreement
                        </a>
                        <a
                          href="/resources/partnerships/PARTNER_PROGRAM_TERMS.md"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white border border-prussian-blue/25 px-4 py-2 text-xs sm:text-sm font-bold text-prussian-blue hover:bg-slate-50"
                        >
                          <Download size={15} aria-hidden="true" />
                          Partner Program Terms
                        </a>
                      </div>

                      <form onSubmit={handleAcceptContract} className="mt-6 space-y-4">
                        <label className="auth-checkbox-label flex items-start gap-3 rounded-xl bg-white/80 border border-gold/50 p-4 text-sm text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={contractChecked}
                            onChange={(e) => setContractChecked(e.target.checked)}
                            className="auth-checkbox mt-0.5"
                          />
                          <span>
                            I have read and agree to the Partner Agreement ({CONTRACT_VERSION})
                            and Partner Program Terms, including strict compliance with{" "}
                            <strong>German RDG § 2</strong> (no unauthorized visa/legal
                            advice), <strong>GDPR</strong>, ethical recruitment standards,
                            WHO 2023 healthcare safeguards, and the{" "}
                            <strong>ILO Employer-Pays Principle</strong> (0% jobseeker
                            placement fee).
                          </span>
                        </label>

                        <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                          <div className="flex-grow">
                            <label
                              htmlFor="contract-signed-name"
                              className="block text-sm font-semibold text-prussian-blue mb-1.5"
                            >
                              Typed Legal Full Name (Electronic Signature){" "}
                              <span aria-hidden="true" className="text-red-700">*</span>
                            </label>
                            <input
                              id="contract-signed-name"
                              type="text"
                              required
                              value={signedName}
                              onChange={(e) => setSignedName(e.target.value)}
                              placeholder="Enter your full legal name"
                              className="auth-input w-full rounded-xl border border-slate-400 bg-white px-4 py-2.5 text-slate-900"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={acceptingContract}
                            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-prussian-blue px-7 py-3 text-sm font-bold text-white hover:bg-prussian-blue-light transition-colors disabled:opacity-60 cursor-pointer"
                          >
                            <CheckCircle2 size={17} aria-hidden="true" />
                            {acceptingContract
                              ? "Activating..."
                              : `Accept & Activate Agreement (${CONTRACT_VERSION})`}
                          </button>
                        </div>

                        {contractError && (
                          <p
                            role="alert"
                            className="text-sm font-semibold text-red-800 flex items-center gap-1.5"
                          >
                            <AlertCircle size={16} aria-hidden="true" />
                            {contractError}
                          </p>
                        )}
                      </form>
                    </div>
                  </div>
                </section>
              )}

              {/* Overview KPI Cards */}
              <section aria-label="Partner overview metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {/* Copyable Referral Link Card (spans 2 on lg) */}
                <article className="sm:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Partner Code &amp; 90-Day Referral Link
                    </p>
                    <p className="mt-1 font-mono text-lg font-extrabold text-prussian-blue">
                      {partner.partnerCode}
                    </p>
                  </div>
                  <div className="mt-3 flex gap-2 items-center">
                    <input
                      type="text"
                      readOnly
                      aria-label="Personal referral URL"
                      value={referralLink}
                      className="min-h-11 flex-grow rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-mono text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={handleCopyReferralLink}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-prussian-blue px-4 text-xs font-bold text-white hover:bg-prussian-blue-light cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check size={15} aria-hidden="true" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={15} aria-hidden="true" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-prussian-blue">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Tier &amp; Rate
                    </p>
                    <Award size={18} aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-prussian-blue capitalize">
                    {partner.tier} · {partner.commissionRatePct}%
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Net non-placement revenue
                  </p>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-prussian-blue">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Referrals
                    </p>
                    <Users size={18} aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-prussian-blue">
                    {kpis.total}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {kpis.converted} enrolled / visa granted
                  </p>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-prussian-blue">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Eligible / Paid
                    </p>
                    <TrendingUp size={18} aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-prussian-blue">
                    {formatEur(kpis.eligibleOrPaidEur)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Cumulative commission ledger
                  </p>
                </article>
              </section>

              {/* Accessible Tabbed Portal Workspace */}
              <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div
                  role="tablist"
                  aria-label="Partner portal sections"
                  className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/80"
                >
                  {(
                    [
                      { id: "referrals", label: "Referrals & Pipeline", icon: Users },
                      { id: "payout", label: "Payout & Organization", icon: Wallet },
                      { id: "resources", label: "Resources & Agreement", icon: FileText },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const selected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[tab.id] = el;
                        }}
                        id={`portal-tab-${tab.id}`}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => setActiveTab(tab.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                        className={`min-h-14 px-6 py-3 text-sm font-bold flex items-center gap-2 whitespace-nowrap border-b-[3px] transition-colors cursor-pointer ${
                          selected
                            ? "border-gold bg-white text-prussian-blue"
                            : "border-transparent text-slate-600 hover:text-prussian-blue"
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Panel 1: Referrals & Pipeline */}
                <div
                  role="tabpanel"
                  aria-labelledby="portal-tab-referrals"
                  hidden={activeTab !== "referrals"}
                >
                  <div className="p-6 sm:p-8 space-y-8">
                    {/* Submit Candidate Referral Form */}
                    <section aria-labelledby="submit-referral-heading">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <h2
                          id="submit-referral-heading"
                          className="font-heading text-xl font-bold text-prussian-blue flex items-center gap-2"
                        >
                          <UserPlus size={20} aria-hidden="true" />
                          Submit a Candidate Referral
                        </h2>
                        {!canSubmitReferrals && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900">
                            <Clock size={13} aria-hidden="true" />
                            {!isActive
                              ? "Disabled while account is inactive"
                              : `Accept Agreement (${CONTRACT_VERSION}) to unlock`}
                          </span>
                        )}
                      </div>

                      <form
                        onSubmit={handleReferralSubmit}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-4"
                      >
                        <fieldset disabled={!canSubmitReferrals || submittingReferral} className="space-y-4 disabled:opacity-60">
                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                              <label
                                htmlFor="ref-name"
                                className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1"
                              >
                                Candidate Name *
                              </label>
                              <input
                                id="ref-name"
                                type="text"
                                required
                                value={candidateName}
                                onChange={(e) => setCandidateName(e.target.value)}
                                placeholder="Full name"
                                className="auth-input w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="ref-email"
                                className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1"
                              >
                                Candidate Email *
                              </label>
                              <input
                                id="ref-email"
                                type="email"
                                required
                                value={candidateEmail}
                                onChange={(e) => setCandidateEmail(e.target.value)}
                                placeholder="candidate@example.com"
                                className="auth-input w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="ref-phone"
                                className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1"
                              >
                                Phone
                              </label>
                              <input
                                id="ref-phone"
                                type="tel"
                                value={candidatePhone}
                                onChange={(e) => setCandidatePhone(e.target.value)}
                                placeholder="+234 ..."
                                className="auth-input w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="ref-route"
                                className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1"
                              >
                                Target Route *
                              </label>
                              <select
                                id="ref-route"
                                value={referralRoute}
                                onChange={(e) =>
                                  setReferralRoute(e.target.value as ReferralRoute)
                                }
                                className="auth-input w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                              >
                                {Object.entries(ROUTE_LABELS).map(([val, label]) => (
                                  <option key={val} value={val}>
                                    {label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="ref-notes"
                              className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1"
                            >
                              Background / Intake Notes (Optional — avoid sensitive ID numbers)
                            </label>
                            <textarea
                              id="ref-notes"
                              rows={2}
                              value={referralNotes}
                              onChange={(e) => setReferralNotes(e.target.value)}
                              placeholder="Degree level, target intake semester, German level, or preferred contact window."
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                            />
                          </div>

                          <label className="auth-checkbox-label flex items-start gap-2.5 text-sm text-slate-800 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={candidateConsent}
                              onChange={(e) => setCandidateConsent(e.target.checked)}
                              className="auth-checkbox mt-0.5"
                            />
                            <span>
                              I confirm the candidate has consented to my sharing their
                              details with Move2Deutschland for relocation guidance.
                            </span>
                          </label>

                          {referralError && (
                            <p
                              role="alert"
                              className="text-sm font-semibold text-red-800 flex items-center gap-1.5"
                            >
                              <AlertCircle size={16} aria-hidden="true" />
                              {referralError}
                            </p>
                          )}

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-prussian-blue px-6 py-2.5 text-sm font-bold text-white hover:bg-prussian-blue-light transition-colors cursor-pointer disabled:cursor-not-allowed"
                            >
                              <UserPlus size={16} aria-hidden="true" />
                              {submittingReferral
                                ? "Submitting..."
                                : "Submit Referral"}
                            </button>
                          </div>
                        </fieldset>
                      </form>
                    </section>

                    {/* Live Referral Pipeline Table */}
                    <section aria-labelledby="pipeline-heading" className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <h2
                          id="pipeline-heading"
                          className="font-heading text-xl font-bold text-prussian-blue"
                        >
                          Live Referral Pipeline ({filteredReferrals.length})
                        </h2>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative">
                            <Search
                              size={16}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                              aria-hidden="true"
                            />
                            <input
                              type="search"
                              aria-label="Search referrals"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Search name or email..."
                              className="min-h-11 w-full sm:w-56 rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm"
                            />
                          </div>
                          <select
                            aria-label="Filter referrals by status"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                          >
                            <option value="all">All statuses</option>
                            {Object.entries(REFERRAL_STATUS_STYLES).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {filteredReferrals.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">
                          {referrals.length === 0
                            ? "No referrals yet. Share your referral link or submit a candidate above to start tracking."
                            : "No referrals match your current search or filter."}
                        </div>
                      ) : (
                        <div
                          tabIndex={0}
                          role="region"
                          aria-labelledby="pipeline-heading"
                          className="overflow-x-auto rounded-2xl border border-slate-200"
                        >
                          <table className="w-full text-left border-collapse min-w-[720px]">
                            <thead className="bg-slate-100 text-slate-700 sticky top-0">
                              <tr>
                                <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wider">
                                  Candidate
                                </th>
                                <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wider">
                                  Route
                                </th>
                                <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wider">
                                  Status
                                </th>
                                <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wider">
                                  Commission
                                </th>
                                <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wider">
                                  Payout
                                </th>
                                <th scope="col" className="px-4 py-3 text-xs font-bold uppercase tracking-wider">
                                  Date
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-sm">
                              {filteredReferrals.map((ref) => {
                                const rStyle = REFERRAL_STATUS_STYLES[ref.status];
                                const pStyle = PAYOUT_STATUS_STYLES[ref.payoutStatus];
                                return (
                                  <tr key={ref.id} className="hover:bg-slate-50">
                                    <th scope="row" className="px-4 py-3.5 font-semibold text-prussian-blue">
                                      <div>{ref.candidateName}</div>
                                      <div className="text-xs font-normal text-slate-600">
                                        {ref.candidateEmail}
                                      </div>
                                    </th>
                                    <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                                      {ROUTE_LABELS[ref.route] || ref.route}
                                    </td>
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <span
                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${rStyle.className}`}
                                      >
                                        {rStyle.label}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                                      {formatEur(ref.commissionAmountEur)}
                                    </td>
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <span
                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${pStyle.className}`}
                                      >
                                        {pStyle.label}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                                      {formatDate(ref.createdAt)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>
                  </div>
                </div>

                {/* Panel 2: Payout & Organization Details */}
                <div
                  role="tabpanel"
                  aria-labelledby="portal-tab-payout"
                  hidden={activeTab !== "payout"}
                >
                  <div className="p-6 sm:p-8 max-w-3xl">
                    <h2 className="font-heading text-xl font-bold text-prussian-blue">
                      Payout &amp; Organization Details
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-700 measure">
                      Payouts cover eligible commissions on{" "}
                      <strong>net collected non-placement service revenue only</strong>,
                      released after the 4–6 week census/clawback window. No payouts apply
                      to pass-through government/university/blocked-account fees or
                      jobseeker placement.
                    </p>

                    <form onSubmit={handleSavePayout} className="mt-6 space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="payout-org-name"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Organization / Legal Entity Name
                          </label>
                          <input
                            id="payout-org-name"
                            type="text"
                            value={orgNameInput}
                            onChange={(e) => setOrgNameInput(e.target.value)}
                            placeholder="Company or consultant trading name"
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="payout-phone"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Contact Phone
                          </label>
                          <input
                            id="payout-phone"
                            type="tel"
                            value={phoneInput}
                            onChange={(e) => setPhoneInput(e.target.value)}
                            placeholder="+49 / +234 ..."
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor="payout-method"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Payout Method
                          </label>
                          <select
                            id="payout-method"
                            value={payoutDetails.method || "sepa_bank"}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                method: e.target.value as PartnerPayoutDetails["method"],
                              }))
                            }
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          >
                            <option value="sepa_bank">SEPA Bank Transfer</option>
                            <option value="swift_wire">SWIFT Wire</option>
                            <option value="wise">Wise Business</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="payout-currency"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Currency
                          </label>
                          <select
                            id="payout-currency"
                            value={payoutDetails.currency || "EUR"}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                currency: e.target.value,
                              }))
                            }
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          >
                            <option value="EUR">EUR</option>
                            <option value="USD">USD</option>
                            <option value="GBP">GBP</option>
                            <option value="NGN">NGN</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="payout-country"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Bank Country
                          </label>
                          <input
                            id="payout-country"
                            type="text"
                            value={payoutDetails.country || ""}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                country: e.target.value,
                              }))
                            }
                            placeholder="e.g. Germany / Nigeria"
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="payout-holder"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Account Holder Name
                          </label>
                          <input
                            id="payout-holder"
                            type="text"
                            value={payoutDetails.accountHolderName || ""}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                accountHolderName: e.target.value,
                              }))
                            }
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="payout-bank"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Bank Name
                          </label>
                          <input
                            id="payout-bank"
                            type="text"
                            value={payoutDetails.bankName || ""}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                bankName: e.target.value,
                              }))
                            }
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="payout-iban"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            IBAN
                          </label>
                          <input
                            id="payout-iban"
                            type="text"
                            value={payoutDetails.iban || ""}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                iban: e.target.value,
                              }))
                            }
                            placeholder="DE00 0000 0000 ..."
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-mono"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="payout-bic"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            BIC / SWIFT Code
                          </label>
                          <input
                            id="payout-bic"
                            type="text"
                            value={payoutDetails.bicSwift || ""}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                bicSwift: e.target.value,
                              }))
                            }
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="payout-tax"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Tax ID / EU VAT Number
                          </label>
                          <input
                            id="payout-tax"
                            type="text"
                            value={payoutDetails.taxId || ""}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                taxId: e.target.value,
                              }))
                            }
                            placeholder="Optional — used for reverse-charge invoices"
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="payout-notes"
                            className="block text-sm font-semibold text-slate-800 mb-1"
                          >
                            Payout Notes
                          </label>
                          <input
                            id="payout-notes"
                            type="text"
                            value={payoutDetails.notes || ""}
                            onChange={(e) =>
                              setPayoutDetails((prev) => ({
                                ...prev,
                                notes: e.target.value,
                              }))
                            }
                            placeholder="Routing info or invoice reference"
                            className="auth-input w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm"
                          />
                        </div>
                      </div>

                      {payoutError && (
                        <p
                          role="alert"
                          className="text-sm font-semibold text-red-800 flex items-center gap-1.5"
                        >
                          <AlertCircle size={16} aria-hidden="true" />
                          {payoutError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={savingPayout}
                        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-prussian-blue px-7 py-3 text-sm font-bold text-white hover:bg-prussian-blue-light transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        <ShieldCheck size={17} aria-hidden="true" />
                        {savingPayout ? "Saving details..." : "Save Payout Details"}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Panel 3: Resources & Agreement */}
                <div
                  role="tabpanel"
                  aria-labelledby="portal-tab-resources"
                  hidden={activeTab !== "resources"}
                >
                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <h2 className="font-heading text-lg font-bold text-prussian-blue">
                        Agreement Status
                      </h2>
                      {isContractAccepted ? (
                        <p className="mt-2 text-sm text-emerald-900 flex items-start gap-2">
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                          <span>
                            Accepted version <strong>{partner.contractVersion}</strong> on{" "}
                            <strong>{formatDate(partner.contractAcceptedAt)}</strong> by{" "}
                            <strong>{partner.contractSignedName}</strong>.
                          </span>
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-amber-900">
                          Not yet accepted. Please review and accept Agreement{" "}
                          {CONTRACT_VERSION} in the banner above to unlock referral
                          submission.
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="font-heading text-lg font-bold text-prussian-blue mb-3">
                        Downloadable Partner Resources
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {PARTNER_RESOURCES.map((res) => (
                          <a
                            key={res.file}
                            href={res.href}
                            download={res.file}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-prussian-blue/40 hover:bg-slate-50 transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <FileText
                                size={20}
                                className="text-prussian-blue shrink-0"
                                aria-hidden="true"
                              />
                              <span className="text-sm font-semibold text-prussian-blue truncate">
                                {res.title}
                              </span>
                            </div>
                            <Download
                              size={16}
                              className="text-slate-600 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700 flex items-start gap-3">
                      <Mail size={18} className="mt-0.5 shrink-0 text-prussian-blue" aria-hidden="true" />
                      <p>
                        Need help with a referral, invoice, or institutional cohort?
                        Email our partnerships team at{" "}
                        <a
                          href={`mailto:${CONTACT.email}`}
                          className="font-bold text-prussian-blue underline"
                        >
                          {CONTACT.email}
                        </a>
                        .
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
