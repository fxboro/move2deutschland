import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useSeo } from "../utils/seo";
import {
  ArrowLeft,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  supabase,
  toAppUser,
  setSessionPersistence,
  SITE_URL,
} from "../lib/supabase";
import Logo from "../components/Logo";
import { checkIsAdmin, ensureUserDocumentExists } from "../utils/auth";
import { useToast } from "../components/Toast";
import {
  resolvePostAuthPath,
  rememberPostAuthPath,
  consumePostAuthPath,
  sanitizeRoute,
} from "../utils/navigation";
import { resetFormAria, useFormAriaSync } from "../utils/useFormAriaSync";
import {
  captureReferralFromUrl,
  getStoredReferralCode,
  attributeCandidateReferral,
} from "../services/partnerService";

const PARTNER_REDIRECT_KEY = "m2d_partner_redirect";

function resolveAuthTarget(search: string): string {
  const params = new URLSearchParams(search);
  if (params.get("redirect")?.trim() === "/partner/dashboard") {
    return "/partner/dashboard";
  }
  return resolvePostAuthPath(search);
}

function rememberAuthTarget(path: string): void {
  if (path === "/partner/dashboard") {
    try {
      sessionStorage.setItem(PARTNER_REDIRECT_KEY, "/partner/dashboard");
    } catch {
      /* ignore */
    }
    return;
  }
  try {
    sessionStorage.removeItem(PARTNER_REDIRECT_KEY);
  } catch {
    /* ignore */
  }
  rememberPostAuthPath(path);
}

function consumeAuthTarget(fallback: string): string {
  try {
    const partnerTarget = sessionStorage.getItem(PARTNER_REDIRECT_KEY);
    if (partnerTarget === "/partner/dashboard") {
      sessionStorage.removeItem(PARTNER_REDIRECT_KEY);
      return "/partner/dashboard";
    }
  } catch {
    /* ignore */
  }
  return consumePostAuthPath(fallback);
}

function getRedirectOrigin(): string {
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1") &&
    window.location.port !== ""
  ) {
    return window.location.origin;
  }
  return SITE_URL;
}

// Helper function to sanitize Supabase Auth error messages into friendly user messages
function getAuthErrorMessage(err: any): string {
  if (!err) return "Something went wrong. Please try again.";

  const msg = String(err.message || err.error_description || "").toLowerCase();

  if (
    msg.includes("invalid login credentials") ||
    msg.includes("invalid email or password") ||
    msg.includes("invalid_credentials")
  ) {
    return "Invalid email or password. Please try again.";
  }
  if (msg.includes("email not confirmed")) {
    return "Please verify your email address before signing in. Check your inbox for the confirmation link.";
  }
  if (
    msg.includes("already registered") ||
    msg.includes("already been registered") ||
    msg.includes("user already exists")
  ) {
    return "An account with this email address already exists. Please sign in.";
  }
  if (msg.includes("password should be at least") || msg.includes("weak password")) {
    return "Password is too weak. Please use at least 8 characters with a mix of uppercase, lowercase, numbers, and symbols.";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return "Too many failed attempts. Please wait a few minutes and try again.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return "Network error. Please check your internet connection and try again.";
  }
  if (msg.includes("invalid email") || msg.includes("unable to validate email")) {
    return "Please enter a valid email address.";
  }

  if (
    msg.includes("access_denied") ||
    msg.includes("cancelled") ||
    msg.includes("canceled")
  ) {
    return "Google sign-in was cancelled. You can try again or use email and password.";
  }
  if (
    msg.includes("provider is not enabled") ||
    msg.includes("unsupported provider")
  ) {
    return "Google sign-in is not enabled yet. Please sign in with email and password.";
  }

  return "Authentication failed. Please check your details and try again.";
}

const PASSWORD_CRITERIA = [
  { id: "len", label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lower", label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { id: "num", label: "One number", test: (p: string) => /\d/.test(p) },
  { id: "sym", label: "One special character", test: (p: string) => /[\W_]/.test(p) },
];

export default function Auth() {
  const [searchParams, setSearchParams] = useSearchParams();
  // "Start application" links arrive with ?mode=signup; "Log in" links with ?mode=login.
  const [isLogin, setIsLogin] = useState(searchParams.get("mode") !== "signup");
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isAuthenticatingRef = useRef(false);
  const navigate = useNavigate();
  const toast = useToast();

  const postAuthPath = resolveAuthTarget(searchParams.toString());
  const selectedRoute = sanitizeRoute(searchParams.get("route"));
  const referralRoute = selectedRoute === "work" ? "opportunity_card" : "study";
  const modeKey = isForgotPassword ? "forgot" : isLogin ? "login" : "signup";
  const { announcement, validateBeforeSubmit } = useFormAriaSync(formRef, modeKey);

  // Capture ?ref=M2D-XXXXXX when arriving directly at /auth
  useEffect(() => {
    captureReferralFromUrl(window.location.search);
  }, []);

  // Sync mode when query parameter changes (e.g. navigating between Log in and Start application)
  useEffect(() => {
    const modeParam = searchParams.get("mode");
    if (modeParam === "signup") {
      setIsLogin(false);
      setIsForgotPassword(false);
    } else if (modeParam === "login") {
      setIsLogin(true);
      setIsForgotPassword(false);
    }
  }, [searchParams]);

  const goAfterAuth = (verified: boolean, isAdmin: boolean) => {
    if (!verified) {
      rememberAuthTarget(postAuthPath);
      navigate("/verify-email");
    } else if (postAuthPath === "/partner/dashboard") {
      navigate("/partner/dashboard");
    } else if (isAdmin) {
      navigate("/admin");
    } else {
      navigate(postAuthPath);
    }
  };

  // Surface OAuth callback errors from query or hash parameters
  useEffect(() => {
    const queryError =
      searchParams.get("error_description") || searchParams.get("error");
    const hashParams = new URLSearchParams(
      typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "",
    );
    const hashError =
      hashParams.get("error_description") || hashParams.get("error");
    const callbackError = queryError || hashError;
    if (callbackError) {
      setError(getAuthErrorMessage({ message: callbackError }));
    }
  }, [searchParams]);

  // Redirect already-signed-in visitors away from /auth (and after OAuth callback)
  useEffect(() => {
    let cancelled = false;

    const checkSessionUser = async (rawUser: any) => {
      if (cancelled || !rawUser || isAuthenticatingRef.current) return;
      const appUser = toAppUser(rawUser);
      if (!appUser) return;
      await ensureUserDocumentExists(appUser);
      if (getStoredReferralCode() && appUser.email) {
        await attributeCandidateReferral({
          candidateName: appUser.displayName || "Candidate",
          candidateEmail: appUser.email,
          route: referralRoute,
        }).catch(() => {});
      }
      if (cancelled) return;
      const targetPath = consumeAuthTarget(postAuthPath);
      if (appUser.emailVerified) {
        const isAdmin = await checkIsAdmin(appUser);
        if (!cancelled) {
          navigate(
            targetPath === "/partner/dashboard"
              ? "/partner/dashboard"
              : isAdmin
                ? "/admin"
                : targetPath,
            { replace: true },
          );
        }
      } else {
        rememberAuthTarget(targetPath);
        navigate("/verify-email", { replace: true });
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      checkSessionUser(data.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      checkSessionUser(session?.user ?? null);
    });

    return () => {
      cancelled = true;
      authListener.subscription.unsubscribe();
    };
  }, [navigate, postAuthPath]);

  useSeo({
    title: isForgotPassword
      ? "Reset Password | Move2Deutschland"
      : isLogin
        ? "Sign In | Move2Deutschland"
        : "Create Account | Move2Deutschland",
    description:
      "Access the Move2Deutschland portal to complete your relocation application and track document status.",
    path: "/auth",
    noindex: true,
  });

  const switchMode = (nextIsLogin: boolean) => {
    setIsForgotPassword(false);
    setIsLogin(nextIsLogin);
    setError(null);
    resetFormAria(formRef.current);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("mode", nextIsLogin ? "login" : "signup");
    setSearchParams(nextParams, { replace: true });
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "", color: "bg-slate-200", barColor: "#E2E8F0" };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score, label: "Weak", color: "text-red-700", barColor: "#B91C1C" };
    if (score === 2 || score === 3)
      return { score, label: "Medium", color: "text-amber-700", barColor: "#B45309" };
    return { score, label: "Strong", color: "text-emerald-700", barColor: "#15803D" };
  };

  const handlePasswordReset = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${getRedirectOrigin()}/reset-password`,
        },
      );
      if (resetError) throw resetError;
      toast.success("Password reset email sent! Please check your inbox.");
      setIsForgotPassword(false);
      setIsLogin(true);
    } catch (err: any) {
      setError(getAuthErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateBeforeSubmit()) {
      return;
    }

    if (isForgotPassword) {
      await handlePasswordReset();
      return;
    }

    if (!isLogin && !agreedToTerms) {
      setError(
        "You must agree to the Terms of Service and Privacy Policy to create an account.",
      );
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    setIsLoading(true);
    setError(null);
    isAuthenticatingRef.current = true;
    try {
      if (isLogin) {
        setSessionPersistence(keepSignedIn);
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInError) throw signInError;
        const appUser = toAppUser(data.user);
        if (appUser) {
          await ensureUserDocumentExists(appUser);
          if (appUser.emailVerified) {
            goAfterAuth(true, await checkIsAdmin(appUser));
          } else {
            try {
              sessionStorage.setItem("m2d_pending_verify_email", trimmedEmail);
            } catch {
              // ignore
            }
            goAfterAuth(false, false);
          }
        }
      } else {
        setSessionPersistence(true);
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: { full_name: trimmedName },
            emailRedirectTo: `${getRedirectOrigin()}${postAuthPath}`,
          },
        });
        if (signUpError) throw signUpError;
        const appUser = toAppUser(data.user);
        if (data.session && appUser) {
          await ensureUserDocumentExists({
            ...appUser,
            displayName: trimmedName,
          });
          if (getStoredReferralCode()) {
            await attributeCandidateReferral({
              candidateName: trimmedName || appUser.displayName || "Candidate",
              candidateEmail: trimmedEmail,
              route: referralRoute,
            }).catch(() => {});
          }
        }
        if (appUser?.emailVerified && data.session) {
          goAfterAuth(true, await checkIsAdmin(appUser));
        } else {
          try {
            sessionStorage.setItem("m2d_pending_verify_email", trimmedEmail);
          } catch {
            // ignore
          }
          goAfterAuth(false, false);
        }
      }
    } catch (err: any) {
      setError(getAuthErrorMessage(err));
    } finally {
      isAuthenticatingRef.current = false;
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (isLoading) return;
    if (!isLogin && !agreedToTerms) {
      setError(
        "You must agree to the Terms of Service and Privacy Policy to create an account.",
      );
      return;
    }
    setIsLoading(true);
    setError(null);
    isAuthenticatingRef.current = true;
    try {
      setSessionPersistence(isLogin ? keepSignedIn : true);
      rememberAuthTarget(postAuthPath);
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${getRedirectOrigin()}/auth`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err: any) {
      setError(getAuthErrorMessage(err));
      isAuthenticatingRef.current = false;
      setIsLoading(false);
    }
  };

  const strength = getPasswordStrength(password);

  return (
    <div className="min-h-screen flex font-sans relative bg-prussian-blue">
      {/* Polite live region for post-blur field error announcements */}
      <div aria-live="polite" className="visually-hidden">
        {announcement}
      </div>

      {/* Left side - Branding & Next Steps (Desktop Only) */}
      <aside
        aria-label="Application overview"
        className="hidden lg:flex w-1/2 relative isolate overflow-hidden flex-col justify-between p-12 xl:p-16 text-white"
      >
        <picture className="absolute inset-0 -z-20">
          <source
            type="image/avif"
            srcSet="/images/hero/hero-1024.avif"
          />
          <source
            type="image/webp"
            srcSet="/images/hero/hero-1024.webp"
          />
          <img
            src="/images/hero/hero-1024.jpg"
            alt=""
            width={1024}
            height={1024}
            className="w-full h-full object-cover object-center"
          />
        </picture>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-tr from-prussian-blue/95 via-prussian-blue/85 to-prussian-blue/55"
        />

        <div>
          <Logo size="xl" variant="light" />
        </div>

        <div className="max-w-lg space-y-6">
          <h2 className="font-heading text-4xl xl:text-5xl font-bold leading-tight text-white">
            Manage your move to Germany in one place.
          </h2>
          <p className="text-slate-100 text-lg leading-relaxed measure">
            Whether you are applying for a German university programme or the
            Opportunity Card for skilled workers, your account keeps your route
            details and checklist organised.
          </p>

          <ol className="space-y-3 text-sm text-slate-100 list-decimal pl-5">
            <li>Create your account and verify your email address.</li>
            <li>Review your route checklist and document requirements.</li>
            <li>Track updates or request a personalised service quote.</li>
          </ol>
        </div>

        <div className="text-slate-200 text-xs">
          © {new Date().getFullYear()} Move2Deutschland operating under
          Buytripsnow OÜ. All rights reserved.
        </div>
      </aside>

      {/* Right side - Form */}
      <main
        id="main-content"
        tabIndex={-1}
        className="w-full lg:w-1/2 flex items-start sm:items-center justify-center p-5 sm:p-10 md:p-14 bg-white min-h-screen"
      >
        <div className="w-full max-w-md py-4">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="lg:hidden">
              <Logo size="lg" variant="dark" />
            </div>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center text-sm font-bold text-slate-700 hover:text-prussian-blue transition-colors"
            >
              <ArrowLeft size={16} className="mr-2" aria-hidden="true" />
              Back to Home
            </Link>
          </div>

          {selectedRoute && (
            <div className="mb-4 inline-flex items-center rounded-full bg-gold-soft border border-gold/40 px-3.5 py-1 text-xs font-bold text-prussian-blue">
              Selected route:{" "}
              {selectedRoute === "study"
                ? "Study in Germany"
                : "Work / Opportunity Card"}
            </div>
          )}

          {!isForgotPassword && (
            <div
              role="group"
              aria-label="Account mode"
              className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 mb-6"
            >
              <button
                type="button"
                aria-pressed={isLogin}
                onClick={() => switchMode(true)}
                className={`min-h-11 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                  isLogin
                    ? "bg-white text-prussian-blue shadow-sm"
                    : "text-slate-600 hover:text-prussian-blue"
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                aria-pressed={!isLogin}
                onClick={() => switchMode(false)}
                className={`min-h-11 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                  !isLogin
                    ? "bg-white text-prussian-blue shadow-sm"
                    : "text-slate-600 hover:text-prussian-blue"
                }`}
              >
                Create account
              </button>
            </div>
          )}

          <div className="mb-6">
            <h1
              id="auth-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-heading text-3xl md:text-4xl font-extrabold text-prussian-blue mb-2"
            >
              {isForgotPassword
                ? "Reset password"
                : isLogin
                  ? "Welcome back"
                  : "Create an account"}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base">
              {isForgotPassword
                ? "Enter your email address and we'll send you a recovery link."
                : isLogin
                  ? "Enter your details to access your dashboard."
                  : "Start your application journey today."}
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Fields marked <span aria-hidden="true" className="text-red-700 font-bold">*</span> are required.
            </p>
          </div>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            aria-labelledby="auth-heading"
            className="space-y-5"
          >
            {isForgotPassword ? (
              <div className="field">
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-slate-800 mb-1"
                >
                  Email Address <span aria-hidden="true" className="text-red-700">*</span>
                </label>
                <span id="email-hint" className="block text-xs text-slate-600 mb-1.5">
                  Format: you@example.com
                </span>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                    <Mail size={18} aria-hidden="true" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    spellCheck={false}
                    autoCapitalize="none"
                    enterKeyHint="send"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-describedby="email-hint"
                    data-error="email-error"
                    className="auth-input w-full pl-11 pr-4 py-3 rounded-xl border bg-white text-slate-900 focus:border-prussian-blue transition-colors"
                    placeholder="you@example.com"
                  />
                </div>
                <div id="email-error" className="field-error">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="visually-hidden">Error: </span>
                    Enter an email address in the format you@example.com.
                  </span>
                </div>
              </div>
            ) : (
              <>
                {!isLogin && (
                  <div className="field">
                    <label
                      htmlFor="full-name"
                      className="block text-sm font-semibold text-slate-800 mb-1"
                    >
                      Full Name <span aria-hidden="true" className="text-red-700">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                        <User size={18} aria-hidden="true" />
                      </div>
                      <input
                        id="full-name"
                        name="full-name"
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        required
                        minLength={2}
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        data-error="full-name-error"
                        className="auth-input w-full pl-11 pr-4 py-3 rounded-xl border bg-white text-slate-900 focus:border-prussian-blue transition-colors"
                        placeholder="Chima Dayo"
                      />
                    </div>
                    <div id="full-name-error" className="field-error">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      <span>
                        <span className="visually-hidden">Error: </span>
                        Enter your full name (at least 2 characters).
                      </span>
                    </div>
                  </div>
                )}

                <div className="field">
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-slate-800 mb-1"
                  >
                    Email Address <span aria-hidden="true" className="text-red-700">*</span>
                  </label>
                  <span id="email-hint" className="block text-xs text-slate-600 mb-1.5">
                    Format: you@example.com
                  </span>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                      <Mail size={18} aria-hidden="true" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="none"
                      enterKeyHint="next"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-describedby="email-hint"
                      data-error="email-error"
                      className="auth-input w-full pl-11 pr-4 py-3 rounded-xl border bg-white text-slate-900 focus:border-prussian-blue transition-colors"
                      placeholder="you@example.com"
                    />
                  </div>
                  <div id="email-error" className="field-error">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="visually-hidden">Error: </span>
                      Enter an email address in the format you@example.com.
                    </span>
                  </div>
                </div>

                <div className="field">
                  <div className="flex justify-between items-center mb-1">
                    <label
                      htmlFor={isLogin ? "current-password" : "new-password"}
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Password <span aria-hidden="true" className="text-red-700">*</span>
                    </label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setError(null);
                          resetFormAria(formRef.current);
                          requestAnimationFrame(() => headingRef.current?.focus());
                        }}
                        className="min-h-11 inline-flex items-center text-sm font-bold text-prussian-blue hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  {!isLogin && (
                    <ul
                      id="password-rules"
                      className="rules-list text-xs text-slate-600 space-y-1 mb-2 list-none p-0"
                    >
                      {PASSWORD_CRITERIA.map((rule) => {
                        const met = password.length > 0 && rule.test(password);
                        return (
                          <li
                            key={rule.id}
                            className={`flex items-center gap-1.5 ${
                              met ? "text-emerald-700 font-semibold" : ""
                            }`}
                          >
                            <CheckCircle2
                              size={14}
                              aria-hidden="true"
                              className={met ? "text-emerald-700" : "text-slate-400"}
                            />
                            <span>{rule.label}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                      <Lock size={18} aria-hidden="true" />
                    </div>
                    <input
                      id={isLogin ? "current-password" : "new-password"}
                      name={isLogin ? "current-password" : "new-password"}
                      type={showPassword ? "text" : "password"}
                      autoComplete={isLogin ? "current-password" : "new-password"}
                      enterKeyHint="done"
                      required
                      minLength={isLogin ? undefined : 8}
                      pattern={
                        isLogin
                          ? undefined
                          : "(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\\W_]).{8,}"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-describedby={isLogin ? undefined : "password-rules"}
                      data-error="password-error"
                      className="auth-input w-full pl-11 pr-12 py-3 rounded-xl border bg-white text-slate-900 focus:border-prussian-blue transition-colors"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-describedby="toggle-password-warning"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="touch-target absolute inset-y-0 right-0 px-3 flex items-center justify-center text-slate-600 hover:text-prussian-blue transition-colors cursor-pointer z-10 rounded-r-xl"
                    >
                      {showPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                    <span id="toggle-password-warning" className="visually-hidden">
                      Warning: this will display your password on the screen.
                    </span>
                  </div>

                  <div id="password-error" className="field-error">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="visually-hidden">Error: </span>
                      {isLogin
                        ? "Enter your password."
                        : "Password does not meet all the requirements listed above."}
                    </span>
                  </div>

                  {/* Password Strength Indicator (Sign-Up) */}
                  {!isLogin && password && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-600">Password Strength:</span>
                        <span className={`font-extrabold ${strength.color}`}>
                          {strength.label}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label="Password strength"
                        aria-valuemin={0}
                        aria-valuemax={4}
                        aria-valuenow={strength.score}
                        aria-valuetext={`${strength.label} (${strength.score} of 4 checks)`}
                        className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden"
                      >
                        <div
                          className="h-full transition-[width] duration-300"
                          style={{
                            width: `${(strength.score / 4) * 100}%`,
                            backgroundColor: strength.barColor,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {isLogin && (
                  <div className="mt-2">
                    <label
                      htmlFor="keep-signed-in"
                      className="auth-checkbox-label flex items-start gap-2.5 min-h-11 py-1.5 text-sm font-medium text-slate-700 cursor-pointer"
                    >
                      <input
                        id="keep-signed-in"
                        name="keep-signed-in"
                        type="checkbox"
                        checked={keepSignedIn}
                        onChange={(e) => setKeepSignedIn(e.target.checked)}
                        aria-describedby="keep-signed-in-hint"
                        className="auth-checkbox mt-0.5"
                      />
                      <span>
                        <span className="block font-semibold text-slate-800">
                          Keep me signed in
                        </span>
                        <span
                          id="keep-signed-in-hint"
                          className="block text-xs text-slate-600 mt-0.5"
                        >
                          Uncheck on a shared or public computer so your session ends when you close the browser.
                        </span>
                      </span>
                    </label>
                  </div>
                )}

                {!isLogin && (
                  <div className="field mt-4">
                    <label
                      htmlFor="terms"
                      className="auth-checkbox-label flex items-start gap-2.5 min-h-11 py-1.5 text-sm font-medium text-slate-700 cursor-pointer"
                    >
                      <input
                        id="terms"
                        name="terms"
                        type="checkbox"
                        required
                        data-error="terms-error"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="auth-checkbox mt-0.5"
                      />
                      <span>
                        I agree to the{" "}
                        <Link
                          to="/terms"
                          className="text-prussian-blue font-semibold underline"
                        >
                          Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link
                          to="/privacy"
                          className="text-prussian-blue font-semibold underline"
                        >
                          Privacy Policy
                        </Link>
                        . <span aria-hidden="true" className="text-red-700">*</span>
                      </span>
                    </label>
                    <div id="terms-error" className="field-error">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      <span>
                        <span className="visually-hidden">Error: </span>
                        Agree to the Terms of Service and Privacy Policy to create an account.
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-12 bg-prussian-blue text-white font-bold py-3.5 px-4 rounded-xl hover:bg-prussian-blue-light shadow-md transition-colors flex items-center justify-center group mt-2 disabled:opacity-60 cursor-pointer"
            >
              {isLoading
                ? "Please wait..."
                : isForgotPassword
                  ? "Send Reset Link"
                  : isLogin
                    ? "Sign In"
                    : "Create Account"}
              {!isLoading && (
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="ml-2 group-hover:translate-x-1 transition-transform"
                />
              )}
            </button>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3.5 bg-red-50 text-red-800 text-sm font-medium rounded-xl border border-red-300 flex items-start gap-2"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {!isForgotPassword && (
            <>
              <div className="mt-6 flex items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-slate-600 text-sm">
                  or
                </span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={handleGoogleAuth}
                className="mt-6 w-full min-h-12 bg-white border border-slate-300 text-slate-800 font-bold py-3.5 px-4 rounded-xl hover:bg-slate-50 shadow-sm transition-colors flex items-center justify-center disabled:opacity-60 cursor-pointer"
              >
                <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>
            </>
          )}

          {isForgotPassword ? (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setIsLogin(true);
                  setError(null);
                  resetFormAria(formRef.current);
                  requestAnimationFrame(() => headingRef.current?.focus());
                }}
                className="min-h-11 px-4 font-bold text-prussian-blue hover:underline cursor-pointer text-sm"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <div className="mt-6 text-center">
              <p className="text-slate-600 text-sm">
                {isLogin
                  ? "Don't have an account? "
                  : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => switchMode(!isLogin)}
                  className="min-h-11 px-1 font-bold text-prussian-blue hover:underline cursor-pointer"
                >
                  {isLogin ? "Sign up" : "Log in"}
                </button>
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
