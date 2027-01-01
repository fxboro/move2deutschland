import { supabase } from "../lib/supabase";
import { recordAuditLog } from "./adminService";

export type PartnerType = "independent_agent" | "institutional";

export type OrganizationType =
  | "hospital_healthcare"
  | "employer_company"
  | "university_school"
  | "licensed_recruiter"
  | "public_institution"
  | "independent_consultant";

export type PartnerTier = "bronze" | "silver" | "gold" | "strategic";

export type PartnerStatus = "active" | "suspended" | "terminated";

export type PartnerApplicationStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "rejected";

export type ReferralRoute =
  | "study"
  | "opportunity_card"
  | "healthcare_nursing"
  | "vocational_ausbildung"
  | "other";

export type ReferralStatus =
  | "submitted"
  | "contacted"
  | "in_review"
  | "enrolled"
  | "visa_granted"
  | "ineligible"
  | "withdrawn";

export type PayoutStatus = "pending" | "eligible" | "paid" | "void";

export interface PartnerPayoutDetails {
  method?: "sepa_bank" | "swift_wire" | "wise" | "other";
  accountHolderName?: string;
  bankName?: string;
  iban?: string;
  bicSwift?: string;
  accountNumber?: string;
  country?: string;
  currency?: string;
  taxId?: string;
  invoiceEntityName?: string;
  notes?: string;
}

export interface PartnerApplicationItem {
  id: string;
  partnerType: PartnerType;
  userId?: string;
  organizationName?: string;
  organizationType?: OrganizationType;
  contactName: string;
  email: string;
  phone?: string;
  country: string;
  city?: string;
  website?: string;
  estimatedAnnualVolume?: string;
  focusRoutes: ReferralRoute[];
  targetSectors?: string;
  experienceSummary?: string;
  message: string;
  status: PartnerApplicationStatus;
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerRecord {
  id: string;
  userId?: string;
  applicationId?: string;
  partnerType: PartnerType;
  partnerCode: string;
  tier: PartnerTier;
  commissionRatePct: number;
  organizationName?: string;
  contactName: string;
  email: string;
  phone?: string;
  country: string;
  status: PartnerStatus;
  contractVersion: string;
  contractAcceptedAt?: string;
  contractSignedName?: string;
  payoutDetails: PartnerPayoutDetails;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerReferralItem {
  id: string;
  partnerId: string;
  candidateUserId?: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  route: ReferralRoute;
  status: ReferralStatus;
  commissionAmountEur: number;
  payoutStatus: PayoutStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitPartnerApplicationInput {
  partnerType: PartnerType;
  userId?: string | null;
  organizationName?: string;
  organizationType?: OrganizationType | null;
  contactName: string;
  email: string;
  phone?: string;
  country: string;
  city?: string;
  website?: string;
  estimatedAnnualVolume?: string;
  focusRoutes?: ReferralRoute[];
  targetSectors?: string;
  experienceSummary?: string;
  message: string;
}

export interface SubmitPartnerReferralInput {
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  route: ReferralRoute;
  notes?: string;
}

export interface ApprovePartnerApplicationOptions {
  tier?: PartnerTier;
  commissionRatePct?: number;
  partnerCode?: string;
  contractVersion?: string;
  adminNotes?: string;
}

export interface UpdatePartnerRecordInput {
  partnerType?: PartnerType;
  tier?: PartnerTier;
  commissionRatePct?: number;
  status?: PartnerStatus;
  organizationName?: string | null;
  contactName?: string;
  phone?: string | null;
  country?: string;
  contractVersion?: string;
  payoutDetails?: PartnerPayoutDetails;
}

export interface UpdatePartnerReferralInput {
  status?: ReferralStatus;
  commissionAmountEur?: number;
  payoutStatus?: PayoutStatus;
  route?: ReferralRoute;
  notes?: string | null;
}

const REFERRAL_STORAGE_KEY = "m2d_partner_ref";
const REFERRAL_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90-day attribution window
const PARTNER_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

interface StoredReferralPayload {
  code: string;
  capturedAt: number;
  expiresAt: number;
}

export function mapPartnerApplicationRow(row: any): PartnerApplicationItem {
  return {
    id: row.id,
    partnerType: (row.partner_type as PartnerType) || "independent_agent",
    userId: row.user_id || undefined,
    organizationName: row.organization_name || undefined,
    organizationType: (row.organization_type as OrganizationType) || undefined,
    contactName: row.contact_name || "",
    email: row.email || "",
    phone: row.phone || undefined,
    country: row.country || "",
    city: row.city || undefined,
    website: row.website || undefined,
    estimatedAnnualVolume: row.estimated_annual_volume || undefined,
    focusRoutes: Array.isArray(row.focus_routes) ? (row.focus_routes as ReferralRoute[]) : [],
    targetSectors: row.target_sectors || undefined,
    experienceSummary: row.experience_summary || undefined,
    message: row.message || "",
    status: (row.status as PartnerApplicationStatus) || "pending",
    adminNotes: row.admin_notes || undefined,
    reviewedBy: row.reviewed_by || undefined,
    reviewedAt: row.reviewed_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPartnerRow(row: any): PartnerRecord {
  return {
    id: row.id,
    userId: row.user_id || undefined,
    applicationId: row.application_id || undefined,
    partnerType: (row.partner_type as PartnerType) || "independent_agent",
    partnerCode: row.partner_code || "",
    tier: (row.tier as PartnerTier) || "bronze",
    commissionRatePct: Number(row.commission_rate_pct ?? 10),
    organizationName: row.organization_name || undefined,
    contactName: row.contact_name || "",
    email: row.email || "",
    phone: row.phone || undefined,
    country: row.country || "",
    status: (row.status as PartnerStatus) || "active",
    contractVersion: row.contract_version || "2026-v1",
    contractAcceptedAt: row.contract_accepted_at || undefined,
    contractSignedName: row.contract_signed_name || undefined,
    payoutDetails:
      row.payout_details && typeof row.payout_details === "object"
        ? (row.payout_details as PartnerPayoutDetails)
        : {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapPartnerReferralRow(row: any): PartnerReferralItem {
  return {
    id: row.id,
    partnerId: row.partner_id,
    candidateUserId: row.candidate_user_id || undefined,
    candidateName: row.candidate_name || "",
    candidateEmail: row.candidate_email || "",
    candidatePhone: row.candidate_phone || undefined,
    route: (row.route as ReferralRoute) || "study",
    status: (row.status as ReferralStatus) || "submitted",
    commissionAmountEur: Number(row.commission_amount_eur ?? 0),
    payoutStatus: (row.payout_status as PayoutStatus) || "pending",
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function generatePartnerCode(prefix = "M2D"): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = "";
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += PARTNER_CODE_ALPHABET[bytes[i] % PARTNER_CODE_ALPHABET.length];
  }
  return `${prefix}-${suffix}`;
}

function getSafeLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Public / Authenticated Partner Application Submission
// ---------------------------------------------------------------------------

/**
 * Submits a new partnership application (works for both guests/anon and signed-in users).
 * Does not call .select() so anon submissions never require SELECT permissions.
 */
export async function submitPartnerApplication(
  input: SubmitPartnerApplicationInput,
): Promise<{ id?: string }> {
  let resolvedUserId: string | null = input.userId ?? null;
  if (!resolvedUserId) {
    try {
      const { data } = await supabase.auth.getUser();
      resolvedUserId = data.user?.id ?? null;
    } catch {
      resolvedUserId = null;
    }
  }

  const generatedId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : undefined;

  const payload: Record<string, unknown> = {
    partner_type: input.partnerType,
    user_id: resolvedUserId,
    organization_name: input.organizationName?.trim() || null,
    organization_type: input.organizationType || null,
    contact_name: input.contactName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    country: input.country.trim(),
    city: input.city?.trim() || null,
    website: input.website?.trim() || null,
    estimated_annual_volume: input.estimatedAnnualVolume?.trim() || null,
    focus_routes: input.focusRoutes ?? [],
    target_sectors: input.targetSectors?.trim() || null,
    experience_summary: input.experienceSummary?.trim() || null,
    message: input.message.trim(),
    status: "pending",
    admin_notes: null,
    reviewed_by: null,
    reviewed_at: null,
  };

  if (generatedId) {
    payload.id = generatedId;
  }

  const { error } = await supabase.from("partner_applications").insert(payload);
  if (error) throw error;

  return { id: generatedId };
}

// ---------------------------------------------------------------------------
// Partner Portal Helpers
// ---------------------------------------------------------------------------

/**
 * Returns the signed-in user's active/registered partner record, or null.
 */
export async function getMyPartnerProfile(userId?: string): Promise<PartnerRecord | null> {
  let uid = userId;
  if (!uid) {
    const { data } = await supabase.auth.getUser();
    uid = data.user?.id;
  }
  if (!uid) return null;

  const { data, error } = await supabase
    .from("partners")
    .select("*")
    .eq("user_id", uid)
    .maybeSingle();

  if (error) throw error;
  return data ? mapPartnerRow(data) : null;
}

/**
 * Returns partnership applications submitted by the current user (by user_id or email).
 */
export async function getMyPartnerApplications(
  userId?: string,
  email?: string | null,
): Promise<PartnerApplicationItem[]> {
  let uid = userId;
  let resolvedEmail = email ?? undefined;
  if (!uid || !resolvedEmail) {
    const { data } = await supabase.auth.getUser();
    uid = uid || data.user?.id;
    resolvedEmail = resolvedEmail || data.user?.email || undefined;
  }
  if (!uid && !resolvedEmail) return [];

  let query = supabase
    .from("partner_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (uid && resolvedEmail) {
    query = query.or(`user_id.eq.${uid},email.ilike.${resolvedEmail.trim().toLowerCase()}`);
  } else if (uid) {
    query = query.eq("user_id", uid);
  } else if (resolvedEmail) {
    query = query.ilike("email", resolvedEmail.trim().toLowerCase());
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapPartnerApplicationRow);
}

/**
 * Records partner acceptance of the current Partner Agreement version.
 */
export async function acceptPartnerContract(
  partnerId: string,
  signedName: string,
  contractVersion = "2026-v1",
): Promise<PartnerRecord> {
  const trimmedName = signedName.trim();
  if (!trimmedName) {
    throw new Error("Signed legal name is required to accept the partner agreement.");
  }

  const { data, error } = await supabase
    .from("partners")
    .update({
      contract_version: contractVersion,
      contract_signed_name: trimmedName,
      contract_accepted_at: new Date().toISOString(),
    })
    .eq("id", partnerId)
    .select("*")
    .single();

  if (error) throw error;
  return mapPartnerRow(data);
}

/**
 * Updates a partner's payout details and optional contact profile fields.
 */
export async function updatePartnerPayoutDetails(
  partnerId: string,
  payoutDetails: PartnerPayoutDetails,
  profileUpdates?: { phone?: string; organizationName?: string },
): Promise<PartnerRecord> {
  const updatePayload: Record<string, unknown> = {
    payout_details: payoutDetails,
  };
  if (profileUpdates?.phone !== undefined) {
    updatePayload.phone = profileUpdates.phone.trim() || null;
  }
  if (profileUpdates?.organizationName !== undefined) {
    updatePayload.organization_name = profileUpdates.organizationName.trim() || null;
  }

  const { data, error } = await supabase
    .from("partners")
    .update(updatePayload)
    .eq("id", partnerId)
    .select("*")
    .single();

  if (error) throw error;
  return mapPartnerRow(data);
}

/**
 * Submits a manual candidate referral from the partner portal.
 */
export async function submitPartnerReferral(
  partnerId: string,
  input: SubmitPartnerReferralInput,
): Promise<PartnerReferralItem> {
  const { data, error } = await supabase
    .from("partner_referrals")
    .insert({
      partner_id: partnerId,
      candidate_name: input.candidateName.trim(),
      candidate_email: input.candidateEmail.trim().toLowerCase(),
      candidate_phone: input.candidatePhone?.trim() || null,
      route: input.route,
      status: "submitted",
      commission_amount_eur: 0,
      payout_status: "pending",
      notes: input.notes?.trim() || null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapPartnerReferralRow(data);
}

/**
 * Subscribes to a partner's own referrals in real time.
 */
export function subscribeToMyPartnerReferrals(
  partnerId: string,
  onUpdate: (referrals: PartnerReferralItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("partner_referrals")
      .select("*")
      .eq("partner_id", partnerId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Partner referrals fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapPartnerReferralRow));
  };

  load();
  const channel = supabase
    .channel(`partner-referrals-${partnerId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "partner_referrals",
        filter: `partner_id=eq.${partnerId}`,
      },
      () => {
        load();
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ---------------------------------------------------------------------------
// Referral Link Attribution Helpers (?ref=M2D-XXXXXX)
// ---------------------------------------------------------------------------

/**
 * Captures ?ref= (or ?partner_ref=) from the URL query string and stores it in
 * localStorage with a 90-day attribution window.
 */
export function captureReferralFromUrl(search?: string): string | null {
  const queryString =
    search !== undefined
      ? search
      : typeof window !== "undefined"
        ? window.location.search
        : "";
  if (!queryString) return null;

  const params = new URLSearchParams(queryString);
  const raw = (params.get("ref") || params.get("partner_ref") || "").trim().toUpperCase();
  if (!raw || !/^[A-Z0-9][A-Z0-9_-]{3,31}$/.test(raw)) {
    return null;
  }

  const storage = getSafeLocalStorage();
  if (storage) {
    const now = Date.now();
    const payload: StoredReferralPayload = {
      code: raw,
      capturedAt: now,
      expiresAt: now + REFERRAL_TTL_MS,
    };
    storage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(payload));
  }
  return raw;
}

/**
 * Returns the active stored partner referral code if within the 90-day window.
 */
export function getStoredReferralCode(): string | null {
  const storage = getSafeLocalStorage();
  if (!storage) return null;
  const raw = storage.getItem(REFERRAL_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredReferralPayload>;
    if (!parsed.code || typeof parsed.code !== "string") {
      storage.removeItem(REFERRAL_STORAGE_KEY);
      return null;
    }
    if (typeof parsed.expiresAt === "number" && Date.now() > parsed.expiresAt) {
      storage.removeItem(REFERRAL_STORAGE_KEY);
      return null;
    }
    return parsed.code.trim().toUpperCase();
  } catch {
    storage.removeItem(REFERRAL_STORAGE_KEY);
    return null;
  }
}

/**
 * Clears any stored referral code from localStorage.
 */
export function clearStoredReferralCode(): void {
  getSafeLocalStorage()?.removeItem(REFERRAL_STORAGE_KEY);
}

/**
 * Attributes a newly signed-up / signed-in candidate to a partner code via the
 * SECURITY DEFINER RPC public.register_referral_by_code.
 */
export async function attributeCandidateReferral(input: {
  candidateName: string;
  candidateEmail: string;
  route?: ReferralRoute;
  partnerCode?: string;
}): Promise<string | null> {
  const code = (input.partnerCode || getStoredReferralCode() || "").trim().toUpperCase();
  if (!code) return null;

  const { data, error } = await supabase.rpc("register_referral_by_code", {
    p_partner_code: code,
    p_candidate_name: input.candidateName.trim() || "Candidate",
    p_candidate_email: input.candidateEmail.trim().toLowerCase(),
    p_route: input.route || "study",
  });

  if (error) {
    console.warn("Referral attribution skipped:", error.message);
    return null;
  }

  clearStoredReferralCode();
  return typeof data === "string" ? data : null;
}

// ---------------------------------------------------------------------------
// Admin Subscriptions & Management Helpers
// ---------------------------------------------------------------------------

/**
 * Subscribes to all public.partner_applications in real time (counselor/super_admin).
 */
export function subscribeToPartnerApplications(
  onUpdate: (apps: PartnerApplicationItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("partner_applications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Partner applications fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapPartnerApplicationRow));
  };

  load();
  const channel = supabase
    .channel("admin-partner-applications")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "partner_applications" },
      () => {
        load();
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribes to all public.partners in real time (counselor/super_admin).
 */
export function subscribeToPartners(
  onUpdate: (partners: PartnerRecord[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("partners")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Partners fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapPartnerRow));
  };

  load();
  const channel = supabase
    .channel("admin-partners")
    .on("postgres_changes", { event: "*", schema: "public", table: "partners" }, () => {
      load();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribes to all public.partner_referrals in real time (counselor/super_admin).
 */
export function subscribeToAllPartnerReferrals(
  onUpdate: (referrals: PartnerReferralItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("partner_referrals")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("All partner referrals fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapPartnerReferralRow));
  };

  load();
  const channel = supabase
    .channel("admin-partner-referrals")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "partner_referrals" },
      () => {
        load();
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Approves a partner application: creates (or updates) a public.partners row,
 * marks the application approved, upgrades regular candidate profiles.role to
 * 'partner' without downgrading staff, and records an audit log entry.
 */
export async function approvePartnerApplication(
  application: PartnerApplicationItem,
  options?: ApprovePartnerApplicationOptions,
): Promise<PartnerRecord> {
  const { data: authData } = await supabase.auth.getUser();
  const reviewer = authData.user?.email || "Admin";
  const nowIso = new Date().toISOString();

  // Resolve matching user account if the applicant submitted as a guest or registered later
  let targetUserId: string | null = application.userId || null;
  let existingRole: string | null = null;
  if (targetUserId) {
    const { data: prof } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", targetUserId)
      .maybeSingle();
    existingRole = prof?.role || null;
  } else if (application.email) {
    const { data: prof } = await supabase
      .from("profiles")
      .select("id, role")
      .ilike("email", application.email.trim().toLowerCase())
      .maybeSingle();
    if (prof?.id) {
      targetUserId = prof.id;
      existingRole = prof.role || null;
    }
  }

  const tier: PartnerTier =
    options?.tier ?? (application.partnerType === "institutional" ? "strategic" : "bronze");
  const commissionRatePct =
    options?.commissionRatePct ?? (application.partnerType === "institutional" ? 12 : 10);
  const contractVersion = options?.contractVersion || "2026-v1";

  // Check if a partner row already exists for this application or user
  let existingPartnerRow: any = null;
  const { data: byApp } = await supabase
    .from("partners")
    .select("*")
    .eq("application_id", application.id)
    .maybeSingle();
  existingPartnerRow = byApp;

  if (!existingPartnerRow && targetUserId) {
    const { data: byUser } = await supabase
      .from("partners")
      .select("*")
      .eq("user_id", targetUserId)
      .maybeSingle();
    existingPartnerRow = byUser;
  }

  let partnerRow: any;
  if (existingPartnerRow) {
    const { data: updated, error: updateErr } = await supabase
      .from("partners")
      .update({
        application_id: application.id,
        user_id: targetUserId ?? existingPartnerRow.user_id,
        partner_type: application.partnerType,
        tier,
        commission_rate_pct: commissionRatePct,
        organization_name: application.organizationName || existingPartnerRow.organization_name,
        contact_name: application.contactName,
        email: application.email.trim().toLowerCase(),
        phone: application.phone || existingPartnerRow.phone,
        country: application.country,
        status: "active",
        contract_version: contractVersion,
      })
      .eq("id", existingPartnerRow.id)
      .select("*")
      .single();
    if (updateErr) throw updateErr;
    partnerRow = updated;
  } else {
    const partnerCode = options?.partnerCode?.trim().toUpperCase() || generatePartnerCode();
    const { data: inserted, error: insertErr } = await supabase
      .from("partners")
      .insert({
        user_id: targetUserId,
        application_id: application.id,
        partner_type: application.partnerType,
        partner_code: partnerCode,
        tier,
        commission_rate_pct: commissionRatePct,
        organization_name: application.organizationName || null,
        contact_name: application.contactName,
        email: application.email.trim().toLowerCase(),
        phone: application.phone || null,
        country: application.country,
        status: "active",
        contract_version: contractVersion,
      })
      .select("*")
      .single();
    if (insertErr) throw insertErr;
    partnerRow = inserted;
  }

  // Mark application as approved
  const appUpdate: Record<string, unknown> = {
    status: "approved",
    reviewed_by: reviewer,
    reviewed_at: nowIso,
  };
  if (options?.adminNotes !== undefined) {
    appUpdate.admin_notes = options.adminNotes;
  }
  const { error: appErr } = await supabase
    .from("partner_applications")
    .update(appUpdate)
    .eq("id", application.id);
  if (appErr) throw appErr;

  // Promote user's profile role to 'partner' only if currently a standard 'user'
  if (targetUserId && existingRole === "user") {
    const { error: roleErr } = await supabase
      .from("profiles")
      .update({
        role: "partner",
        role_assigned_at: nowIso,
        role_assigned_by: reviewer,
      })
      .eq("id", targetUserId);
    if (roleErr) {
      console.warn("Partner profile role promotion warning:", roleErr.message);
    }
  }

  const partner = mapPartnerRow(partnerRow);
  await recordAuditLog(
    `Approved partner application (${partner.partnerCode})`,
    partner.id,
    `${partner.contactName} <${partner.email}> - ${partner.tier} (${partner.commissionRatePct}%)`,
  );

  return partner;
}

/**
 * Updates a partner application's review status and optional admin notes.
 */
export async function updatePartnerApplicationStatus(
  applicationId: string,
  status: PartnerApplicationStatus,
  adminNotes?: string,
): Promise<void> {
  const { data: authData } = await supabase.auth.getUser();
  const reviewer = authData.user?.email || "Admin";

  const updatePayload: Record<string, unknown> = {
    status,
    reviewed_by: reviewer,
    reviewed_at: new Date().toISOString(),
  };
  if (adminNotes !== undefined) {
    updatePayload.admin_notes = adminNotes;
  }

  const { error } = await supabase
    .from("partner_applications")
    .update(updatePayload)
    .eq("id", applicationId);
  if (error) throw error;

  await recordAuditLog(`Partner application marked as ${status}`, applicationId);
}

/**
 * Updates an active/existing partner record (counselor/super_admin).
 */
export async function updatePartnerRecord(
  partnerId: string,
  updates: UpdatePartnerRecordInput,
): Promise<PartnerRecord> {
  const payload: Record<string, unknown> = {};
  if (updates.partnerType !== undefined) payload.partner_type = updates.partnerType;
  if (updates.tier !== undefined) payload.tier = updates.tier;
  if (updates.commissionRatePct !== undefined) {
    payload.commission_rate_pct = updates.commissionRatePct;
  }
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.organizationName !== undefined) {
    payload.organization_name = updates.organizationName;
  }
  if (updates.contactName !== undefined) payload.contact_name = updates.contactName;
  if (updates.phone !== undefined) payload.phone = updates.phone;
  if (updates.country !== undefined) payload.country = updates.country;
  if (updates.contractVersion !== undefined) payload.contract_version = updates.contractVersion;
  if (updates.payoutDetails !== undefined) payload.payout_details = updates.payoutDetails;

  const { data, error } = await supabase
    .from("partners")
    .update(payload)
    .eq("id", partnerId)
    .select("*")
    .single();
  if (error) throw error;

  const mapped = mapPartnerRow(data);
  await recordAuditLog(
    `Updated partner record (${mapped.partnerCode})`,
    partnerId,
    `status=${mapped.status}, tier=${mapped.tier}, rate=${mapped.commissionRatePct}%`,
  );
  return mapped;
}

/**
 * Updates a referral's lifecycle status, commission amount, payout status, or notes (counselor/super_admin).
 */
export async function updatePartnerReferral(
  referralId: string,
  updates: UpdatePartnerReferralInput,
): Promise<PartnerReferralItem> {
  const payload: Record<string, unknown> = {};
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.commissionAmountEur !== undefined) {
    payload.commission_amount_eur = updates.commissionAmountEur;
  }
  if (updates.payoutStatus !== undefined) payload.payout_status = updates.payoutStatus;
  if (updates.route !== undefined) payload.route = updates.route;
  if (updates.notes !== undefined) payload.notes = updates.notes;

  const { data, error } = await supabase
    .from("partner_referrals")
    .update(payload)
    .eq("id", referralId)
    .select("*")
    .single();
  if (error) throw error;

  const mapped = mapPartnerReferralRow(data);
  await recordAuditLog(
    `Updated partner referral (${mapped.status} / ${mapped.payoutStatus})`,
    referralId,
    `${mapped.candidateName} - EUR ${mapped.commissionAmountEur.toFixed(2)}`,
  );
  return mapped;
}

/**
 * Deletes a partner application (Super Admin only via RLS).
 */
export async function deletePartnerApplication(
  applicationId: string,
  email?: string,
): Promise<void> {
  const { error } = await supabase
    .from("partner_applications")
    .delete()
    .eq("id", applicationId);
  if (error) throw error;
  await recordAuditLog("Deleted partner application", applicationId, email);
}

// ---------------------------------------------------------------------------
// CSV Export Builders (RFC 4180 + formula injection guard)
// ---------------------------------------------------------------------------

function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function buildPartnersCsv(partners: PartnerRecord[]): string {
  const headers = [
    "Partner Code",
    "Type",
    "Organization",
    "Contact Name",
    "Email",
    "Phone",
    "Country",
    "Tier",
    "Commission Rate (%)",
    "Status",
    "Contract Version",
    "Contract Accepted At",
    "Created At",
  ];
  const rows = partners.map((p) =>
    [
      sanitizeCsvCell(p.partnerCode),
      sanitizeCsvCell(p.partnerType),
      sanitizeCsvCell(p.organizationName || ""),
      sanitizeCsvCell(p.contactName),
      sanitizeCsvCell(p.email),
      sanitizeCsvCell(p.phone || ""),
      sanitizeCsvCell(p.country),
      sanitizeCsvCell(p.tier),
      sanitizeCsvCell(p.commissionRatePct.toFixed(2)),
      sanitizeCsvCell(p.status),
      sanitizeCsvCell(p.contractVersion),
      sanitizeCsvCell(p.contractAcceptedAt || ""),
      sanitizeCsvCell(p.createdAt),
    ].join(","),
  );
  return [headers.join(","), ...rows].join("\n");
}

export function buildReferralsCsv(
  referrals: PartnerReferralItem[],
  partnerLookup?: Record<string, PartnerRecord>,
): string {
  const headers = [
    "Referral ID",
    "Partner Code",
    "Partner Name",
    "Candidate Name",
    "Candidate Email",
    "Candidate Phone",
    "Route",
    "Status",
    "Commission (EUR)",
    "Payout Status",
    "Notes",
    "Created At",
  ];
  const rows = referrals.map((r) => {
    const partner = partnerLookup?.[r.partnerId];
    return [
      sanitizeCsvCell(r.id),
      sanitizeCsvCell(partner?.partnerCode || r.partnerId),
      sanitizeCsvCell(partner?.organizationName || partner?.contactName || ""),
      sanitizeCsvCell(r.candidateName),
      sanitizeCsvCell(r.candidateEmail),
      sanitizeCsvCell(r.candidatePhone || ""),
      sanitizeCsvCell(r.route),
      sanitizeCsvCell(r.status),
      sanitizeCsvCell(r.commissionAmountEur.toFixed(2)),
      sanitizeCsvCell(r.payoutStatus),
      sanitizeCsvCell(r.notes || ""),
      sanitizeCsvCell(r.createdAt),
    ].join(",");
  });
  return [headers.join(","), ...rows].join("\n");
}
