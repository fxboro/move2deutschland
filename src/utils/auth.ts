import { supabase, type AppUser } from "../lib/supabase";

export type AdminRole = "super_admin" | "counselor" | "document_verifier" | "user";

export type AdminAction =
  | "manage_roles"
  | "delete_user"
  | "export_csv"
  | "update_status"
  | "verify_document"
  | "reply_inquiry"
  | "manage_testimonials"
  | "view_analytics";

// In-memory role cache keyed by user ID (populated via Supabase profiles query; no hardcoded emails)
const roleCache = new Map<string, AdminRole>();

/**
 * Retrieves the administrative role for the user from public.profiles.
 */
export async function getUserRole(user: AppUser | null): Promise<AdminRole> {
  if (!user) return "user";
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching user role:", error.message);
      return roleCache.get(user.id) || "user";
    }

    const role = (data?.role as AdminRole) || "user";
    roleCache.set(user.id, role);
    return role;
  } catch (error) {
    console.error("Error fetching user role:", error);
    return roleCache.get(user.id) || "user";
  }
}

/**
 * Checks if a user has administrative privileges based on public.profiles.role.
 */
export async function checkIsAdmin(user: AppUser | null): Promise<boolean> {
  const role = await getUserRole(user);
  return role === "super_admin" || role === "counselor" || role === "document_verifier";
}

/**
 * Synchronous role lookup using cached profile role (never relies on hardcoded client emails).
 */
export function getUserRoleSync(user: AppUser | null): AdminRole {
  if (!user) return "user";
  return roleCache.get(user.id) || "user";
}

/**
 * Synchronous admin check using cached profile role.
 */
export function checkIsAdminSync(user: AppUser | null): boolean {
  const role = getUserRoleSync(user);
  return role === "super_admin" || role === "counselor" || role === "document_verifier";
}

export function clearRoleCache(userId?: string): void {
  if (userId) {
    roleCache.delete(userId);
  } else {
    roleCache.clear();
  }
}

/**
 * Evaluates whether a given administrative role has permission for a specific action.
 */
export function hasPermission(role: AdminRole, action: AdminAction): boolean {
  if (role === "super_admin") return true;

  switch (action) {
    case "manage_roles":
    case "delete_user":
      return false;

    case "export_csv":
    case "update_status":
    case "reply_inquiry":
    case "manage_testimonials":
    case "view_analytics":
      return role === "counselor";

    case "verify_document":
      return role === "counselor" || role === "document_verifier";

    default:
      return false;
  }
}

/**
 * Ensures a profile row exists in public.profiles (normally created by the
 * on_auth_user_created database trigger).
 */
export async function ensureUserDocumentExists(user: AppUser | null): Promise<void> {
  if (!user) return;
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (error || data) return;

    await supabase.from("profiles").insert({
      id: user.id,
      email: user.email || "",
      display_name: user.displayName || "Candidate",
      status: "pending",
      archived: false,
      profile: {
        name: user.displayName || "Candidate",
        email: user.email || "",
      },
      documents: {},
      activity_log: [
        {
          action: "Account Created",
          timestamp: new Date().toISOString(),
          by: "User",
        },
      ],
    });
  } catch (err) {
    console.error("Error ensuring user profile exists:", err);
  }
}
