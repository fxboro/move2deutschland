import React from "react";
import { APPROVED_STATS } from "../content/facts";

/**
 * Renders only statistics the owner has approved with supporting evidence
 * (see EVIDENCE_STATS in content/facts.ts). Values are static: no count-up
 * animation, so visitors never see intermediate numbers.
 */
export default function SocialProof() {
  if (APPROVED_STATS.length === 0) return null;
  return (
    <section aria-label="Verified results" className="container-page">
      <dl className="grid grid-cols-2 gap-6 rounded-2xl bg-prussian-blue p-6 text-center text-white lg:grid-cols-4 md:p-8">
        {APPROVED_STATS.map((s) => (
          <div key={s.id} className="flex flex-col-reverse">
            <dt className="mt-1 text-sm font-semibold uppercase tracking-wide text-slate-100">{s.label}</dt>
            <dd className="font-heading text-3xl font-bold md:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
