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
    <footer className="m2d-footer-surface border-t border-white/10 text-slate-300 pt-16 pb-8 px-6 md:px-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f3dfa0]/45 to-transparent pointer-events-none"
      />
      <div aria-hidden="true" className="m2d-footer-grid absolute inset-0 pointer-events-none" />
      <div aria-hidden="true" className="m2d-grain absolute inset-0 pointer-events-none" />
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-12 border-b border-white/10 relative z-10">
        {/* Column 1: Brand Info */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <Logo size="xl" variant="light" />
          <p className="text-slate-300/90 text-base leading-relaxed max-w-sm">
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
                      className="m2d-pressable flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-slate-100 backdrop-blur-sm hover:border-gold hover:bg-gold hover:text-prussian-blue"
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
          <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#f3dfa0]/90">
            Routes
          </h3>
          <ul className="flex flex-col gap-3">
            <li>
              <Link
                to="/programs"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                Study Route
              </Link>
            </li>
            <li>
              <Link
                to="/opportunity-card"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                Opportunity Card
              </Link>
            </li>
            <li>
              <Link
                to="/programs"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                Language Prep
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Quick Links */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#f3dfa0]/90">
            Portal
          </h3>
          <ul className="flex flex-col gap-3">
            <li>
              <Link
                to="/about"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                to="/success-stories"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                Success Stories
              </Link>
            </li>
            <li>
              <Link
                to="/#faq"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                FAQs
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                Contact Us
              </Link>
            </li>
            <li>
              <Link
                to="/partners"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                Partner With Us
              </Link>
            </li>
            <li>
              <Link
                to="/partner/dashboard"
                className="hover:text-[#f3dfa0] transition-colors duration-200 text-sm text-slate-300"
              >
                Partner Portal
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact Info & Newsletter */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#f3dfa0]/90">
              Stay Updated
            </h3>
            <p className="text-sm text-slate-300/85 leading-relaxed">
              Get the latest intake deadlines, blocked account updates, and visa
              guidance.
            </p>
          </div>
          <form onSubmit={handleSubscribe} noValidate className="flex flex-col gap-2">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address for updates
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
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
                className="min-h-11 flex-grow rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-sm px-4 py-2.5 text-sm text-white placeholder-slate-400 transition-colors focus:border-[#f3dfa0]/60 focus:bg-white/[0.09] focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="m2d-pressable min-h-11 shrink-0 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-prussian-blue hover:bg-gold-hover disabled:opacity-60 cursor-pointer"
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
          </form>
          <div className="flex flex-col gap-3.5 mt-1">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-[#f3dfa0]">
                <Mail size={16} aria-hidden="true" />
              </span>
              <a
                href={`mailto:${CONTACT.email}`}
                className="hover:text-[#f3dfa0] transition-colors break-all"
              >
                {CONTACT.email}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Legal */}
      <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400 relative z-10">
        <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-center sm:text-left">
          <span>
            © {currentYear} Move2Deutschland operating under Buytripsnow OÜ All
            rights reserved. Built by{" "}
            <a
              href="https://chimadev.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#f3dfa0] hover:text-gold hover:underline font-semibold"
            >
              chimadev.com
            </a>
          </span>
        </p>
        <div className="flex gap-6">
          <Link
            to="/privacy"
            className="hover:text-slate-200 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link to="/terms" className="hover:text-slate-200 transition-colors">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
