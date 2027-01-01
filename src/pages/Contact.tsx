import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { CONTACT } from "../content/facts";
import { authUrl } from "../utils/navigation";
import { useSeo, buildBreadcrumbJsonLd, SITE_URL } from "../utils/seo";
import {
  Mail,
  Clock,
  MapPin,
  Send,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  Phone,
  User,
  ChevronDown,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/* ───────────────────────── types / data ───────────────────────── */

interface ContactCard {
  icon: React.ReactNode;
  title: string;
  detail: string;
  sub: string;
  href?: string;
  external?: boolean;
}

const contactCards: ContactCard[] = [
  {
    icon: <Mail className="w-6 h-6" />,
    title: "Send an Email",
    detail: CONTACT.email,
    sub: CONTACT.responseTime ?? "We reply as soon as we can",
    href: `mailto:${CONTACT.email}`,
    external: false,
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: "Office Hours",
    detail: "Monday – Friday: 9 AM – 5 PM (WAT)",
    sub: "Saturday: 10 AM – 2 PM (WAT)",
  },
  {
    icon: <MapPin className="w-6 h-6" />,
    title: "Our Office",
    detail: "Lagos, Nigeria (consultations)",
    sub: "Germany (operations)",
  },
];

const faqQuickLinks = [
  { label: "How much does the service cost?", id: "faq-service-cost" },
  { label: "Do I need to speak German?", id: "faq-german-language" },
  { label: "What documents do I need?", id: "faq-documents" },
  { label: "How long does the process take?", id: "faq-process-time" },
];

const subjectOptions = [
  "General Inquiry",
  "Request a quote",
  "Study Route",
  "Opportunity Card",
  "Visa Support",
  "Partnership",
];

/* ────────────────── animation helpers ────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: "easeOut" },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

/* ═══════════════════════════════════════════════════════
   Contact Page
   ═══════════════════════════════════════════════════════ */

export default function Contact() {
  const [searchParams] = useSearchParams();

  useSeo({
    title: "Contact Move2Deutschland | Request a Germany Relocation Quote & Guidance",
    description:
      "Contact Move2Deutschland to request a written quote or ask questions about studying in Germany or applying for the Opportunity Card (Chancenkarte) from Nigeria and across Africa.",
    path: "/contact",
    keywords: [
      "contact Move2Deutschland",
      "Germany relocation quote",
      "study in Germany consultation Nigeria",
      "Opportunity Card guidance Africa",
      "move to Germany help",
    ],
    jsonLd: [
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/contact#page`,
        url: `${SITE_URL}/contact`,
        name: "Contact Move2Deutschland",
        mainEntity: { "@id": `${SITE_URL}/#organization` },
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    ],
  });

  /* ── form state ── */
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState(
    searchParams.get("topic") === "quote" ? "Request a quote" : "",
  );
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Full name is required.";
    if (!email.trim()) {
      next.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Please enter a valid email address.";
    }
    if (!subject) next.subject = "Please select a subject.";
    if (!message.trim()) next.message = "Message is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || !validate()) return;
    setSending(true);
    setSendError(null);
    try {
      // Only show success once the database has confirmed the write.
      const { error } = await supabase.from("contact_submissions").insert({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject,
        message: message.trim(),
        status: "new",
      });
      if (error) throw error;
      setSubmitted(true);
    } catch (err) {
      console.error("Contact submission failed:", err);
      setSendError(
        "We could not send your message. Please try again, or email us directly.",
      );
    } finally {
      setSending(false);
    }
  };

  /* ────────── input classes ────────── */
  const inputCls =
    "w-full px-4 py-3 bg-slate-50  border border-slate-200  rounded-xl focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all text-sm text-slate-900 ";
  const labelCls = "text-sm font-semibold text-slate-700  mb-1.5 block";

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 transition-colors duration-300">
      <Navbar isAlwaysSolid />
      <main id="main-content" tabIndex={-1}>

        {/* ───────── 1. Hero Banner ───────── */}
        <section className="pt-32 pb-20 bg-prussian-blue text-white relative overflow-hidden">
          {/* decorative blobs */}
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gold/5 rounded-full blur-3xl" />

          <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 text-center">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-block py-1 px-3 rounded-full bg-gold/10 text-gold border border-gold/20 font-bold text-xs uppercase tracking-wider mb-6"
            >
              Contact Us
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-6"
            >
              Get In Touch
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto"
            >
              Have questions about relocating to Germany? We are here to help.
            </motion.p>
          </div>
        </section>

        {/* gradient divider */}
        <div className="h-24 bg-gradient-to-b from-prussian-blue to-slate-50 " />

        {/* ───────── 2. Contact Grid ───────── */}
        <section className="py-24 px-6 md:px-12">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* ── Left: Contact Form ── */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100 ">
                {submitted ? (
                  /* ── Success state ── */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center text-center py-16 gap-4"
                  >
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 mb-2">
                      <CheckCircle className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-heading font-bold text-slate-900 ">
                      Message received
                    </h3>
                    <p className="text-slate-500 max-w-sm">
                      Thank you, {fullName.split(" ")[0]}. We have received your
                      message and will reply by email.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFullName("");
                        setEmail("");
                        setPhone("");
                        setSubject("");
                        setMessage("");
                        setErrors({});
                      }}
                      className="mt-4 text-sm font-semibold text-gold hover:underline cursor-pointer"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  /* ── Form ── */
                  <>
                    <h2 className="text-2xl font-heading font-bold text-slate-900 mb-1">
                      Send Us a Message
                    </h2>
                    <p className="text-slate-700 text-sm mb-8">
                      Fill in the form below and we'll respond as soon as
                      possible.
                    </p>

                    <form
                      onSubmit={handleSubmit}
                      noValidate
                      className="space-y-5"
                    >
                      {/* Full Name */}
                      <div>
                        <label htmlFor="fullName" className={labelCls}>
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <input
                            id="fullName"
                            type="text"
                            aria-required="true"
                            aria-invalid={!!errors.fullName}
                            aria-describedby={
                              errors.fullName ? "fullName-err" : undefined
                            }
                            placeholder="John Doe"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className={`${inputCls} pl-10`}
                          />
                        </div>
                        {errors.fullName && (
                          <p
                            id="fullName-err"
                            className="text-red-700 text-sm font-medium mt-1"
                          >
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label htmlFor="email" className={labelCls}>
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <input
                            id="email"
                            type="email"
                            aria-required="true"
                            aria-invalid={!!errors.email}
                            aria-describedby={
                              errors.email ? "email-err" : undefined
                            }
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={`${inputCls} pl-10`}
                          />
                        </div>
                        {errors.email && (
                          <p id="email-err" className="text-red-700 text-sm font-medium mt-1">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      {/* Phone */}
                      <div>
                        <label htmlFor="phone" className={labelCls}>
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <input
                            id="phone"
                            type="tel"
                            placeholder="+234 800 000 0000"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className={`${inputCls} pl-10`}
                          />
                        </div>
                      </div>

                      {/* Subject */}
                      <div>
                        <label htmlFor="subject" className={labelCls}>
                          Subject <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <HelpCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <select
                            id="subject"
                            aria-required="true"
                            aria-invalid={!!errors.subject}
                            aria-describedby={
                              errors.subject ? "subject-err" : undefined
                            }
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className={`${inputCls} pl-10 pr-10 appearance-none cursor-pointer`}
                          >
                            <option value="">Select a subject…</option>
                            {subjectOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                        {errors.subject && (
                          <p
                            id="subject-err"
                            className="text-red-700 text-sm font-medium mt-1"
                          >
                            {errors.subject}
                          </p>
                        )}
                      </div>

                      {/* Message */}
                      <div>
                        <label htmlFor="message" className={labelCls}>
                          Message <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          id="message"
                          rows={5}
                          aria-required="true"
                          aria-invalid={!!errors.message}
                          aria-describedby={
                            errors.message ? "message-err" : undefined
                          }
                          placeholder="Tell us how we can help you…"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className={inputCls}
                        />
                        {errors.message && (
                          <p
                            id="message-err"
                            className="text-red-700 text-sm font-medium mt-1"
                          >
                            {errors.message}
                          </p>
                        )}
                      </div>

                      {sendError && (
                        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-800">
                          {sendError}
                        </div>
                      )}

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={sending}
                        className="w-full min-h-12 py-3.5 rounded-xl bg-gold text-prussian-blue font-bold text-sm flex items-center justify-center gap-2 hover:bg-gold-hover transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        {sending ? "Sending..." : "Send Message"}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>

            {/* ── Right: Info Cards ── */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="flex flex-col gap-5"
            >
              {contactCards.map((card, i) => {
                const inner = (
                  <>
                    <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      {card.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-bold text-slate-900 text-lg mb-0.5">
                        {card.title}
                      </h3>
                      <p className="text-sm text-slate-700 font-medium">
                        {card.detail}
                      </p>
                      <p className="text-sm text-slate-600 mt-0.5">{card.sub}</p>
                    </div>
                    {card.href && (
                      <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-gold group-hover:translate-x-1 transition-all duration-300 shrink-0" />
                    )}
                  </>
                );

                const cls =
                  "group bg-white  rounded-2xl p-6 shadow-md border border-slate-100  hover:shadow-lg hover:border-gold/20 transition-all duration-300 flex items-center gap-5";

                return (
                  <motion.div key={i} variants={fadeUp} custom={i}>
                    {card.href ? (
                      <a
                        href={card.href}
                        target={card.external ? "_blank" : undefined}
                        rel={card.external ? "noopener noreferrer" : undefined}
                        className={cls}
                        aria-label={card.title}
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className={cls}>{inner}</div>
                    )}
                  </motion.div>
                );
              })}

            </motion.div>
          </div>
        </section>

        {/* ───────── 3. FAQ Quick Links ───────── */}
        <section className="py-24 px-6 md:px-12 bg-white transition-colors">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <span className="inline-block py-1 px-3 rounded-full bg-gold/10 text-gold border border-gold/20 font-bold text-xs uppercase tracking-wider mb-4">
                FAQ
              </span>
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-slate-900 ">
                Looking for quick answers?
              </h2>
              <p className="text-slate-700 mt-3 max-w-lg mx-auto text-sm">
                Check out our most commonly asked questions — or reach out
                directly using the form above.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto"
            >
              {faqQuickLinks.map((q, i) => (
                <motion.div key={i} variants={fadeUp} custom={i}>
                  <Link
                    to={`/#${q.id}`}
                    className="group flex items-center gap-4 bg-slate-50 rounded-2xl p-5 border border-slate-100 hover:border-gold/20 transition-all duration-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold shrink-0 group-hover:scale-110 transition-transform duration-300">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-slate-700 flex-1">
                      {q.label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-gold group-hover:translate-x-1 transition-all duration-300 shrink-0" />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ───────── CTA Section ───────── */}
        <section className="py-24 px-6 md:px-12 bg-prussian-blue text-white relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-gold/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gold/5 rounded-full blur-3xl" />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center relative z-10"
          >
            <span className="inline-block py-1 px-3 rounded-full bg-gold/10 text-gold border border-gold/20 font-bold text-xs uppercase tracking-wider mb-6">
              Start Today
            </span>
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">
              Ready to Begin Your Journey?
            </h2>
            <p className="text-white/70 mb-10 max-w-xl mx-auto">
              Whether you're exploring your options or ready to take the next
              step, our team is here to guide you every step of the way.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={authUrl({ mode: "signup", redirect: "/dashboard" })}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-gold text-prussian-blue font-bold rounded-xl hover:brightness-105 transition-all shadow-lg cursor-pointer"
              >
                Start application
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
