import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Testimonial {
  name: string;
  route: string;
  city: string;
  university: string;
  quote: string;
  /** Only true when the person has given written consent and the owner has verified the story. */
  approved: boolean;
}

/**
 * Previously this component shipped four stories with stock photos and
 * auto-rotation. None have documented consent/verification, so they are kept
 * here as `approved: false` and are NOT rendered. Add real, consented stories
 * (and set approved: true) to show this section.
 */
const testimonials: Testimonial[] = [
  {
    name: "Chioma Adebayo",
    route: "Lagos to Munich",
    city: "Munich",
    university: "Technical University of Munich (TUM)",
    quote: "Pending owner verification.",
    approved: false,
  },
];

export default function TestimonialCarousel() {
  const items = testimonials.filter((t) => t.approved);
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;
  const t = items[index];
  const move = (d: number) => setIndex((i) => (i + d + items.length) % items.length);

  return (
    <section aria-labelledby="stories-heading" className="section-y bg-slate-900 text-white">
      <div className="container-page max-w-3xl">
        <h2 id="stories-heading" className="font-heading text-h2 font-bold mb-8 text-center">
          Stories from applicants
        </h2>
        <figure className="rounded-2xl border border-white/15 bg-white/5 p-6" aria-live="polite">
          <blockquote className="measure text-lg leading-relaxed text-slate-100">{t.quote}</blockquote>
          <figcaption className="mt-4 text-sm text-slate-200">
            <strong>{t.name}</strong> - {t.route} - {t.university}
          </figcaption>
        </figure>
        {items.length > 1 && (
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={() => move(-1)} aria-label="Previous story" className="touch-target rounded-full border border-white/40 hover:bg-white/10">
              <ChevronLeft aria-hidden="true" className="mx-auto" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Next story" className="touch-target rounded-full border border-white/40 hover:bg-white/10">
              <ChevronRight aria-hidden="true" className="mx-auto" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
