import { createClient, type User } from "@supabase/supabase-js";

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || "";
const supabasePublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() || "";

if ((!supabaseUrl || !supabasePublishableKey) && import.meta.env.MODE !== "test") {
  console.error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY environment variables.",
  );
}

export const SITE_URL =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ||
  (typeof window !== "undefined" ? window.location.origin : "https://move2deutschland.com");

export const CANDIDATE_DOCS_BUCKET = "candidate-documents";

const SESSION_ONLY_FLAG = "m2d_session_only";

function getSafeStorage(kind: "local" | "session"): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Custom storage adapter so "Keep me signed in" can switch cleanly between
 * persistent localStorage and tab-scoped sessionStorage.
 */
const authStorageAdapter = {
  getItem(key: string): string | null {
    const sessionStore = getSafeStorage("session");
    const localStore = getSafeStorage("local");
    const sessionVal = sessionStore?.getItem(key) ?? null;
    if (sessionVal !== null) return sessionVal;
    return localStore?.getItem(key) ?? null;
  },
  setItem(key: string, value: string): void {
    const sessionStore = getSafeStorage("session");
    const localStore = getSafeStorage("local");
    const useSession = sessionStore?.getItem(SESSION_ONLY_FLAG) === "1";
    if (useSession) {
      sessionStore?.setItem(key, value);
      localStore?.removeItem(key);
    } else {
      localStore?.setItem(key, value);
      sessionStore?.removeItem(key);
    }
  },
  removeItem(key: string): void {
    getSafeStorage("session")?.removeItem(key);
    getSafeStorage("local")?.removeItem(key);
  },
};

export function setSessionPersistence(keepSignedIn: boolean): void {
  const sessionStore = getSafeStorage("session");
  if (!sessionStore) return;
  if (keepSignedIn) {
    sessionStore.removeItem(SESSION_ONLY_FLAG);
  } else {
    sessionStore.setItem(SESSION_ONLY_FLAG, "1");
  }
}

export const supabase = createClient(
  supabaseUrl || "https://example.supabase.co",
  supabasePublishableKey || "sb_publishable_placeholder",
  {
  auth: {
    storage: authStorageAdapter,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export interface AppUser {
  id: string;
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  raw: User;
}

export function toAppUser(user: User | null | undefined): AppUser | null {
  if (!user) return null;
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    uid: user.id,
    email: user.email ?? null,
    displayName: meta.full_name || meta.name || null,
    photoURL: meta.avatar_url || meta.picture || null,
    emailVerified: Boolean(user.email_confirmed_at || user.confirmed_at),
    raw: user,
  };
}

/**
 * Generates a short-lived signed URL for a private file stored in
 * `candidate-documents`. If given a full http(s) URL (legacy), returns it as-is.
 */
export async function getSignedDocumentUrl(
  pathOrUrl: string,
  expiresInSeconds = 3600,
): Promise<string> {
  if (!pathOrUrl) return "";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const { data, error } = await supabase.storage
    .from(CANDIDATE_DOCS_BUCKET)
    .createSignedUrl(pathOrUrl, expiresInSeconds);
  if (error || !data?.signedUrl) {
    console.warn("Could not sign document URL:", error?.message);
    return "";
  }
  return data.signedUrl;
}
