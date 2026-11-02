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
    <section id="costs" aria-labelledby="costs-heading" className="section-y bg-slate-50">
      <div className="container-page">
        <div className="mb-8 max-w-3xl">
          <h2 id="costs-heading" className="font-heading text-h2 font-bold text-prussian-blue mb-3">
            What will it cost? Five separate things
          </h2>
          <p className="text-slate-700 measure">
            People often mix these up. Here is who each cost goes to, so you can plan honestly.
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-2 list-none p-0 m-0">
          {rows.map((r) => (
            <li key={r.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-heading text-lg font-bold text-prussian-blue">{r.title}</h3>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-wide text-slate-600">{r.who}</p>
              <p className="mt-3 text-sm text-slate-700 measure">{r.body}</p>
            </li>
          ))}
        </ul>

        <div id="support" className="mt-8 rounded-2xl border border-prussian-blue/20 bg-white p-6">
          <h3 className="font-heading text-h3 font-bold text-prussian-blue">Who does what</h3>
          <div className="mt-4 grid gap-4 text-sm text-slate-700 md:grid-cols-3">
            <p>
              <strong className="text-prussian-blue">Move2Deutschland</strong> is a private advisory service. We explain your
              options, review your documents and help you prepare.
            </p>
            <p>
              <strong className="text-prussian-blue">Universities</strong> decide on admission and set their own deadlines,
              fees and language requirements.
            </p>
            <p>
              <strong className="text-prussian-blue">German authorities</strong> decide on visas and residence permits. No
              adviser can promise an outcome.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

