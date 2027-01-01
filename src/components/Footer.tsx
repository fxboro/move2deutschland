import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Mail,
  MapPin,
  ArrowRight,
  Send,
} from "lucide-react";
import Logo from "./Logo";
import { supabase } from "../lib/supabase";
import { CONTACT } from "../content/facts";

export default function Footer() {
  const currentYear = new Date().getFullYear();


  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "invalid">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus("invalid");
      return;
    }
    setStatus("loading");
    try {
      // Success is shown only after the database confirms the write.
      const { error } = await supabase.from("newsletter_subscribers").insert({
        email: value,
        source: "footer",
      });
      if (error && error.code !== "23505") {
        throw error;
      }
      setEmail("");
      setStatus("success");
    } catch (err) {
      console.error("Newsletter subscription failed:", err);
      setStatus("error");
    }
  };
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 pt-16 pb-8 px-6 md:px-12 relative overflow-hidden">
      {/* Decorative background grid */}
      <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-12 border-b border-slate-800 relative z-10">
        {/* Column 1: Brand Info */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <Logo size="xl" variant="light" />
          <p className="text-slate-300 text-base leading-relaxed max-w-sm">
            An advisory service helping applicants from Nigeria and across Africa
            explore study and skilled-worker routes to Germany. We are not a
            university or a government authority.
          </p>
          {CONTACT.social.length > 0 && (
            <ul className="flex gap-3 list-none p-0 m-0">
              {CONTACT.social.map((s) => {
                const Icon = { Facebook, Twitter, LinkedIn: Linkedin, Instagram }[s.label];
                return (
                  <li key={s.label}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (opens in a new tab)`}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-800 text-slate-100 hover:bg-gold hover:text-prussian-blue"
                    >
                      <Icon size={18} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Column 2: Programs */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="font-heading font-bold text-white text-lg tracking-wider uppercase">
            Routes
          </h3>
          <ul className="flex flex-col gap-3">
            <li>
              <Link
                to="/programs"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                Study Route
              </Link>
            </li>
            <li>
              <Link
                to="/opportunity-card"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                Opportunity Card
              </Link>
            </li>
            <li>
              <Link
                to="/programs"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                Language Prep
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Quick Links */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="font-heading font-bold text-white text-lg tracking-wider uppercase">
            Portal
          </h3>
          <ul className="flex flex-col gap-3">
            <li>
              <Link
                to="/about"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                to="/success-stories"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                Success Stories
              </Link>
            </li>
            <li>
              <Link
                to="/#faq"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                FAQs
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                Contact Us
              </Link>
            </li>
            <li>
              <Link
                to="/partners"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                Partner With Us
              </Link>
            </li>
            <li>
              <Link
                to="/partner/dashboard"
                className="hover:text-gold transition-colors duration-200 text-sm"
              >
                Partner Portal
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact Info & Newsletter */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h3 className="font-heading font-bold text-white text-lg tracking-wider uppercase">
              Stay Updated
            </h3>
            <p className="text-sm text-slate-400">
              Get the latest intake deadlines, blocked account updates, and visa
              guidance.
            </p>
          </div>
          <form onSubmit={handleSubscribe} noValidate className="flex flex-col gap-2">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address for updates
            </label>
            <div className="flex gap-2">
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== "loading") setStatus("idle");
                }}
                aria-invalid={status === "invalid" || undefined}
                aria-describedby="newsletter-status"
                className="min-h-11 flex-grow rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-400"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="min-h-11 shrink-0 rounded-xl bg-gold px-4 py-2.5 font-bold text-prussian-blue hover:bg-gold-hover disabled:opacity-60"
              >
                {status === "loading" ? "Sending..." : "Subscribe"}
              </button>
            </div>
            <p id="newsletter-status" role="status" className="min-h-5 text-sm">
              {status === "invalid" && <span className="text-red-300">Enter a valid email address.</span>}
              {status === "error" && (
                <span className="text-red-300">We could not subscribe you just now. Please try again later.</span>
              )}
              {status === "success" && (
                <span className="text-emerald-300">You are subscribed. Thank you.</span>
              )}
            </p>
          </form>          <div className="flex flex-col gap-3.5 mt-2">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <Mail size={16} className="text-gold" />
              <a href={`mailto:${CONTACT.email}`} className="hover:text-gold">{CONTACT.email}</a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Legal */}
      <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500 relative z-10">
        <p className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span>
            © {currentYear} Move2Deutschland operating under Buytripsnow OÜ All
            rights reserved. Built by{" "}
            <a
              href="https://chimadev.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:underline font-semibold"
            >
              Chima.dev
            </a>
          </span>
        </p>
        <div className="flex gap-6">
          <Link
            to="/privacy"
            className="hover:text-slate-300 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link to="/terms" className="hover:text-slate-300 transition-colors">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
