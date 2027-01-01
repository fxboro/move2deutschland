import { supabase } from "../lib/supabase";
import { AdminRole } from "../utils/auth";

export interface UserItem {
  id: string;
  uid?: string;
  email: string;
  displayName?: string;
  status?: string;
  archived?: boolean;
  role?: AdminRole;
  adminNotes?: string;
  createdAt?: any;
  profile?: {
    name?: string;
    email?: string;
    whatsapp?: string;
    cgpa?: string | number;
    germanGrade?: string | number;
    fieldOfInterest?: string;
    institution?: string;
    isHighPriority?: boolean;
  };
  documents?: Record<
    string,
    {
      path?: string;
      url?: string;
      status?: "verified" | "action_required" | "pending";
      feedback?: string;
      uploadedAt?: string;
    }
  >;
  opportunityCard?: any;
  activityLog?: Array<{
    action: string;
    timestamp: string;
    by?: string;
  }>;
}

export interface ApplicationItem {
  id: string;
  uid: string;
  fullName: string;
  email?: string;
  phone?: string;
  nigerianCgpa: number;
  germanGrade: number;
  transcriptUrl?: string;
  passportUrl?: string;
  status: "pending" | "submitted" | "under_review" | "approved" | "rejected";
  assignedCounselor?: string;
  notes?: string;
  createdAt: any;
  updatedAt?: any;
}

export interface ContactSubmissionItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: "new" | "in_progress" | "resolved";
  assignedTo?: string;
  adminNotes?: string;
  createdAt: any;
}

export interface TestimonialItem {
  id: string;
  name: string;
  fromLocation: string;
  toLocation: string;
  university: string;
  programme: string;
  quote: string;
  photoUrl?: string;
  approved: boolean;
  createdAt: any;
}

export interface AuditLogItem {
  id: string;
  action: string;
  targetId?: string;
  details?: string;
  by: string;
  timestamp: any;
}

export interface NewsletterSubscriberItem {
  id: string;
  email: string;
  source: string;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: "application" | "inquiry" | "document" | "newsletter" | "system";
  timestamp: string;
  read: boolean;
  linkTab: "candidates" | "applications" | "inquiries" | "newsletter" | "testimonials" | "staff";
  targetId?: string;
}

export function mapProfileRow(row: any): UserItem {
  return {
    id: row.id,
    uid: row.id,
    email: row.email || "",
    displayName: row.display_name || row.profile?.name || "Candidate",
    status: row.status || "pending",
    archived: Boolean(row.archived),
    role: (row.role as AdminRole) || "user",
    adminNotes: row.admin_notes || "",
    createdAt: row.created_at,
    profile: row.profile || {},
    documents: row.documents || {},
    opportunityCard: row.opportunity_card || null,
    activityLog: Array.isArray(row.activity_log) ? row.activity_log : [],
  };
}

function mapApplicationRow(row: any): ApplicationItem {
  return {
    id: row.id,
    uid: row.user_id,
    fullName: row.full_name || "",
    email: row.email || undefined,
    phone: row.phone || undefined,
    nigerianCgpa: Number(row.nigerian_cgpa ?? 0),
    germanGrade: Number(row.german_grade ?? 0),
    transcriptUrl: row.transcript_url || undefined,
    passportUrl: row.passport_url || undefined,
    status: row.status || "pending",
    assignedCounselor: row.assigned_counselor || undefined,
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapContactRow(row: any): ContactSubmissionItem {
  return {
    id: row.id,
    name: row.name || "",
    email: row.email || "",
    phone: row.phone || undefined,
    subject: row.subject || undefined,
    message: row.message || "",
    status: row.status || "new",
    assignedTo: row.assigned_to || undefined,
    adminNotes: row.admin_notes || undefined,
    createdAt: row.created_at,
  };
}

function mapTestimonialRow(row: any): TestimonialItem {
  return {
    id: row.id,
    name: row.name || "",
    fromLocation: row.from_location || "",
    toLocation: row.to_location || "",
    university: row.university || "",
    programme: row.programme || "",
    quote: row.quote || "",
    photoUrl: row.photo_url || undefined,
    approved: Boolean(row.approved),
    createdAt: row.created_at,
  };
}

function mapAuditLogRow(row: any): AuditLogItem {
  return {
    id: row.id,
    action: row.action || "",
    targetId: row.target_id || undefined,
    details: row.details || undefined,
    by: row.by || "Admin",
    timestamp: row.created_at,
  };
}

function mapNewsletterRow(row: any): NewsletterSubscriberItem {
  return {
    id: row.id,
    email: row.email || "",
    source: row.source || "footer",
    createdAt: row.created_at,
  };
}

/**
 * Subscribes to public.profiles in real time.
 */
export function subscribeToUsers(
  onUpdate: (users: UserItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Users fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapProfileRow));
  };

  load();
  const channel = supabase
    .channel("admin-profiles")
    .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
      load();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribes to public.applications in real time.
 */
export function subscribeToApplications(
  onUpdate: (apps: ApplicationItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Applications fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapApplicationRow));
  };

  load();
  const channel = supabase
    .channel("admin-applications")
    .on("postgres_changes", { event: "*", schema: "public", table: "applications" }, () => {
      load();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribes to public.contact_submissions in real time.
 */
export function subscribeToContactSubmissions(
  onUpdate: (inquiries: ContactSubmissionItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("contact_submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Contact inquiries fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapContactRow));
  };

  load();
  const channel = supabase
    .channel("admin-contact-submissions")
    .on("postgres_changes", { event: "*", schema: "public", table: "contact_submissions" }, () => {
      load();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribes to public.testimonials in real time.
 */
export function subscribeToTestimonials(
  onUpdate: (testimonials: TestimonialItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Testimonials fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapTestimonialRow));
  };

  load();
  const channel = supabase
    .channel("admin-testimonials")
    .on("postgres_changes", { event: "*", schema: "public", table: "testimonials" }, () => {
      load();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribes to recent audit logs.
 */
export function subscribeToAuditLogs(
  onUpdate: (logs: AuditLogItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("Audit logs fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapAuditLogRow));
  };

  load();
  const channel = supabase
    .channel("admin-audit-logs")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "audit_logs" }, () => {
      load();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Live multi-table notification listener via Supabase Realtime INSERT events.
 */
export function subscribeToAdminNotifications(
  onNotification: (notif: AdminNotification) => void,
): () => void {
  const channel = supabase
    .channel("admin-notifications")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "applications" }, (payload) => {
      const app = payload.new as any;
      onNotification({
        id: `notif-app-${app.id}-${Date.now()}`,
        title: "New Application Received",
        message: `${app.full_name || "A candidate"} submitted a placement application.`,
        type: "application",
        timestamp: new Date().toISOString(),
        read: false,
        linkTab: "applications",
        targetId: app.id,
      });
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "contact_submissions" }, (payload) => {
      const inquiry = payload.new as any;
      onNotification({
        id: `notif-inquiry-${inquiry.id}-${Date.now()}`,
        title: "New Contact Lead Received",
        message: `${inquiry.name || "A visitor"} submitted an inquiry: "${(inquiry.message || "").slice(0, 40)}..."`,
        type: "inquiry",
        timestamp: new Date().toISOString(),
        read: false,
        linkTab: "inquiries",
        targetId: inquiry.id,
      });
    })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "newsletter_subscribers" }, (payload) => {
      const sub = payload.new as any;
      onNotification({
        id: `notif-newsletter-${sub.id}-${Date.now()}`,
        title: "New Newsletter Subscriber",
        message: `${sub.email || "A visitor"} subscribed via ${sub.source || "footer"}.`,
        type: "newsletter",
        timestamp: new Date().toISOString(),
        read: false,
        linkTab: "newsletter",
        targetId: sub.id,
      });
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Updates application status in Supabase.
 */
export async function updateApplicationStatus(
  appId: string,
  newStatus: "pending" | "under_review" | "approved" | "rejected",
  notes?: string,
): Promise<void> {
  const updatePayload: Record<string, unknown> = { status: newStatus };
  if (notes !== undefined) updatePayload.notes = notes;
  const { error } = await supabase.from("applications").update(updatePayload).eq("id", appId);
  if (error) throw error;
  await recordAuditLog(`Application status updated to ${newStatus}`, appId);
}

/**
 * Updates contact submission status and triage notes.
 */
export async function updateContactStatus(
  submissionId: string,
  status: "new" | "in_progress" | "resolved",
  adminNotes?: string,
): Promise<void> {
  const updatePayload: Record<string, unknown> = { status };
  if (adminNotes !== undefined) updatePayload.admin_notes = adminNotes;
  const { error } = await supabase
    .from("contact_submissions")
    .update(updatePayload)
    .eq("id", submissionId);
  if (error) throw error;
  await recordAuditLog(`Inquiry marked as ${status}`, submissionId);
}

/**
 * Toggles approval status for student testimonials.
 */
export async function toggleTestimonialApproval(
  testimonialId: string,
  currentApproved: boolean,
): Promise<void> {
  const { error } = await supabase
    .from("testimonials")
    .update({ approved: !currentApproved })
    .eq("id", testimonialId);
  if (error) throw error;
  await recordAuditLog(
    `Testimonial ${!currentApproved ? "Approved" : "Unapproved"}`,
    testimonialId,
  );
}

/**
 * Deletes a testimonial (Super Admin only).
 */
export async function deleteTestimonial(testimonialId: string): Promise<void> {
  const { error } = await supabase.from("testimonials").delete().eq("id", testimonialId);
  if (error) throw error;
  await recordAuditLog("Deleted testimonial", testimonialId);
}

/**
 * Creates a new testimonial.
 */
export async function createTestimonial(
  item: Omit<TestimonialItem, "id" | "createdAt">,
): Promise<string> {
  const { data, error } = await supabase
    .from("testimonials")
    .insert({
      name: item.name,
      from_location: item.fromLocation,
      to_location: item.toLocation,
      university: item.university,
      programme: item.programme,
      quote: item.quote,
      photo_url: item.photoUrl || null,
      approved: item.approved,
    })
    .select("id")
    .single();
  if (error) throw error;
  await recordAuditLog(`Created testimonial for ${item.name}`, data.id);
  return data.id;
}

/**
 * Subscribes to public.newsletter_subscribers in real time.
 */
export function subscribeToNewsletterSubscribers(
  onUpdate: (subscribers: NewsletterSubscriberItem[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const load = async () => {
    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Newsletter subscribers fetch error:", error);
      onError?.(new Error(error.message));
      return;
    }
    onUpdate((data || []).map(mapNewsletterRow));
  };

  load();
  const channel = supabase
    .channel("admin-newsletter-subscribers")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "newsletter_subscribers" },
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
 * Deletes a newsletter subscriber (Super Admin only via RLS).
 */
export async function deleteNewsletterSubscriber(
  subscriberId: string,
  email?: string,
): Promise<void> {
  const { error } = await supabase
    .from("newsletter_subscribers")
    .delete()
    .eq("id", subscriberId);
  if (error) throw error;
  await recordAuditLog("Deleted newsletter subscriber", subscriberId, email);
}

/**
 * Escapes a cell for RFC 4180 CSV and guards against formula injection.
 */
function sanitizeCsvCell(value: string): string {
  const raw = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

/**
 * Builds an RFC 4180 CSV string for newsletter subscribers.
 */
export function buildNewsletterCsv(
  subscribers: NewsletterSubscriberItem[],
): string {
  const headers = ["Email", "Source", "Subscribed At"];
  const rows = subscribers.map((s) =>
    [
      sanitizeCsvCell(s.email),
      sanitizeCsvCell(s.source),
      sanitizeCsvCell(s.createdAt),
    ].join(","),
  );
  return [headers.join(","), ...rows].join("\n");
}

/**
 * Appends an entry to public.audit_logs.
 */
export async function recordAuditLog(
  action: string,
  targetId?: string,
  details?: string,
): Promise<void> {
  try {
    const { data } = await supabase.auth.getUser();
    await supabase.from("audit_logs").insert({
      action,
      target_id: targetId || null,
      details: details || null,
      by: data.user?.email || "Admin",
    });
  } catch (err) {
    console.warn("Audit log creation bypassed:", err);
  }
}
