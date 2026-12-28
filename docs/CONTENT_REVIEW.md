# Content & Business Review Checklist

This document tracks all changeable requirements, financial figures, pricing, contact channels, and marketing claims that require owner verification or approval before production launch.

## 1. Centralised Financial Requirements ([src/content/facts.ts](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/content/facts.ts))

Previously, the app displayed conflicting figures across pages (`€11,208` in Programs, `€11,904` in the study/work assessments, and `€1,027/month` in Opportunity Card text). All financial figures are now managed in `src/content/facts.ts` with route, currency, unit, authoritative source URL, and review date (`2026-11-02`).

| ID | Route | Current Value | Unit | Authoritative Source | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `study-blocked-account-monthly` | Study | €992 | per month | [German Federal Foreign Office](https://www.auswaertiges-amt.de/en/visa-service) | Secondary verification — confirm on official portal |
| `study-blocked-account-yearly` | Study | €11,904 | per year | [German Federal Foreign Office](https://www.auswaertiges-amt.de/en/visa-service) | Secondary verification — supersedes old €11,208 figure |
| `opportunity-card-funds-monthly` | Opportunity Card | €1,091 | per month | [Make it in Germany](https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card) | Secondary verification — replaces €1,027/month |
| `opportunity-card-funds-yearly` | Opportunity Card | €13,092 | per year | [Make it in Germany](https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card) | Secondary verification (12 × monthly) |
| `semester-contribution` | Study | €150–€300 | per semester | [DAAD](https://www.study-in-germany.de/en/) | Owner-unconfirmed typical range; varies by university |

## 2. Service Pricing & Package Inclusions

- **Current state:** No approved pricing schedule is on file in the repository.
- **Implemented behaviour:** [CostsSupport.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/components/CostsSupport.tsx) and [FAQ.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/components/FAQ.tsx) clearly separate Move2Deutschland service fees, university charges, living expenses, financial proof (blocked account), and optional services, and route users to `/contact?topic=quote` ("Request a quote").
- **Action needed:** Provide approved package prices and exact written inclusions if fixed pricing should be displayed publicly.

## 3. Marketing Statistics, University Partnerships & Testimonials

- **Statistics (`500+ Students Placed`, `40+ German Universities`, `98% Visa Success Rate`, `4.9 Candidate Rating`):**
  - Stored in `EVIDENCE_STATS` in [src/content/facts.ts](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/content/facts.ts) with `approved: false`.
  - [SocialProof.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/components/SocialProof.tsx) and [About.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/pages/About.tsx) render statistics immediately without count-up animations, and only when `approved: true` with supporting evidence.
- **University Marquee:**
  - Gated behind `APPROVED_PARTNERS` in [src/content/facts.ts](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/content/facts.ts) so public German universities are not implied to be commercial partners without confirmation.
- **Testimonials:**
  - Unverified stock-photo testimonials in [TestimonialCarousel.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/components/TestimonialCarousel.tsx) are gated behind `approved: false` until written candidate consent and verification are on file.

## 4. Contact Channels, Office Location & Response Times

- **WhatsApp Number (`+234 812 345 6789`):**
  - Sequential digits indicate a placeholder. The WhatsApp chat widget, links, and displayed number have been removed from the UI (`Landing.tsx`, `Contact.tsx`, `Footer.tsx`, `Dashboard.tsx`, `TermsOfService.tsx`) until a verified WhatsApp Business number is supplied. The `whatsappLink()` helper remains in [src/content/facts.ts](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/content/facts.ts) (`verified = false`) for re-enablement later.
- **Response Times:**
  - Unverified claims ("within 2 hours", "within 24 hours") were removed until confirmed via `CONTACT.responseTime`.
- **Social Links:**
  - Placeholder `href="#"` social links in [Footer.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/components/Footer.tsx) and `Contact Support` in [FAQ.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/components/FAQ.tsx) were removed/replaced with `/contact`. Populate `CONTACT.social` with verified profile URLs to display social icons.
- **Office Map:**
  - The "Map coming soon" placeholder section on [Contact.tsx](file:///c:/Users/dayoo/OneDrive/Dokumente/development/move2deutschland/src/pages/Contact.tsx) was removed.

