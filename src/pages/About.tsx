import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";
import {
  Target,
  Eye,
  Heart,
  Users,
  GraduationCap,
  Clock,
  UsersRound,
  Quote,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useSeo, buildBreadcrumbJsonLd, SITE_URL } from "../utils/seo";

/* ─── Animated Counter (inline, matches SocialProof pattern) ─── */
interface CounterProps {
  value: number;
  duration?: number;
  suffix?: string;
}

function Counter({ value, duration = 1500, suffix = "" }: CounterProps) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const totalFrames = Math.round(duration / 16);
    let frame = 0;
    const animate = () => {
      frame++;
      const progress = frame / totalFrames;
      const ease = progress * (2 - progress);
      setCount(Math.round(value * ease));
      if (frame < totalFrames) requestAnimationFrame(animate);
      else setCount(value);
    };
    requestAnimationFrame(animate);
  }, [isVisible, value, duration]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

/* ─── Data ─── */
const teamMembers = [
  {
    name: "Chima Dayo",
    role: "Founder & Lead Consultant",
    bio: "A Nigerian who relocated to Germany and navigated the system first-hand. Now dedicated to opening the same doors for others.",
    image: "/images/about/chima-profile-thumb.jpg",
    imageAvif: "/images/about/chima-profile-thumb.avif",
    imageWebp: "/images/about/chima-profile-thumb.webp",
  },
  {
    name: "Tresor",
    role: "University Admissions Specialist",
    bio: "With deep knowledge of the German university landscape, Tresor matches candidates to the perfect programs for their ambitions.",
    image: "/images/about/tresor-profile-about.jpg",
    imageAvif: "/images/about/tresor-profile-about.avif",
    imageWebp: "/images/about/tresor-profile-about.webp",
  },
  {
    name: "Nenette",
    role: "German Integration Advisor",
    bio: "A German national who bridges cultures, guiding candidates through bureaucracy, language milestones, and daily life in Germany.",
    image: "/images/about/nenette-profile-about.jpg",
    imageAvif: "/images/about/nenette-profile-about.avif",
    imageWebp: "/images/about/nenette-profile-about.webp",
  },
];

// OWNER REVIEW: these figures have no supporting evidence on file, so they are not shown.
// Move them back into `stats` once verified (see docs/CONTENT_REVIEW.md).
const unverifiedStats = [
  { label: "Students Placed", value: 500, suffix: "+", icon: Users },
  {
    label: "Partner Universities",
    value: 40,
    suffix: "+",
    icon: GraduationCap,
  },
  { label: "Years Experience", value: 6, suffix: "+", icon: Clock },
  { label: "Team Members", value: 12, suffix: "", icon: UsersRound },
];

const stats: typeof unverifiedStats = [];

const values = [
  {
    icon: Target,
    title: "Our Mission",
    description:
      "To make Germany accessible to every qualified African professional and student.",
    color: "bg-blue-50  text-prussian-blue ",
  },
  {
    icon: Eye,
    title: "Our Vision",
    description: "A world where geography doesn't limit opportunity.",
    color: "bg-yellow-50  text-gold",
  },
  {
    icon: Heart,
    title: "Our Values",
    description:
      "Transparency, Excellence, and Genuine Care — in everything we do.",
    color: "bg-rose-50  text-rose-500 ",
  },
];

/* ─── Shared animation variants ─── */
const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" as const },
};

/* ─── Page Component ─── */
export default function About() {
  useSeo({
    title: "About Move2Deutschland | Germany & Europe Relocation Advisors for Africa",
    description:
      "Learn how Move2Deutschland (operating under Buytripsnow OÜ) helps students and skilled workers from Nigeria and across Africa prepare for German university admissions and the Opportunity Card career pathway. Private advisory service, not a university or government authority.",
    path: "/about",
    keywords: [
      "Move2Deutschland",
      "Germany relocation advisory Africa",
      "Nigeria to Germany education consultant",
      "career relocation Germany Europe",
      "Buytripsnow OÜ",
    ],
    jsonLd: [
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about#page`,
        url: `${SITE_URL}/about`,
        name: "About Move2Deutschland",
        about: { "@id": `${SITE_URL}/#organization` },
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ]),
    ],
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-[#0b1f33]">
      <div className="m2d-scroll-progress" aria-hidden="true" />
      <Navbar isAlwaysSolid />

      {/* ═══════════════════ 1. Hero Banner ═══════════════════ */}
      <section
        aria-labelledby="about-hero-heading"
        className="relative isolate overflow-hidden bg-[#071a2b] text-white"
      >
        <picture className="absolute inset-0 -z-20">
          <source
            type="image/avif"
            srcSet="/images/heroes/about-hero-640.avif 640w, /images/heroes/about-hero-1440.avif 1440w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/images/heroes/about-hero-640.webp 640w, /images/heroes/about-hero-1440.webp 1440w"
            sizes="100vw"
          />
          <img
            src="/images/heroes/about-hero-1440.jpg"
            srcSet="/images/heroes/about-hero-640.jpg 640w, /images/heroes/about-hero-1440.jpg 1440w"
            sizes="100vw"
            alt=""
            width={1440}
            height={810}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-[#071a2b]/60 via-[#071a2b]/78 via-45% to-[#071a2b]/95 md:bg-gradient-to-r md:from-[#071a2b]/95 md:via-[#071a2b]/72 md:via-55% md:to-[#071a2b]/18"
        />

        <div
          aria-hidden="true"
          className="m2d-grain absolute inset-0 -z-10 pointer-events-none"
        />

        <div className="container-page pt-36 pb-20 sm:pt-40 sm:pb-24 md:pt-44 md:pb-28">
          <p
            className="hero-entrance inline-flex items-center gap-3 text-xs sm:text-[0.8125rem] font-medium tracking-[0.14em] uppercase text-[#f3dfa0]/95 mb-6 sm:mb-7"
            style={{ ["--hero-delay" as string]: "40ms" }}
          >
            <span className="hero-eyebrow-rule" aria-hidden="true" />
            <span>About Move2Deutschland</span>
          </p>

          <h1
            id="about-hero-heading"
            className="hero-entrance hero-headline font-heading max-w-[17ch] text-[#fcfbf7]"
            style={{ ["--hero-delay" as string]: "110ms" }}
          >
            <span className="block">Built from lived experience</span>
            <em className="hero-headline-italic block mt-1 sm:mt-1.5">
              in Lagos and Germany.
            </em>
          </h1>

          <p
            className="hero-entrance mt-6 sm:mt-7 text-[1.02rem] sm:text-[1.15rem] leading-[1.6] text-slate-100/90 max-w-[38ch] sm:max-w-[50ch] prose-pretty"
            style={{ ["--hero-delay" as string]: "180ms" }}
          >
            Move2Deutschland is a private advisory service under Buytripsnow OÜ helping Nigerian and African applicants prepare accurate university and Opportunity Card applications.
          </p>

          <div
            className="hero-entrance mt-8 sm:mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ ["--hero-delay" as string]: "250ms" }}
          >
            <Link
              to="/#eligibility-check"
              className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-[0.95rem] sm:text-base font-bold text-prussian-blue shadow-[0_12px_28px_-8px_rgba(7,26,43,0.45)] hover:bg-gold-hover"
            >
              <span>Check your eligibility</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a
              href="#our-story"
              className="m2d-pressable inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 backdrop-blur-sm px-7 py-3.5 text-[0.95rem] sm:text-base font-semibold text-white hover:bg-white/20"
            >
              <span>Read our story</span>
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════ 2. Founder Story ═══════════════════ */}
      <section
        id="our-story"
        className="scroll-mt-24 section-y px-6 md:px-12 bg-[#f7f6f2]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Image column */}
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[4/5] max-w-md mx-auto lg:mx-0">
                <picture>
                  <source
                    type="image/avif"
                    srcSet="/images/about/chima-profile-about.avif"
                  />
                  <source
                    type="image/webp"
                    srcSet="/images/about/chima-profile-about.webp"
                  />
                  <img
                    src="/images/about/chima-profile-about.jpg"
                    alt="Chima Dayo — Founder of Move2Deutschland"
                    width={800}
                    height={1000}
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </picture>
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-prussian-blue/40 via-transparent to-transparent" />
              </div>

              {/* Decorative accent */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-2xl bg-gold/20 border-2 border-gold/30 -z-10 hidden lg:block" />
              <div className="absolute -top-4 -left-4 w-16 h-16 rounded-full bg-prussian-blue/10 -z-10 hidden lg:block" />
            </motion.div>

            {/* Story column */}
            <motion.div {...fadeUp} transition={{ duration: 0.7, delay: 0.15 }}>
              <h2 className="font-heading text-h2 font-bold text-prussian-blue mb-6">
                From Lagos to Germany without guesswork
              </h2>

              <div className="space-y-4 text-[#435568] leading-relaxed measure">
                <p>
                  <strong className="text-prussian-blue">Chima Dayo</strong> moved
                  from Lagos to Germany with little structured guidance. Sorting
                  through uni-assist rules, blocked accounts, embassy appointments,
                  and recognition checks took far longer than it should have.
                </p>
                <p>
                  After completing his studies and building his career in Germany,
                  Chima started{" "}
                  <strong className="text-prussian-blue">Move2Deutschland</strong>{" "}
                  to give prospective students and skilled workers from Africa clear,
                  honest preparation before they commit money or apply.
                </p>
              </div>

              {/* Pull-quote */}
              <figure className="mt-8 border-l-2 border-gold pl-5 py-1">
                <blockquote className="text-prussian-blue font-medium italic leading-relaxed text-base sm:text-lg">
                  "Talent is spread across the world. Clear information about how to
                  relocate legally should be too."
                </blockquote>
                <figcaption className="mt-2 text-sm font-semibold text-[#435568]">
                  Chima Dayo, Founder
                </figcaption>
              </figure>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ 3. Mission & Values ═══════════════════ */}
      <section className="py-24 px-6 md:px-12 bg-white transition-colors">
        <div className="max-w-7xl mx-auto">
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block py-1 px-3 rounded-full bg-gold/10 text-gold border border-gold/20 font-bold text-xs uppercase tracking-wider mb-4">
              What Drives Us
            </span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-prussian-blue mb-4">
              Mission, Vision & Values
            </h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              The principles that guide every candidate interaction and every
              success story.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  whileHover={{
                    y: -8,
                    boxShadow:
                      "0 20px 25px -5px rgba(0, 49, 83, 0.08), 0 0 0 2px rgba(255, 204, 0, 0.15)",
                  }}
                  className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100 text-center group transition-all duration-300 cursor-pointer"
                >
                  <div
                    className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}
                  >
                    <Icon size={32} />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-prussian-blue mb-3">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed text-sm">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 4. Team Section ═══════════════════ */}
      <section className="py-24 px-6 md:px-12 bg-slate-50 ">
        <div className="max-w-7xl mx-auto">
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block py-1 px-3 rounded-full bg-gold/10 text-gold border border-gold/20 font-bold text-xs uppercase tracking-wider mb-4">
              The People Behind the Mission
            </span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-prussian-blue mb-4">
              Meet Our Team
            </h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              A dedicated crew of consultants, advisors, and experts who've
              walked the path themselves.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {teamMembers.map((member, idx) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{
                  y: -8,
                  boxShadow:
                    "0 20px 40px -10px rgba(0, 49, 83, 0.12), 0 0 0 2px rgba(255, 204, 0, 0.15)",
                }}
                className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100 text-center group transition-all duration-300"
              >
                {/* Avatar */}
                <div className="relative w-28 h-28 mx-auto mb-6">
                  <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-slate-100 group-hover:border-gold/40 transition-colors duration-300 shadow-md">
                    {member.imageAvif || member.imageWebp ? (
                      <picture>
                        {member.imageAvif && (
                          <source type="image/avif" srcSet={member.imageAvif} />
                        )}
                        {member.imageWebp && (
                          <source type="image/webp" srcSet={member.imageWebp} />
                        )}
                        <img
                          src={member.image}
                          alt={member.name}
                          width={112}
                          height={112}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </picture>
                    ) : (
                      <img
                        src={member.image}
                        alt={member.name}
                        width={112}
                        height={112}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    )}
                  </div>
                  {/* Online dot */}
                  <div className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white " />
                </div>

                <h3 className="font-heading text-lg font-bold text-prussian-blue mb-1">
                  {member.name}
                </h3>
                <p className="text-gold font-semibold text-xs uppercase tracking-wider mb-4">
                  {member.role}
                </p>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {member.bio}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 5. Company Stats ═══════════════════ */}
      {stats.length > 0 && (
        <section className="py-20 px-6 md:px-12 bg-slate-900 relative overflow-hidden">
          {/* Decorative blurs */}
          <div className="absolute top-0 left-0 w-60 h-60 bg-gold/5 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-prussian-blue/30 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10">
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.6 }}
              className="text-center mb-14"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-3">
                Our Impact in Numbers
              </h2>
              <p className="text-slate-400 text-base max-w-xl mx-auto">
                Every number represents a life changed, a barrier broken, and a
                dream realized.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                      <Icon size={26} className="text-gold" />
                    </div>
                    <div className="font-heading font-extrabold text-3xl md:text-4xl text-white mb-2">
                      <Counter value={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-xs md:text-sm text-slate-400 font-semibold tracking-wider uppercase">
                      {stat.label}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════ 6. CTA Section ═══════════════════ */}
      <section className="py-24 px-6 md:px-12 bg-prussian-blue relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,204,0,0.08),transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(255,255,255,0.04),transparent_50%)] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.span
            {...fadeUp}
            transition={{ duration: 0.5 }}
            className="inline-block py-1 px-3 rounded-full bg-gold/10 text-gold border border-gold/20 font-bold text-xs uppercase tracking-wider mb-6"
          >
            Take the First Step
          </motion.span>

          <motion.h2
            {...fadeUp}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight"
          >
            Ready to Start Your
            <br className="hidden sm:block" /> Journey to Germany?
          </motion.h2>

          <motion.p
            {...fadeUp}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-slate-300 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Take our free 2-minute eligibility quiz and discover the best
            pathway to tuition-free education or a skilled-worker visa in
            Germany.
          </motion.p>

          <motion.div {...fadeUp} transition={{ duration: 0.7, delay: 0.3 }}>
            <Link to="/#questionnaire">
              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 0 40px rgba(255,204,0,0.5)",
                }}
                whileTap={{ scale: 0.95 }}
                className="bg-gold text-prussian-blue font-bold text-lg py-4 px-10 rounded-full shadow-[0_0_20px_rgba(255,204,0,0.4)] transition-all duration-300 cursor-pointer"
              >
                Check My Eligibility — It's Free
              </motion.button>
            </Link>
          </motion.div>

        </div>
      </section>

      <Footer />
    </div>
  );
}
