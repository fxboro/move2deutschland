/**
 * Navigation helpers shared by the navbar, landing page, assessment and Auth.
 */

export type AuthMode = "login" | "signup";
export type RouteChoice = "study" | "work";

/** Pathnames a user may be sent to after authentication. */
const ALLOWED_REDIRECTS = new Set([
  "/dashboard",
  "/partner/dashboard",
  "/partners",
  "/opportunity-card",
  "/programs",
  "/contact",
]);

const POST_AUTH_KEY = "m2d_post_auth_redirect";

/** Total height the fixed header can occupy (px), including its top margin. */
export const HEADER_OFFSET_PX = 104;

/** Normalise a user-supplied redirect into a safe, internal path. */
export function sanitizeRedirect(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (!value) return null;
  if (!value.startsWith("/")) value = `/${value}`;
  // Block protocol-relative and absolute URLs
  if (value.startsWith("//") || value.includes("://") || value.includes("\\")) {
    return null;
  }
  const [pathname] = value.split(/[?#]/);
  return ALLOWED_REDIRECTS.has(pathname) ? pathname : null;
}

export function sanitizeRoute(raw: string | null | undefined): RouteChoice | null {
  return raw === "study" || raw === "work" ? raw : null;
}

/** Build an /auth link that keeps the chosen mode, destination and route. */
export function authUrl(opts: {
  mode: AuthMode;
  redirect?: string;
  route?: RouteChoice;
}): string {
  const params = new URLSearchParams();
  params.set("mode", opts.mode);
  const redirect = sanitizeRedirect(opts.redirect);
  if (redirect) params.set("redirect", redirect);
  if (opts.route) params.set("route", opts.route);
  return `/auth?${params.toString()}`;
}

/** Destination after authentication, derived from the /auth query string. */
export function resolvePostAuthPath(search: string, fallback = "/dashboard"): string {
  const params = new URLSearchParams(search);
  const path = sanitizeRedirect(params.get("redirect")) ?? fallback;
  const route = sanitizeRoute(params.get("route"));
  return route ? `${path}?route=${route}` : path;
}

/** Remember the intended destination while the user verifies their email. */
export function rememberPostAuthPath(path: string): void {
  try {
    sessionStorage.setItem(POST_AUTH_KEY, path);
  } catch {
    /* storage unavailable - fall back to default destination */
  }
}

export function consumePostAuthPath(fallback = "/dashboard"): string {
  try {
    const stored = sessionStorage.getItem(POST_AUTH_KEY);
    sessionStorage.removeItem(POST_AUTH_KEY);
    if (stored) {
      const [pathname] = stored.split("?");
      if (ALLOWED_REDIRECTS.has(pathname)) return stored;
    }
  } catch {
    /* ignore */
  }
  return fallback;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Scroll to an element by id, respecting the sticky header (via CSS
 * scroll-margin) and reduced-motion preferences. Optionally moves focus to it.
 */
export function scrollToId(id: string, options: { focus?: boolean } = {}): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
  if (options.focus) {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
  return true;
}

