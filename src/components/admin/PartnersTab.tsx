import React, { useMemo, useState } from "react";
import {
  Handshake,
  Search,
  Download,
  Copy,
  Trash2,
  Clock,
  AlertCircle,
  CheckCircle2,
  X,
  Edit,
  Eye,
  ExternalLink,
  Building2,
  UserCheck,
  FileSignature,
  RefreshCw,
  Euro,
  Globe,
  ShieldAlert,
} from "lucide-react";
import {
  PartnerApplicationItem,
  PartnerApplicationStatus,
  PartnerRecord,
  PartnerReferralItem,
  PartnerStatus,
  PartnerTier,
  PartnerType,
  PayoutStatus,
  ReferralRoute,
  ReferralStatus,
  approvePartnerApplication,
  buildPartnersCsv,
  buildReferralsCsv,
  deletePartnerApplication,
  generatePartnerCode,
  updatePartnerApplicationStatus,
  updatePartnerRecord,
  updatePartnerReferral,
} from "../../services/partnerService";
import { useToast } from "../Toast";

interface PartnersTabProps {
  applications: PartnerApplicationItem[];
  partners: PartnerRecord[];
  referrals: PartnerReferralItem[];
  userRole: string;
}

type SubTab = "applications" | "partners" | "referrals";
type TypeFilter = "all" | PartnerType;
type AppStatusFilter = "all" | PartnerApplicationStatus;
type PartnerStatusFilter = "all" | PartnerStatus;
type RouteFilter = "all" | ReferralRoute;
type ReferralStatusFilter = "all" | ReferralStatus;
type PayoutStatusFilter = "all" | PayoutStatus;

const TIER_DEFAULT_RATES: Record<PartnerTier, number> = {
  bronze: 10,
  silver: 12.5,
  gold: 15,
  strategic: 12,
};

const ROUTE_LABELS: Record<ReferralRoute, string> = {
  study: "Study in Germany",
  opportunity_card: "Opportunity Card",
  healthcare_nursing: "Healthcare & Nursing",
  vocational_ausbildung: "Vocational / Ausbildung",
  other: "Other",
};

const ORG_TYPE_LABELS: Record<string, string> = {
  hospital_healthcare: "Hospital / Healthcare Group",
  employer_company: "Employer / Company",
  university_school: "University / Ausbildung School",
  licensed_recruiter: "Licensed Recruiter",
  public_institution: "Public / NGO Institution",
  independent_consultant: "Independent Consultant",
};

const REFERRAL_STATUS_LABELS: Record<ReferralStatus, string> = {
  submitted: "Submitted",
  contacted: "Contacted",
  in_review: "In Review",
  enrolled: "Enrolled",
  visa_granted: "Visa Granted",
  ineligible: "Ineligible",
  withdrawn: "Withdrawn",
};

function formatDateTime(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatPartnerTypeLabel(type: PartnerType): string {
  return type === "institutional" ? "Institutional" : "Independent Agent";
}

function partnerTypeBadgeClass(type: PartnerType): string {
  return type === "institutional"
    ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900"
    : "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900";
}

function appStatusBadgeClass(status: PartnerApplicationStatus): string {
  switch (status) {
    case "approved":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900";
    case "under_review":
      return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900";
    case "rejected":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900";
    default:
      return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900";
  }
}

function tierBadgeClass(tier: PartnerTier): string {
  switch (tier) {
    case "strategic":
      return "bg-[#003153] text-[#FFCC00] border-[#003153]";
    case "gold":
      return "bg-amber-100 text-amber-900 border-amber-300";
    case "silver":
      return "bg-slate-200 text-slate-800 border-slate-300";
    default:
      return "bg-orange-50 text-orange-800 border-orange-200";
  }
}

function partnerStatusBadgeClass(status: PartnerStatus): string {
  switch (status) {
    case "active":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "suspended":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "terminated":
      return "bg-rose-50 text-rose-700 border-rose-200";
  }
}

function referralStatusBadgeClass(status: ReferralStatus): string {
  switch (status) {
    case "visa_granted":
    case "enrolled":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "in_review":
    case "contacted":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "ineligible":
    case "withdrawn":
      return "bg-slate-100 text-slate-600 border-slate-200";
    default:
      return "bg-amber-50 text-amber-800 border-amber-200";
  }
}

function payoutStatusBadgeClass(status: PayoutStatus): string {
  switch (status) {
    case "paid":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "eligible":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "void":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-800 border-amber-200";
  }
}

function downloadCsvFile(filename: string, csv: string) {
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function sanitizeWebsiteUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function PartnersTab({
  applications,
  partners,
  referrals,
  userRole,
}: PartnersTabProps) {
  const toast = useToast();
  const isSuperAdmin = userRole === "super_admin";

  const [activeSubTab, setActiveSubTab] = useState<SubTab>("applications");

  // Applications filters
  const [appSearch, setAppSearch] = useState("");
  const [appTypeFilter, setAppTypeFilter] = useState<TypeFilter>("all");
  const [appStatusFilter, setAppStatusFilter] = useState<AppStatusFilter>("all");

  // Partners filters
  const [partnerSearch, setPartnerSearch] = useState("");
  const [partnerTypeFilter, setPartnerTypeFilter] = useState<TypeFilter>("all");
  const [partnerStatusFilter, setPartnerStatusFilter] =
    useState<PartnerStatusFilter>("all");

  // Referrals filters
  const [refSearch, setRefSearch] = useState("");
  const [refRouteFilter, setRefRouteFilter] = useState<RouteFilter>("all");
  const [refStatusFilter, setRefStatusFilter] =
    useState<ReferralStatusFilter>("all");
  const [refPayoutFilter, setRefPayoutFilter] =
    useState<PayoutStatusFilter>("all");

  // Review / Approve Application modal state
  const [selectedApp, setSelectedApp] = useState<PartnerApplicationItem | null>(
    null,
  );
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewStatus, setReviewStatus] = useState<"under_review" | "rejected">(
    "under_review",
  );
  const [showApproveForm, setShowApproveForm] = useState(false);
  const [approveTier, setApproveTier] = useState<PartnerTier>("bronze");
  const [approveRate, setApproveRate] = useState<string>("10");
  const [approveCode, setApproveCode] = useState<string>("");
  const [approveContractVersion, setApproveContractVersion] =
    useState<string>("2026-v1");
  const [appSaving, setAppSaving] = useState(false);

  // Delete application confirmation modal state (Super Admin only)
  const [deleteAppTarget, setDeleteAppTarget] =
    useState<PartnerApplicationItem | null>(null);
  const [deletingApp, setDeletingApp] = useState(false);

  // Quick Edit Partner modal state
  const [editPartnerTarget, setEditPartnerTarget] =
    useState<PartnerRecord | null>(null);
  const [editPartnerTier, setEditPartnerTier] = useState<PartnerTier>("bronze");
  const [editPartnerRate, setEditPartnerRate] = useState<string>("10");
  const [editPartnerStatus, setEditPartnerStatus] =
    useState<PartnerStatus>("active");
  const [editPartnerContractVersion, setEditPartnerContractVersion] =
    useState<string>("2026-v1");
  const [partnerSaving, setPartnerSaving] = useState(false);

  // Edit Referral modal state
  const [editRefTarget, setEditRefTarget] =
    useState<PartnerReferralItem | null>(null);
  const [editRefStatus, setEditRefStatus] =
    useState<ReferralStatus>("submitted");
  const [editRefCommission, setEditRefCommission] = useState<string>("0");
  const [editRefPayoutStatus, setEditRefPayoutStatus] =
    useState<PayoutStatus>("pending");
  const [editRefNotes, setEditRefNotes] = useState<string>("");
  const [refSaving, setRefSaving] = useState(false);

  const pendingAppsCount = useMemo(
    () => applications.filter((a) => a.status === "pending").length,
    [applications],
  );

  const partnerLookup = useMemo(() => {
    const map: Record<string, PartnerRecord> = {};
    for (const p of partners) {
      map[p.id] = p;
    }
    return map;
  }, [partners]);

  const filteredApplications = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((app) => {
      if (appTypeFilter !== "all" && app.partnerType !== appTypeFilter) {
        return false;
      }
      if (appStatusFilter !== "all" && app.status !== appStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        app.contactName.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        (app.organizationName || "").toLowerCase().includes(q) ||
        app.country.toLowerCase().includes(q)
      );
    });
  }, [applications, appSearch, appTypeFilter, appStatusFilter]);

  const filteredPartners = useMemo(() => {
    const q = partnerSearch.trim().toLowerCase();
    return partners.filter((p) => {
      if (partnerTypeFilter !== "all" && p.partnerType !== partnerTypeFilter) {
        return false;
      }
      if (partnerStatusFilter !== "all" && p.status !== partnerStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.partnerCode.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        (p.organizationName || "").toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q)
      );
    });
  }, [partners, partnerSearch, partnerTypeFilter, partnerStatusFilter]);

  const filteredReferrals = useMemo(() => {
    const q = refSearch.trim().toLowerCase();
    return referrals.filter((r) => {
      if (refRouteFilter !== "all" && r.route !== refRouteFilter) return false;
      if (refStatusFilter !== "all" && r.status !== refStatusFilter) {
        return false;
      }
      if (refPayoutFilter !== "all" && r.payoutStatus !== refPayoutFilter) {
        return false;
      }
      if (!q) return true;
      const partner = partnerLookup[r.partnerId];
      return (
        r.candidateName.toLowerCase().includes(q) ||
        r.candidateEmail.toLowerCase().includes(q) ||
        (partner?.partnerCode || "").toLowerCase().includes(q) ||
        (partner?.organizationName || "").toLowerCase().includes(q) ||
        (partner?.contactName || "").toLowerCase().includes(q)
      );
    });
  }, [
    referrals,
    refSearch,
    refRouteFilter,
    refStatusFilter,
    refPayoutFilter,
    partnerLookup,
  ]);

  const totalEligibleOrPaidEur = useMemo(
    () =>
      filteredReferrals
        .filter((r) => r.payoutStatus === "eligible" || r.payoutStatus === "paid")
        .reduce((sum, r) => sum + Number(r.commissionAmountEur || 0), 0),
    [filteredReferrals],
  );

  // Open review modal for an application
  const openReviewModal = (app: PartnerApplicationItem, startInApprove = false) => {
    setSelectedApp(app);
    setReviewNotes(app.adminNotes || "");
    setReviewStatus(app.status === "rejected" ? "rejected" : "under_review");
    const defaultTier: PartnerTier =
      app.partnerType === "institutional" ? "strategic" : "bronze";
    setApproveTier(defaultTier);
    setApproveRate(String(TIER_DEFAULT_RATES[defaultTier]));
    setApproveCode("");
    setApproveContractVersion("2026-v1");
    setShowApproveForm(startInApprove && app.status !== "approved");
  };

  const handleTierChangeOnApprove = (tier: PartnerTier) => {
    setApproveTier(tier);
    setApproveRate(String(TIER_DEFAULT_RATES[tier]));
  };

  const handleSaveApplicationStatus = async () => {
    if (!selectedApp) return;
    setAppSaving(true);
    try {
      await updatePartnerApplicationStatus(
        selectedApp.id,
        reviewStatus,
        reviewNotes.trim(),
      );
      toast.success(
        `Application marked as ${reviewStatus.replace("_", " ")}.`,
      );
      setSelectedApp(null);
    } catch (err: any) {
      toast.error(
        `Failed to update application: ${err?.message || "Unknown error"}`,
      );
    } finally {
      setAppSaving(false);
    }
  };

  const handleApproveApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    const rate = Number(approveRate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 50) {
      toast.error("Commission rate must be between 0% and 50%.");
      return;
    }
    const trimmedCode = approveCode.trim().toUpperCase();
    if (trimmedCode && !/^[A-Z0-9][A-Z0-9_-]{3,31}$/.test(trimmedCode)) {
      toast.error(
        "Partner code must be 4–32 uppercase letters, numbers, hyphens, or underscores.",
      );
      return;
    }
    setAppSaving(true);
    try {
      const codeToUse = trimmedCode || generatePartnerCode();
      const created = await approvePartnerApplication(selectedApp, {
        tier: approveTier,
        commissionRatePct: rate,
        partnerCode: codeToUse,
        contractVersion: approveContractVersion.trim() || "2026-v1",
        adminNotes: reviewNotes.trim(),
      });
      toast.success(
        `Approved ${created.organizationName || created.contactName} (${created.partnerCode}).`,
      );
      setSelectedApp(null);
    } catch (err: any) {
      toast.error(
        `Failed to approve partner: ${err?.message || "Unknown error"}`,
      );
    } finally {
      setAppSaving(false);
    }
  };

  const handleConfirmDeleteApp = async () => {
    if (!deleteAppTarget) return;
    setDeletingApp(true);
    try {
      await deletePartnerApplication(deleteAppTarget.id, deleteAppTarget.email);
      toast.success(
        `Deleted partner application for ${deleteAppTarget.organizationName || deleteAppTarget.contactName}.`,
      );
      if (selectedApp?.id === deleteAppTarget.id) setSelectedApp(null);
      setDeleteAppTarget(null);
    } catch (err: any) {
      toast.error(
        `Failed to delete application: ${err?.message || "Unknown error"}`,
      );
    } finally {
      setDeletingApp(false);
    }
  };

  const openEditPartnerModal = (partner: PartnerRecord) => {
    setEditPartnerTarget(partner);
    setEditPartnerTier(partner.tier);
    setEditPartnerRate(String(partner.commissionRatePct));
    setEditPartnerStatus(partner.status);
    setEditPartnerContractVersion(partner.contractVersion || "2026-v1");
  };

  const handleSavePartnerEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPartnerTarget) return;
    const rate = Number(editPartnerRate);
    if (!Number.isFinite(rate) || rate < 0 || rate > 50) {
      toast.error("Commission rate must be between 0% and 50%.");
      return;
    }
    setPartnerSaving(true);
    try {
      const updated = await updatePartnerRecord(editPartnerTarget.id, {
        tier: editPartnerTier,
        commissionRatePct: rate,
        status: editPartnerStatus,
        contractVersion: editPartnerContractVersion.trim() || "2026-v1",
      });
      toast.success(`Updated partner ${updated.partnerCode}.`);
      setEditPartnerTarget(null);
    } catch (err: any) {
      toast.error(
        `Failed to update partner: ${err?.message || "Unknown error"}`,
      );
    } finally {
      setPartnerSaving(false);
    }
  };

  const openEditReferralModal = (ref: PartnerReferralItem) => {
    setEditRefTarget(ref);
    setEditRefStatus(ref.status);
    setEditRefCommission(String(ref.commissionAmountEur ?? 0));
    setEditRefPayoutStatus(ref.payoutStatus);
    setEditRefNotes(ref.notes || "");
  };

  const handleSaveReferralEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editRefTarget) return;
    const amount = Number(editRefCommission);
    if (!Number.isFinite(amount) || amount < 0) {
      toast.error("Commission amount must be 0 or greater.");
      return;
    }
    setRefSaving(true);
    try {
      await updatePartnerReferral(editRefTarget.id, {
        status: editRefStatus,
        commissionAmountEur: amount,
        payoutStatus: editRefPayoutStatus,
        notes: editRefNotes.trim() || null,
      });
      toast.success(`Updated referral for ${editRefTarget.candidateName}.`);
      setEditRefTarget(null);
    } catch (err: any) {
      toast.error(
        `Failed to update referral: ${err?.message || "Unknown error"}`,
      );
    } finally {
      setRefSaving(false);
    }
  };

  const handleCopyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`Copied ${label}.`);
    } catch {
      toast.error(`Could not copy ${label}.`);
    }
  };

  const handleExportPartnersCsv = () => {
    if (filteredPartners.length === 0) return;
    const csv = buildPartnersCsv(filteredPartners);
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`Move2Deutschland_Partners_${dateStamp}.csv`, csv);
    toast.success(
      `Exported ${filteredPartners.length} partner${filteredPartners.length === 1 ? "" : "s"} to CSV.`,
    );
  };

  const handleExportReferralsCsv = () => {
    if (filteredReferrals.length === 0) return;
    const csv = buildReferralsCsv(filteredReferrals, partnerLookup);
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`Move2Deutschland_Partner_Referrals_${dateStamp}.csv`, csv);
    toast.success(
      `Exported ${filteredReferrals.length} referral${filteredReferrals.length === 1 ? "" : "s"} to CSV.`,
    );
  };

  const selectedWebsiteHref = sanitizeWebsiteUrl(selectedApp?.website);

  return (
    <div className="space-y-6">
      {/* Top Summary Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Handshake className="w-5 h-5 text-[#003153] dark:text-[#FFCC00]" aria-hidden="true" />
              Partners &amp; Referral Program
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review independent agent &amp; institutional applications, manage approved partner tiers, and track referral payouts.
          </p>
        </div>

        {/* Accessible Sub-Tabs */}
        <div
          role="tablist"
          aria-label="Partner management sections"
          className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 flex-wrap"
        >
          {(
            [
              {
                id: "applications" as const,
                label: "Applications",
                count: applications.length,
                highlight: pendingAppsCount > 0 ? pendingAppsCount : 0,
              },
              {
                id: "partners" as const,
                label: "Approved Partners",
                count: partners.length,
                highlight: 0,
              },
              {
                id: "referrals" as const,
                label: "Referrals & Payouts",
                count: referrals.length,
                highlight: 0,
              },
            ]
          ).map((tab) => {
            const isSelected = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`partners-subtab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`partners-panel-${tab.id}`}
                onClick={() => setActiveSubTab(tab.id)}
                className={`min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  isSelected
                    ? "bg-[#003153] text-[#FFCC00] shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                    tab.highlight > 0
                      ? "bg-amber-500 text-white"
                      : isSelected
                        ? "bg-white/20 text-white"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {tab.highlight > 0 ? `${tab.highlight} new` : tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-TAB 1: APPLICATIONS                                           */}
      {/* ================================================================= */}
      {activeSubTab === "applications" && (
        <div
          id="partners-panel-applications"
          role="tabpanel"
          aria-labelledby="partners-subtab-applications"
          className="space-y-5"
        >
          {/* Search & Filters */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
            <div className="relative w-full lg:w-80">
              <label htmlFor="partner-apps-search" className="sr-only">
                Search applications by name, email, organization, or country
              </label>
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="partner-apps-search"
                type="search"
                placeholder="Search name, email, org, country..."
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                className="w-full min-h-10 pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#003153] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="partner-apps-type-filter"
                  className="text-xs font-semibold text-slate-500"
                >
                  Track:
                </label>
                <select
                  id="partner-apps-type-filter"
                  value={appTypeFilter}
                  onChange={(e) => setAppTypeFilter(e.target.value as TypeFilter)}
                  className="min-h-10 px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-[#003153]"
                >
                  <option value="all">All Tracks</option>
                  <option value="independent_agent">Independent Agent</option>
                  <option value="institutional">Institutional</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="partner-apps-status-filter"
                  className="text-xs font-semibold text-slate-500"
                >
                  Status:
                </label>
                <select
                  id="partner-apps-status-filter"
                  value={appStatusFilter}
                  onChange={(e) =>
                    setAppStatusFilter(e.target.value as AppStatusFilter)
                  }
                  className="min-h-10 px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-[#003153]"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <span className="text-xs font-semibold text-slate-500" role="status">
                {filteredApplications.length} of {applications.length}
              </span>
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {applications.length === 0 ? (
              <div className="py-16 px-4 text-center text-slate-400">
                <Handshake className="w-10 h-10 mx-auto mb-3 opacity-30" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No partner applications yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  New agent and institutional inquiries submitted on /partners will appear here in real time.
                </p>
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="py-14 px-4 text-center text-slate-400">
                <Search className="w-9 h-9 mx-auto mb-3 opacity-30" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No applications match your filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAppSearch("");
                    setAppTypeFilter("all");
                    setAppStatusFilter("all");
                  }}
                  className="mt-3 text-xs font-bold text-[#003153] dark:text-[#FFCC00] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Applicant / Organization</th>
                      <th className="px-5 py-3.5">Track</th>
                      <th className="px-5 py-3.5">Country</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Submitted</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {filteredApplications.map((app) => (
                      <tr
                        key={app.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            {app.partnerType === "institutional" ? (
                              <Building2 className="w-4 h-4 text-indigo-500 shrink-0" aria-hidden="true" />
                            ) : (
                              <UserCheck className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
                            )}
                            <span>{app.organizationName || app.contactName}</span>
                          </div>
                          {app.organizationName && (
                            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {app.contactName}
                            </div>
                          )}
                          <div className="text-xs text-slate-500 font-mono mt-0.5 break-all">
                            {app.email}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${partnerTypeBadgeClass(app.partnerType)}`}
                          >
                            {formatPartnerTypeLabel(app.partnerType)}
                          </span>
                          {app.estimatedAnnualVolume && (
                            <div className="text-[11px] text-slate-500 mt-1">
                              Est. {app.estimatedAnnualVolume}/yr
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-700 dark:text-slate-300">
                          <div className="font-medium">{app.country}</div>
                          {app.city && (
                            <div className="text-slate-500">{app.city}</div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border whitespace-nowrap ${appStatusBadgeClass(app.status)}`}
                          >
                            {app.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            {formatDate(app.createdAt)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openReviewModal(app, false)}
                              className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              Review
                            </button>
                            {app.status !== "approved" && (
                              <button
                                type="button"
                                onClick={() => openReviewModal(app, true)}
                                className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#003153] text-[#FFCC00] hover:bg-[#002540] transition-colors"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Approve
                              </button>
                            )}
                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => setDeleteAppTarget(app)}
                                aria-label={`Delete application from ${app.organizationName || app.contactName}`}
                                className="min-h-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: APPROVED PARTNERS                                      */}
      {/* ================================================================= */}
      {activeSubTab === "partners" && (
        <div
          id="partners-panel-partners"
          role="tabpanel"
          aria-labelledby="partners-subtab-partners"
          className="space-y-5"
        >
          {/* Search, Filters & Export */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-sm">
            <div className="relative w-full xl:w-80">
              <label htmlFor="approved-partners-search" className="sr-only">
                Search approved partners by code, name, email, org, or country
              </label>
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="approved-partners-search"
                type="search"
                placeholder="Search code, name, email, org..."
                value={partnerSearch}
                onChange={(e) => setPartnerSearch(e.target.value)}
                className="w-full min-h-10 pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#003153] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="approved-partners-type"
                  className="text-xs font-semibold text-slate-500"
                >
                  Track:
                </label>
                <select
                  id="approved-partners-type"
                  value={partnerTypeFilter}
                  onChange={(e) =>
                    setPartnerTypeFilter(e.target.value as TypeFilter)
                  }
                  className="min-h-10 px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-[#003153]"
                >
                  <option value="all">All Tracks</option>
                  <option value="independent_agent">Independent Agent</option>
                  <option value="institutional">Institutional</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="approved-partners-status"
                  className="text-xs font-semibold text-slate-500"
                >
                  Account:
                </label>
                <select
                  id="approved-partners-status"
                  value={partnerStatusFilter}
                  onChange={(e) =>
                    setPartnerStatusFilter(e.target.value as PartnerStatusFilter)
                  }
                  className="min-h-10 px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:ring-2 focus:ring-[#003153]"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="terminated">Terminated</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleExportPartnersCsv}
                disabled={filteredPartners.length === 0}
                className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#003153] text-[#FFCC00] hover:bg-[#002540] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Approved Partners Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {partners.length === 0 ? (
              <div className="py-16 px-4 text-center text-slate-400">
                <UserCheck className="w-10 h-10 mx-auto mb-3 opacity-30" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No approved partners yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Approve a partner application to generate a referral code and activate their partner portal.
                </p>
              </div>
            ) : filteredPartners.length === 0 ? (
              <div className="py-14 px-4 text-center text-slate-400">
                <Search className="w-9 h-9 mx-auto mb-3 opacity-30" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No partners match your filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPartnerSearch("");
                    setPartnerTypeFilter("all");
                    setPartnerStatusFilter("all");
                  }}
                  className="mt-3 text-xs font-bold text-[#003153] dark:text-[#FFCC00] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Partner Code</th>
                      <th className="px-5 py-3.5">Contact / Org</th>
                      <th className="px-5 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Tier &amp; Rate</th>
                      <th className="px-5 py-3.5">Contract Status</th>
                      <th className="px-5 py-3.5">Account</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {filteredPartners.map((partner) => (
                      <tr
                        key={partner.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <code className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs font-bold text-[#003153] dark:text-[#FFCC00]">
                              {partner.partnerCode}
                            </code>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText(
                                  `https://move2deutschland.com/?ref=${partner.partnerCode}`,
                                  "referral link",
                                )
                              }
                              aria-label={`Copy referral link for ${partner.partnerCode}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-[#003153] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {partner.organizationName || partner.contactName}
                          </div>
                          {partner.organizationName && (
                            <div className="text-xs text-slate-600 dark:text-slate-300">
                              {partner.contactName}
                            </div>
                          )}
                          <div className="text-xs text-slate-500 font-mono break-all">
                            {partner.email}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {partner.country}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${partnerTypeBadgeClass(partner.partnerType)}`}
                          >
                            {formatPartnerTypeLabel(partner.partnerType)}
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize border ${tierBadgeClass(partner.tier)}`}
                            >
                              {partner.tier}
                            </span>
                            <span className="text-xs font-bold text-slate-800 dark:text-white">
                              {Number(partner.commissionRatePct).toFixed(
                                Number.isInteger(partner.commissionRatePct) ? 0 : 1,
                              )}
                              %
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs">
                          {partner.contractAcceptedAt ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                                <FileSignature className="w-3.5 h-3.5" aria-hidden="true" />
                                Signed ({partner.contractVersion})
                              </span>
                              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                                {partner.contractSignedName || "—"}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {formatDate(partner.contractAcceptedAt)}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                Pending signature
                              </span>
                              <div className="text-[11px] text-slate-500">
                                v{partner.contractVersion}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${partnerStatusBadgeClass(partner.status)}`}
                          >
                            {partner.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditPartnerModal(partner)}
                            className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" aria-hidden="true" />
                            Quick Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 3: REFERRALS & PAYOUTS                                    */}
      {/* ================================================================= */}
      {activeSubTab === "referrals" && (
        <div
          id="partners-panel-referrals"
          role="tabpanel"
          aria-labelledby="partners-subtab-referrals"
          className="space-y-5"
        >
          {/* Search, Filters & Export */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative w-full lg:w-80">
                <label htmlFor="partner-refs-search" className="sr-only">
                  Search referrals by candidate or partner
                </label>
                <Search
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="partner-refs-search"
                  type="search"
                  placeholder="Search candidate or partner code..."
                  value={refSearch}
                  onChange={(e) => setRefSearch(e.target.value)}
                  className="w-full min-h-10 pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#003153] dark:text-white"
                />
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <Euro className="w-3.5 h-3.5" aria-hidden="true" />
                  Eligible / Paid: EUR {totalEligibleOrPaidEur.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={handleExportReferralsCsv}
                  disabled={filteredReferrals.length === 0}
                  className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#003153] text-[#FFCC00] hover:bg-[#002540] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="partner-refs-route"
                  className="text-xs font-semibold text-slate-500"
                >
                  Route:
                </label>
                <select
                  id="partner-refs-route"
                  value={refRouteFilter}
                  onChange={(e) =>
                    setRefRouteFilter(e.target.value as RouteFilter)
                  }
                  className="min-h-9 px-2.5 py-1 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                >
                  <option value="all">All Routes</option>
                  {Object.entries(ROUTE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="partner-refs-status"
                  className="text-xs font-semibold text-slate-500"
                >
                  Status:
                </label>
                <select
                  id="partner-refs-status"
                  value={refStatusFilter}
                  onChange={(e) =>
                    setRefStatusFilter(e.target.value as ReferralStatusFilter)
                  }
                  className="min-h-9 px-2.5 py-1 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                >
                  <option value="all">All Statuses</option>
                  {Object.entries(REFERRAL_STATUS_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="partner-refs-payout"
                  className="text-xs font-semibold text-slate-500"
                >
                  Payout:
                </label>
                <select
                  id="partner-refs-payout"
                  value={refPayoutFilter}
                  onChange={(e) =>
                    setRefPayoutFilter(e.target.value as PayoutStatusFilter)
                  }
                  className="min-h-9 px-2.5 py-1 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white"
                >
                  <option value="all">All Payouts</option>
                  <option value="pending">Pending</option>
                  <option value="eligible">Eligible</option>
                  <option value="paid">Paid</option>
                  <option value="void">Void</option>
                </select>
              </div>

              <span className="text-xs font-semibold text-slate-500 ml-auto" role="status">
                {filteredReferrals.length} of {referrals.length}
              </span>
            </div>
          </div>

          {/* Referrals Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {referrals.length === 0 ? (
              <div className="py-16 px-4 text-center text-slate-400">
                <Euro className="w-10 h-10 mx-auto mb-3 opacity-30" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No partner referrals recorded yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Referrals submitted via partner portal or ?ref= links will appear here automatically.
                </p>
              </div>
            ) : filteredReferrals.length === 0 ? (
              <div className="py-14 px-4 text-center text-slate-400">
                <Search className="w-9 h-9 mx-auto mb-3 opacity-30" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No referrals match your filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRefSearch("");
                    setRefRouteFilter("all");
                    setRefStatusFilter("all");
                    setRefPayoutFilter("all");
                  }}
                  className="mt-3 text-xs font-bold text-[#003153] dark:text-[#FFCC00] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Candidate</th>
                      <th className="px-5 py-3.5">Partner Code / Name</th>
                      <th className="px-5 py-3.5">Route</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Commission (EUR)</th>
                      <th className="px-5 py-3.5">Payout Status</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {filteredReferrals.map((ref) => {
                      const partner = partnerLookup[ref.partnerId];
                      return (
                        <tr
                          key={ref.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="px-5 py-4">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {ref.candidateName}
                            </div>
                            <div className="text-xs text-slate-500 font-mono break-all">
                              {ref.candidateEmail}
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-mono text-xs font-bold text-[#003153] dark:text-[#FFCC00]">
                              {partner?.partnerCode || "—"}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300">
                              {partner?.organizationName ||
                                partner?.contactName ||
                                "Unknown Partner"}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {ROUTE_LABELS[ref.route] || ref.route}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${referralStatusBadgeClass(ref.status)}`}
                            >
                              {REFERRAL_STATUS_LABELS[ref.status] || ref.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap">
                            EUR {Number(ref.commissionAmountEur || 0).toFixed(2)}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${payoutStatusBadgeClass(ref.payoutStatus)}`}
                            >
                              {ref.payoutStatus}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {formatDate(ref.createdAt)}
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditReferralModal(ref)}
                              className="min-h-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            >
                              <Edit className="w-3.5 h-3.5" aria-hidden="true" />
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: REVIEW / APPROVE PARTNER APPLICATION                       */}
      {/* ================================================================= */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-partner-app-title"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${partnerTypeBadgeClass(selectedApp.partnerType)}`}
                  >
                    {formatPartnerTypeLabel(selectedApp.partnerType)}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize border ${appStatusBadgeClass(selectedApp.status)}`}
                  >
                    {selectedApp.status.replace("_", " ")}
                  </span>
                </div>
                <h3
                  id="review-partner-app-title"
                  className="text-xl font-bold text-[#003153] dark:text-white"
                >
                  {selectedApp.organizationName || selectedApp.contactName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submitted {formatDateTime(selectedApp.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close application review modal"
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 dark:hover:bg-slate-700"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              {/* All Submitted Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Contact Name
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedApp.contactName}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Email
                  </div>
                  <a
                    href={`mailto:${selectedApp.email}`}
                    className="font-medium text-blue-700 dark:text-blue-400 hover:underline mt-0.5 inline-block break-all"
                  >
                    {selectedApp.email}
                  </a>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Phone
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedApp.phone || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Location
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {[selectedApp.city, selectedApp.country]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Organization Type
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedApp.organizationType
                      ? ORG_TYPE_LABELS[selectedApp.organizationType] ||
                        selectedApp.organizationType
                      : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Website
                  </div>
                  {selectedWebsiteHref ? (
                    <a
                      href={selectedWebsiteHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline mt-0.5 break-all"
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{selectedApp.website}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <div className="text-slate-500 mt-0.5">—</div>
                  )}
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Estimated Annual Volume
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedApp.estimatedAnnualVolume || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Target Sectors
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedApp.targetSectors || "—"}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <div className="text-[11px] font-bold uppercase text-slate-400">
                    Focus Routes
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedApp.focusRoutes.length > 0 ? (
                      selectedApp.focusRoutes.map((route) => (
                        <span
                          key={route}
                          className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                        >
                          {ROUTE_LABELS[route] || route}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">—</span>
                    )}
                  </div>
                </div>
              </div>

              {selectedApp.experienceSummary && (
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500 mb-1">
                    Experience Summary
                  </div>
                  <p className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 whitespace-pre-wrap text-xs leading-relaxed">
                    {selectedApp.experienceSummary}
                  </p>
                </div>
              )}

              <div>
                <div className="text-xs font-bold uppercase text-slate-500 mb-1">
                  Application Message
                </div>
                <p className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 whitespace-pre-wrap text-xs leading-relaxed">
                  {selectedApp.message || "—"}
                </p>
              </div>

              {/* Admin Notes */}
              <div>
                <label
                  htmlFor="partner-app-admin-notes"
                  className="block text-xs font-bold uppercase text-slate-500 mb-1.5"
                >
                  Admin Notes (internal only)
                </label>
                <textarea
                  id="partner-app-admin-notes"
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  rows={3}
                  placeholder="Record vetting findings, license checks, call notes, or approval rationale..."
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-[#003153] resize-none"
                />
              </div>

              {selectedApp.reviewedBy && (
                <p className="text-[11px] text-slate-500">
                  Last reviewed by <span className="font-semibold">{selectedApp.reviewedBy}</span>{" "}
                  on {formatDateTime(selectedApp.reviewedAt)}
                </p>
              )}

              {/* Toggle between Review Status and Approve Partner Flow */}
              {selectedApp.status !== "approved" && (
                <div className="border-t border-slate-200 dark:border-slate-700 pt-5 space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setShowApproveForm(false)}
                      className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        !showApproveForm
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      Update Review Status
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowApproveForm(true)}
                      className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors ${
                        showApproveForm
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Approve Partner
                    </button>
                  </div>

                  {!showApproveForm ? (
                    <div className="flex flex-col sm:flex-row sm:items-end gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                      <div className="flex-1">
                        <label
                          htmlFor="partner-app-status-select"
                          className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                        >
                          Set Application Status
                        </label>
                        <select
                          id="partner-app-status-select"
                          value={reviewStatus}
                          onChange={(e) =>
                            setReviewStatus(
                              e.target.value as "under_review" | "rejected",
                            )
                          }
                          className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                        >
                          <option value="under_review">Under Review</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        disabled={appSaving}
                        onClick={handleSaveApplicationStatus}
                        className="min-h-11 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#003153] text-[#FFCC00] hover:bg-[#002540] disabled:opacity-60 transition-colors"
                      >
                        {appSaving ? "Saving..." : "Save Status"}
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleApproveApplication}
                      className="bg-emerald-50/60 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="approve-partner-tier"
                            className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                          >
                            Initial Tier
                          </label>
                          <select
                            id="approve-partner-tier"
                            value={approveTier}
                            onChange={(e) =>
                              handleTierChangeOnApprove(
                                e.target.value as PartnerTier,
                              )
                            }
                            className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                          >
                            <option value="bronze">Bronze (10% default)</option>
                            <option value="silver">Silver (12.5% default)</option>
                            <option value="gold">Gold (15% default)</option>
                            <option value="strategic">
                              Strategic (Custom / Institutional)
                            </option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="approve-partner-rate"
                            className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                          >
                            Commission Rate (%)
                          </label>
                          <input
                            id="approve-partner-rate"
                            type="number"
                            min="0"
                            max="50"
                            step="0.5"
                            required
                            value={approveRate}
                            onChange={(e) => setApproveRate(e.target.value)}
                            className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="approve-partner-code"
                            className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                          >
                            Custom Partner Code (optional)
                          </label>
                          <div className="flex gap-2">
                            <input
                              id="approve-partner-code"
                              type="text"
                              value={approveCode}
                              onChange={(e) =>
                                setApproveCode(e.target.value.toUpperCase())
                              }
                              placeholder="Auto-generated if blank"
                              className="flex-1 min-h-11 px-3 py-2 text-sm font-mono uppercase rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setApproveCode(generatePartnerCode())
                              }
                              title="Generate random partner code"
                              aria-label="Generate random partner code"
                              className="min-h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                            >
                              <RefreshCw className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="approve-contract-version"
                            className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                          >
                            Agreement Version
                          </label>
                          <input
                            id="approve-contract-version"
                            type="text"
                            value={approveContractVersion}
                            onChange={(e) =>
                              setApproveContractVersion(e.target.value)
                            }
                            className="w-full min-h-11 px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        Approving creates an active partner profile, upgrades a standard candidate account role to <code className="font-mono font-semibold">partner</code> (without downgrading staff), and requires digital contract acceptance before referral submission.
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowApproveForm(false)}
                          className="min-h-11 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={appSaving}
                          className="min-h-11 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors shadow-sm"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          {appSaving ? "Approving..." : "Confirm & Approve Partner"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3">
              {isSuperAdmin ? (
                <button
                  type="button"
                  onClick={() => setDeleteAppTarget(selectedApp)}
                  className="min-h-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Delete Application
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="min-h-10 px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: DELETE PARTNER APPLICATION CONFIRMATION (SUPER ADMIN)      */}
      {/* ================================================================= */}
      {isSuperAdmin && deleteAppTarget && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-partner-app-title"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shrink-0">
                <AlertCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="delete-partner-app-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Delete partner application?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  This will permanently remove the application from{" "}
                  <span className="font-semibold">
                    {deleteAppTarget.organizationName ||
                      deleteAppTarget.contactName}
                  </span>{" "}
                  (<span className="break-all">{deleteAppTarget.email}</span>).
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deletingApp}
                onClick={() => setDeleteAppTarget(null)}
                className="min-h-11 px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingApp}
                onClick={handleConfirmDeleteApp}
                className="min-h-11 px-5 py-2 text-xs font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
              >
                {deletingApp ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: QUICK EDIT APPROVED PARTNER                                */}
      {/* ================================================================= */}
      {editPartnerTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-partner-modal-title"
        >
          <form
            onSubmit={handleSavePartnerEdit}
            className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div>
                <h3
                  id="edit-partner-modal-title"
                  className="text-lg font-bold text-[#003153] dark:text-white"
                >
                  Edit Partner Record
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editPartnerTarget.organizationName ||
                    editPartnerTarget.contactName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditPartnerTarget(null)}
                aria-label="Close edit partner modal"
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div>
                <label
                  htmlFor="edit-partner-code-display"
                  className="block text-xs font-bold text-slate-500 mb-1"
                >
                  Partner Code (read-only)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="edit-partner-code-display"
                    type="text"
                    readOnly
                    value={editPartnerTarget.partnerCode}
                    className="flex-1 min-h-11 px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(editPartnerTarget.partnerCode, "partner code")
                    }
                    className="min-h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Copy partner code"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Partner codes remain fixed after approval to preserve existing referral links.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-partner-tier"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Tier
                  </label>
                  <select
                    id="edit-partner-tier"
                    value={editPartnerTier}
                    onChange={(e) => {
                      const next = e.target.value as PartnerTier;
                      setEditPartnerTier(next);
                      setEditPartnerRate(String(TIER_DEFAULT_RATES[next]));
                    }}
                    className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  >
                    <option value="bronze">Bronze</option>
                    <option value="silver">Silver</option>
                    <option value="gold">Gold</option>
                    <option value="strategic">Strategic</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="edit-partner-rate"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Commission Rate (%)
                  </label>
                  <input
                    id="edit-partner-rate"
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    required
                    value={editPartnerRate}
                    onChange={(e) => setEditPartnerRate(e.target.value)}
                    className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-partner-status"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Account Status
                  </label>
                  <select
                    id="edit-partner-status"
                    value={editPartnerStatus}
                    onChange={(e) =>
                      setEditPartnerStatus(e.target.value as PartnerStatus)
                    }
                    className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="terminated">Terminated</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="edit-partner-contract-version"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Contract Version
                  </label>
                  <input
                    id="edit-partner-contract-version"
                    type="text"
                    required
                    value={editPartnerContractVersion}
                    onChange={(e) =>
                      setEditPartnerContractVersion(e.target.value)
                    }
                    className="w-full min-h-11 px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex justify-end gap-2">
              <button
                type="button"
                disabled={partnerSaving}
                onClick={() => setEditPartnerTarget(null)}
                className="min-h-11 px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={partnerSaving}
                className="min-h-11 px-5 py-2 text-xs font-bold rounded-xl bg-[#003153] text-[#FFCC00] hover:bg-[#002540] disabled:opacity-60 transition-colors"
              >
                {partnerSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: EDIT REFERRAL & PAYOUT                                     */}
      {/* ================================================================= */}
      {editRefTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-referral-modal-title"
        >
          <form
            onSubmit={handleSaveReferralEdit}
            className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div>
                <h3
                  id="edit-referral-modal-title"
                  className="text-lg font-bold text-[#003153] dark:text-white"
                >
                  Update Referral &amp; Payout
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editRefTarget.candidateName} ({editRefTarget.candidateEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditRefTarget(null)}
                aria-label="Close edit referral modal"
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-ref-status"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Referral Status
                  </label>
                  <select
                    id="edit-ref-status"
                    value={editRefStatus}
                    onChange={(e) =>
                      setEditRefStatus(e.target.value as ReferralStatus)
                    }
                    className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  >
                    {Object.entries(REFERRAL_STATUS_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-ref-commission"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Commission Amount (EUR)
                  </label>
                  <input
                    id="edit-ref-commission"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={editRefCommission}
                    onChange={(e) => setEditRefCommission(e.target.value)}
                    className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-ref-payout"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Payout Status
                  </label>
                  <select
                    id="edit-ref-payout"
                    value={editRefPayoutStatus}
                    onChange={(e) =>
                      setEditRefPayoutStatus(e.target.value as PayoutStatus)
                    }
                    className="w-full min-h-11 px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="eligible">Eligible</option>
                    <option value="paid">Paid</option>
                    <option value="void">Void</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-ref-notes"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Notes
                  </label>
                  <textarea
                    id="edit-ref-notes"
                    rows={3}
                    value={editRefNotes}
                    onChange={(e) => setEditRefNotes(e.target.value)}
                    placeholder="Optional payout reference, invoice number, or status notes..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:ring-2 focus:ring-[#003153] resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex justify-end gap-2">
              <button
                type="button"
                disabled={refSaving}
                onClick={() => setEditRefTarget(null)}
                className="min-h-11 px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={refSaving}
                className="min-h-11 px-5 py-2 text-xs font-bold rounded-xl bg-[#003153] text-[#FFCC00] hover:bg-[#002540] disabled:opacity-60 transition-colors"
              >
                {refSaving ? "Saving..." : "Save Referral"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
