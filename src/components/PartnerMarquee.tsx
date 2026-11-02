import React from "react";
import { APPROVED_PARTNERS } from "../content/facts";

/**
 * Lists institutions only when a partnership has been confirmed by the owner.
 * Static (non-scrolling) so it respects reduced-motion and needs no pause control.
 */
export default function PartnerMarquee() {
  if (APPROVED_PARTNERS.length === 0) return null;
  return (
    <section aria-labelledby="partners-heading" className="border-y border-slate-200 bg-slate-100/60 py-8">
      <div className="container-page text-center">
        <h2 id="partners-heading" className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-700">
          Confirmed partner institutions
        </h2>
        <ul className="m-0 flex list-none flex-wrap justify-center gap-3 p-0">
          {APPROVED_PARTNERS.map((p) => (
            <li key={p} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800">
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
