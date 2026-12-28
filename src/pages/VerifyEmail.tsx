import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { supabase, toAppUser, SITE_URL, type AppUser } from "../lib/supabase";
import { Mail, RefreshCw, LogOut } from "lucide-react";
import { consumePostAuthPath } from "../utils/navigation";

const PENDING_EMAIL_KEY = "m2d_pending_verify_email";

export default function VerifyEmail() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(PENDING_EMAIL_KEY);
    } catch {
      return null;
    }
  });
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Verify Email | Move2Deutschland";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Email verification required to access your Move2Deutschland relocation portal dashboard.",
      );
    }

    let mounted = true;

    const handleSessionUser = (rawUser: any) => {
      if (!mounted) return;
      const appUser = toAppUser(rawUser);
      if (appUser) {
        setUser(appUser);
        if (appUser.email) {
          setPendingEmail(appUser.email);
        }
        if (appUser.emailVerified) {
          try {
            sessionStorage.removeItem(PENDING_EMAIL_KEY);
          } catch {
            // ignore
          }
          navigate(consumePostAuthPath(), { replace: true });
        }
      } else {
        // Allow visitors who just signed up (Supabase doesn't issue a session until confirmed)
        let savedEmail: string | null = null;
        try {
          savedEmail = sessionStorage.getItem(PENDING_EMAIL_KEY);
        } catch {
          savedEmail = null;
        }
        if (!savedEmail) {
          navigate("/auth", { replace: true });
        }
      }
    };

    supabase.auth.getUser().then(({ data }) => {
      handleSessionUser(data.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSessionUser(session?.user ?? null);
    });

    // Periodically refresh verification status when a session exists
    const interval = setInterval(async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const appUser = toAppUser(data.user);
        if (appUser?.emailVerified) {
          try {
            sessionStorage.removeItem(PENDING_EMAIL_KEY);
          } catch {
            // ignore
          }
          navigate(consumePostAuthPath(), { replace: true });
        }
      }
    }, 5000);

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
      clearInterval(interval);
    };
  }, [navigate]);

  const targetEmail = user?.email || pendingEmail || "";

  const handleResendEmail = async () => {
    if (!targetEmail) {
      setMessage("Please return to Sign In and enter your email address.");
      return;
    }
    setIsResending(true);
    setMessage(null);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: targetEmail,
        options: {
          emailRedirectTo: `${SITE_URL}/dashboard`,
        },
      });
      if (error) throw error;
      setMessage("Verification email sent! Please check your inbox.");
    } catch (error: any) {
      setMessage(error?.message || "Failed to resend verification email.");
    } finally {
      setIsResending(false);
    }
  };

  const handleSignOut = async () => {
    try {
      sessionStorage.removeItem(PENDING_EMAIL_KEY);
    } catch {
      // ignore
    }
    await supabase.auth.signOut();
    navigate("/auth");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center font-sans relative bg-cover bg-center p-6 text-slate-800 transition-colors duration-300"
      style={{
        backgroundImage:
          'url("https://images.unsplash.com/photo-1560969184-10fe8719e047?q=80&w=2000&auto=format&fit=crop")',
      }}
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-prussian-blue/40 z-0"></div>

      {/* Abstract Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/20 blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-gold/20 blur-[100px] pointer-events-none z-0"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-10 relative z-10 text-center"
      >
        <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-8">
          <Mail className="text-gold" size={40} />
        </div>

        <h1 className="font-heading text-3xl font-bold text-prussian-blue mb-4">
          Verify your email address
        </h1>

        <p className="text-slate-600 mb-8 leading-relaxed">
          Please verify your email to unlock your application portal. We've sent
          a confirmation link to:
          <br />
          <span className="font-bold text-prussian-blue">{targetEmail}</span>
        </p>

        <div className="space-y-4">
          <button
            onClick={handleResendEmail}
            disabled={isResending}
            className="w-full bg-prussian-blue text-white font-bold py-4 px-6 rounded-xl hover:bg-prussian-blue/90 shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isResending ? (
              <RefreshCw size={20} className="animate-spin" />
            ) : (
              <RefreshCw size={20} />
            )}
            Resend Verification Email
          </button>

          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-lg text-sm font-medium ${message.includes("sent") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
            >
              {message}
            </motion.div>
          )}

          <div className="flex items-center justify-center gap-2 text-sm text-slate-600 mt-6">
            <div className="w-2 h-2 bg-gold rounded-full animate-pulse"></div>
            Waiting for verification...
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200 flex flex-col gap-4">
          <button
            onClick={handleSignOut}
            className="text-sm font-bold text-slate-600 hover:text-prussian-blue flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut size={16} />
            Back to Sign In / try another email
          </button>
        </div>
      </motion.div>
    </div>
  );
}
