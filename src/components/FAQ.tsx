import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, MessageCircle } from "lucide-react";
import { FINANCIAL_FACTS, SEMESTER_CONTRIBUTION_RANGE, formatEuro } from "../content/facts";
import { scrollToId } from "../utils/navigation";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    id: "faq-service-cost",
    question: "How much does Move2Deutschland cost?",
    answer:
      "Our service fees depend on the route and the support you choose, so we do not publish a single price. Request a quote and we will confirm in writing exactly what is included and what is optional before you pay anything. Our fees are separate from university charges, living costs and the money you must show as proof of funds.",
  },
  {
    id: "faq-tuition",
    question: "Is university really free in Germany?",
    answer: `Many public universities do not charge tuition, including for international students, but this is not universal: some federal states and some programmes (often Master's programmes) charge fees, and private universities charge tuition. You will usually still pay a semester contribution (${SEMESTER_CONTRIBUTION_RANGE}, varies by university). Always check the fees for the specific programme you apply to.`,
  },
  {
    id: "faq-blocked-account",
    question: "What is a blocked account (Sperrkonto)?",
    answer: `A blocked account holds money you must show to prove you can pay for living costs. You can withdraw only a fixed amount each month. For students the figure currently indicated is about ${formatEuro(FINANCIAL_FACTS.studyBlockedAccountYearly.amount)} for 12 months (${formatEuro(FINANCIAL_FACTS.studyBlockedAccountMonthly.amount)} a month). The Opportunity Card uses a different figure (about ${formatEuro(FINANCIAL_FACTS.opportunityCardMonthly.amount)} a month). These amounts change, so confirm the current figure on the official source before you pay.`,
  },
  {
    id: "faq-german-language",
    question: "Do I need to speak German to study there?",
    answer:
      "Not always. Many programmes, especially at Master's level, are taught in English and ask for English test results instead. German is still very helpful for daily life and part-time work, and some programmes and the Opportunity Card give credit for it.",
  },
  {
    id: "faq-documents",
    question: "What documents do I need?",
    answer:
      "It depends on your route. Typically you will need your passport, academic certificates and transcripts, proof of language skills, a CV, proof of funds and, for the Opportunity Card, evidence of qualification recognition. The universities and German authorities set the exact list, so we check it with you for your specific case.",
  },
  {
    id: "faq-work-while-studying",
    question: "Can I work while studying?",
    answer:
      "International students can generally work up to 140 full days or 280 half days a year, with rules for term time and specific permits. Do not rely on part-time income to meet the proof-of-funds requirement.",
  },
  {
    id: "faq-after-graduation",
    question: "What happens after I graduate?",
    answer:
      "Graduates of German universities can usually apply for a residence permit of up to 18 months to look for work related to their degree. Approval depends on meeting the legal conditions at the time, and finding a job is not guaranteed.",
  },
  {
    id: "faq-what-we-do",
    question: "What does Move2Deutschland do, and what do we not do?",
    answer:
      "We are a private advisory service. We help you understand your options, prepare documents and avoid common mistakes. We are not a university, a government body or an embassy. Universities decide on admission and German authorities decide on visas and residence permits; no adviser can promise either.",
  },
  {
    id: "faq-process-time",
    question: "How long does the entire process take?",
    answer:
      "It varies a lot: university deadlines, recognition of qualifications, visa appointment availability and document preparation all affect timing. Many applicants need several months, so start early. Winter-semester intakes usually begin in October and summer intakes in April.",
  },
  {
    id: "faq-family",
    question: "Can I bring my family with me?",
    answer:
      "Family reunification may be possible but requires proof of sufficient funds and housing, and rules differ by route. Check the current requirements for your situation before you plan.",
  },
  {
    id: "faq-living-costs",
    question: "What is the cost of living in Germany?",
    answer:
      "Costs depend heavily on the city. Rent is usually the largest expense, with Munich and Frankfurt among the most expensive. Budget for rent, food, health insurance and transport, and check recent figures for your target city. The proof-of-funds amount is a legal minimum, not a budget.",
  },
];

export default function FAQ() {
  const location = useLocation();
  const [openId, setOpenId] = useState<string | null>(faqs[0].id);

  // Deep links such as /#faq-service-cost open and reveal the matching answer.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && faqs.some((f) => f.id === id)) {
      setOpenId(id);
      requestAnimationFrame(() => scrollToId(id, { focus: true }));
    }
  }, [location.hash]);

  return (
    <section id="faq" aria-labelledby="faq-heading" className="section-y bg-white">
      <div className="container-page max-w-4xl">
        <div className="mb-10 max-w-2xl">
          <h2 id="faq-heading" className="font-heading text-h2 font-bold text-prussian-blue mb-3">
            Frequently asked questions
          </h2>
          <p className="text-[#435568] measure">
            Straight answers about study and skilled-worker routes, costs, and how we help.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200 mb-10">
          {faqs.map((faq) => {
            const open = openId === faq.id;
            return (
              <div key={faq.id}>
                <h3 className="m-0">
                  <button
                    id={faq.id}
                    type="button"
                    aria-expanded={open}
                    aria-controls={`${faq.id}-panel`}
                    onClick={() => setOpenId(open ? null : faq.id)}
                    className="flex w-full min-h-14 items-center justify-between gap-4 py-5 text-left transition-colors hover:text-prussian-blue-light cursor-pointer"
                  >
                    <span className="font-sans text-base sm:text-[1.05rem] font-semibold text-prussian-blue">{faq.question}</span>
                    <ChevronDown
                      size={20}
                      aria-hidden="true"
                      className={`shrink-0 text-prussian-blue transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                </h3>
                <div id={`${faq.id}-panel`} role="region" aria-labelledby={faq.id} hidden={!open}>
                  <p className="pb-6 text-sm sm:text-[0.95rem] leading-relaxed text-[#435568] measure">{faq.answer}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-[#f7f6f2] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-heading text-lg font-bold text-prussian-blue">
              Have a question about your specific profile?
            </h3>
            <p className="mt-1 text-sm text-[#435568]">
              Start with the route check or send us a direct message.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <a
              href="#find-route"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("find-route", { focus: true });
              }}
              className="m2d-pressable inline-flex min-h-11 items-center justify-center rounded-full bg-prussian-blue px-6 py-2.5 text-sm font-bold text-white hover:bg-prussian-blue-light"
            >
              Find my route
            </a>
            <Link
              to="/contact"
              className="m2d-pressable inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-prussian-blue hover:border-prussian-blue/40"
            >
              <MessageCircle size={16} aria-hidden="true" /> Contact us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
