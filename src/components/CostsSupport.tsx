import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { FINANCIAL_FACTS, SEMESTER_CONTRIBUTION_RANGE, formatFact, reviewNote } from "../content/facts";

/**
 * Separates the five kinds of money applicants ask about. Only approved
 * business pricing may be shown as a number; until then we offer a quote.
 */
export default function CostsSupport() {
  const study = FINANCIAL_FACTS.studyBlockedAccountYearly;
  const studyM = FINANCIAL_FACTS.studyBlockedAccountMonthly;
  const oc = FINANCIAL_FACTS.opportunityCardMonthly;

  const rows: { title: string; who: string; body: React.ReactNode }[] = [
    {
      title: "Our service fees",
      who: "Paid to Move2Deutschland",
      body: (
        <>
          Fees depend on the route and the support you choose. We do not publish a price list; request a quote and we will
          confirm in writing what is included and what is optional before you pay.{" "}
          <Link to="/contact?topic=quote" className="font-semibold text-prussian-blue underline">
            Request a quote
          </Link>
          .
        </>
      ),
    },
    {
      title: "University-related charges",
      who: "Paid to the university",
      body: (
        <>
          Many public universities charge no tuition, but some states and programmes do, and private universities charge
          fees. Expect a semester contribution ({SEMESTER_CONTRIBUTION_RANGE}) and possible application or assessment fees.
        </>
      ),
    },
    {
      title: "Living expenses",
      who: "Your own budget",
      body: <>Rent, food, health insurance and transport vary a lot by city. Budget for your target city rather than a national average.</>,
    },
    {
      title: "Financial proof",
      who: "Your money, held in a blocked account",
      body: (
        <>
          Students: about {formatFact(studyM)} ({formatFact(study).replace(" per year", "")} for 12 months). Opportunity Card:
          about {formatFact(oc)}. This is your own money for living costs, not a fee.{" "}
          <span className="text-slate-600">{reviewNote(study)}</span>{" "}
          <a
            href={study.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-prussian-blue underline"
          >
            Official source <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          . Blocked-account providers may charge their own set-up and monthly fees.
        </>
      ),
    },
    {
      title: "Optional services",
      who: "Quoted separately",
      body: <>Extras such as language preparation or arrival support are optional and are listed with a price in your quote.</>,
    },
  ];

  return (
    <section id="costs" aria-labelledby="costs-heading" className="section-y bg-[#f7f6f2]">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <h2 id="costs-heading" className="font-heading text-h2 font-bold text-prussian-blue">
              What moving to Germany actually costs
            </h2>
            <p className="mt-3 text-[#435568] measure leading-relaxed">
              Five separate buckets, so advisory fees never get confused with your own living funds.
            </p>

            <div id="support" className="mt-8 border-t border-slate-300/80 pt-6">
              <h3 className="font-heading text-lg font-bold text-prussian-blue">Who does what</h3>
              <dl className="mt-4 space-y-4 text-sm text-[#435568]">
                <div>
                  <dt className="font-bold text-prussian-blue">Move2Deutschland</dt>
                  <dd className="mt-0.5 leading-relaxed">
                    Private advisory service. We explain options, review documents, and help you prepare.
                  </dd>
                </div>
                <div className="border-t border-slate-200/80 pt-3">
                  <dt className="font-bold text-prussian-blue">Universities</dt>
                  <dd className="mt-0.5 leading-relaxed">
                    Decide on admission and set their own deadlines, fees, and language requirements.
                  </dd>
                </div>
                <div className="border-t border-slate-200/80 pt-3">
                  <dt className="font-bold text-prussian-blue">German authorities</dt>
                  <dd className="mt-0.5 leading-relaxed">
                    Decide on visas and residence permits. No adviser can promise an outcome.
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ul className="rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80 list-none p-0 m-0 shadow-sm">
              {rows.map((r) => (
                <li key={r.title} className="m2d-scroll-reveal p-6 sm:p-7">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h3 className="font-heading text-lg sm:text-xl font-bold text-prussian-blue">{r.title}</h3>
                    <span className="text-xs font-semibold text-[#9a740e]">{r.who}</span>
                  </div>
                  <p className="mt-2.5 text-sm sm:text-[0.95rem] leading-relaxed text-[#435568] measure tabular-nums">
                    {r.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

