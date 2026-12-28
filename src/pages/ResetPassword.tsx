import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import {
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import Logo from "../components/Logo";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const code = searchParams.get("code");
  const errorDesc = searchParams.get("error_description");

  const [isVerifying, setIsVerifying] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(
    null,
  );

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    document.title = "Reset Password | Move2Deutschland";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Choose a new password for your Move2Deutschland relocation application account.",
      );
    }

    let mounted = true;

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "PASSWORD_RECOVERY" || (session?.user && isVerifying)) {
        setEmail(session?.user?.email ?? null);
        setVerificationError(null);
        setIsVerifying(false);
      }
    });

    const verifyRecovery = async () => {
      if (errorDesc) {
        if (mounted) {
          setVerificationError(errorDesc);
          setIsVerifying(false);
        }
        return;
      }

      if (code) {
        const { data, error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
        if (!mounted) return;
        if (exchangeErr) {
          setVerificationError(
            exchangeErr.message || "The password reset link is invalid or has expired.",
          );
          setIsVerifying(false);
          return;
        }
        if (data.session?.user) {
          setEmail(data.session.user.email ?? null);
          setIsVerifying(false);
          return;
        }
      }

      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (data.session?.user) {
        setEmail(data.session.user.email ?? null);
        setIsVerifying(false);
      } else {
        setVerificationError(
          "Missing or expired password reset link. Please request a new reset email.",
        );
        setIsVerifying(false);
      }
    };

    verifyRecovery();

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [code, errorDesc]);

  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "", color: "bg-slate-200" };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score, label: "Weak", color: "bg-red-500" };
    if (score === 2 || score === 3)
      return { score, label: "Medium", color: "bg-yellow-500" };
    return { score, label: "Strong", color: "bg-green-500" };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) throw updateErr;
      setSuccess(true);
      setTimeout(() => {
        navigate("/auth");
      }, 3000);
    } catch (err: any) {
      setError(err?.message || "Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center font-sans relative overflow-hidden bg-slate-900">
      <div className="absolute inset-0 overflow-hidden z-0">
        <div
          className="w-full h-full bg-cover bg-center opacity-40"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1560969184-10fe8719e047?q=80&w=2000&auto=format&fit=crop")',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-prussian-blue via-prussian-blue/80 to-transparent z-10"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-200 p-8 md:p-10 relative z-20 text-slate-900 transition-colors duration-300"
      >
        <div className="flex justify-center mb-8">
          <Logo size="lg" variant="dark" />
        </div>

        {isVerifying ? (
          <div className="text-center py-10">
            <RefreshCw
              size={40}
              className="animate-spin text-prussian-blue mx-auto mb-4"
            />
            <p className="text-slate-600 font-semibold">
              Verifying your reset link...
            </p>
          </div>
        ) : verificationError ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-prussian-blue">
              Link Verification Failed
            </h2>
            <p className="text-slate-600 mb-8">{verificationError}</p>
            <Link
              to="/auth"
              className="inline-flex items-center text-sm font-bold text-prussian-blue hover:underline"
            >
              <ArrowLeft size={16} className="mr-2" />
              Back to Sign In
            </Link>
          </div>
        ) : success ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
              <CheckCircle2 size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-prussian-blue">
              Password Updated!
            </h2>
            <p className="text-slate-600 mb-8">
              Your password has been reset successfully. You will be redirected
              to the login page shortly...
            </p>
            <button
              onClick={() => navigate("/auth")}
              className="w-full bg-prussian-blue text-white font-bold py-3.5 px-4 rounded-xl hover:bg-prussian-blue/90 shadow-md hover:shadow-lg transition-all flex items-center justify-center group"
            >
              Go to Sign In
              <ArrowRight
                size={18}
                className="ml-2 group-hover:translate-x-1 transition-transform"
              />
            </button>
          </div>
        ) : (
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-prussian-blue mb-2">
              Choose new password
            </h2>
            <p className="text-slate-600 mb-6 text-sm">
              Enter a strong, secure new password
              {email ? (
                <>
                  {" "}for <span className="font-bold text-prussian-blue">{email}</span>
                </>
              ) : null}
              .
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:border-prussian-blue focus:ring-2 focus:ring-prussian-blue/20 outline-none transition-all"
                    placeholder="••••••••"
                  />
                </div>

                {password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Password Strength:</span>
                      <span
                        className={`font-extrabold ${
                          getPasswordStrength(password).score <= 1
                            ? "text-red-600"
                            : getPasswordStrength(password).score <= 3
                              ? "text-amber-700"
                              : "text-emerald-700"
                        }`}
                      >
                        {getPasswordStrength(password).label}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{
                          width: `${(getPasswordStrength(password).score / 4) * 100}%`,
                          backgroundColor:
                            getPasswordStrength(password).score <= 1
                              ? "#EF4444"
                              : getPasswordStrength(password).score <= 3
                                ? "#F59E0B"
                                : "#10B981",
                        }}
                        className="h-full transition-all duration-300"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:border-prussian-blue focus:ring-2 focus:ring-prussian-blue/20 outline-none transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-prussian-blue text-white font-bold py-3.5 px-4 rounded-xl hover:bg-prussian-blue/90 shadow-md hover:shadow-lg transition-all flex items-center justify-center group disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? "Resetting Password..." : "Reset Password"}
                {!isLoading && (
                  <ArrowRight
                    size={18}
                    className="ml-2 group-hover:translate-x-1 transition-transform"
                  />
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <Link
                to="/auth"
                className="font-bold text-prussian-blue hover:underline focus:outline-none cursor-pointer text-sm"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
