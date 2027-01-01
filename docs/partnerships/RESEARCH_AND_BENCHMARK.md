# Move2Deutschland Partnership Program — Research, Benchmark & Blueprint

**Legal Operating Entity:** Buytripsnow OÜ (Estonia, EU)  
**Platform:** Move2Deutschland  
**Document Purpose:** Actionable benchmark research, two-track partnership program architecture, ethical recruitment standards, and EU/German compliance blueprint.  
**Contract Baseline Referenced:** `2026-v1` (aligned with `supabase/migrations/0004_partnership_program.sql` and `src/services/partnerService.ts`)

> **Important Positioning Disclaimer:** Move2Deutschland and its partners provide general informational guidance, educational/career preparation coordination, and administrative onboarding support. Neither Move2Deutschland nor any partner may guarantee visas, residence permits, university admissions, qualification recognition outcomes, or employment offers. All immigration and recognition decisions rest solely with the competent German authorities and diplomatic missions.

---

## Executive Summary

International education and skilled-migration partnerships succeed when they combine **high-trust vetting**, **transparent economics**, **ethical candidate protection**, and **tight legal boundaries**. This blueprint benchmarks:

1. **Eurasia Institute for International Education (EIIE, Berlin)** as a mature German pathway-provider archetype.
2. **Global independent-agent standards** (ICEF Agent Code of Conduct, London Statement 2012, British Council Agent Quality Framework & National Code of Ethical Practice, industry commission/clawback norms).
3. **Ethical B2B international recruitment frameworks** (WHO Global Code of Practice & 2023 Safeguards List, Germany's GIZ/BA *Triple Win* program, BMG's *Faire Anwerbung Pflege Deutschland* RAL seal, ILO Fair Recruitment / Employer-Pays Principle).
4. **German statutory realities** (Opportunity Card / *Chancenkarte* §§ 20a & 20b AufenthG, Legal Services Act / *RDG*, SGB III § 296 private placement fee rules, EU GDPR Chapter V transfers, and Estonian OÜ B2B VAT Reverse Charge).

From these benchmarks, Move2Deutschland should operate a **strictly bifurcated two-track program**:

- **Track 1 — Independent Consultants & Referral Agents (`independent_agent`)**: Transparent, tiered referral commissions paid strictly on verified net service-package revenue (never on prohibited jobseeker/trainee placement fees), 90-day attribution (`?ref=M2D-XXXXXX`), ICEF/AQF-aligned ethical code, anti-fraud controls, and census/clawback rules.
- **Track 2 — B2B Institutional Partnerships (`institutional`)**: Tailored partnerships with German hospitals/healthcare groups, employers, universities/schools, licensed recruiters, and public institutions—anchored by WHO safeguard screening, Employer-Pays guarantees, Opportunity Card alignment, and structured consent-gated intake.

---

## 1. Benchmark Breakdown: Eurasia Institute for International Education (Berlin)

### 1.1 Verified Profile

| Attribute | Verified Public Detail |
| :--- | :--- |
| **Legal Entity** | EIIE EURASIA Institute for International Education GmbH |
| **Location** | TechnoCampus Berlin, Siemensdamm 62, 13627 Berlin, Germany |
| **Founded** | 1993 |
| **Regulatory / Test Status** | Registered with the Berlin Senate as a private supplementary school; official accredited exam center for **TestDaF** and **telc** |
| **Partner Network Footprint** | Network across 100+ countries spanning schools, higher education institutions, educational consultancies/agencies, and auxiliary service providers (travel, insurance, banking) |
| **Agent Channel & Portal** | Dedicated **Agent Portal** for authorized representatives; formal partnership intake (`partnership@eurasia-institute.com`) |

### 1.2 Pathway & Partner Model Breakdown

1. **Multi-Vertical Pathway Portfolio**
   - **Academic Pathways:** Intensive German language training bundled with *Studienkolleg* / foundation preparation and direct Bachelor's, Master's, or PhD placement bridges into German state and private universities (e.g., publicly listed partners such as University of Flensburg, HS Wismar, SRH Berlin).
   - **Vocational / Career Pathways (*Ausbildung*):** Dual vocational training routes combining classroom instruction and practical employer training.
   - **Healthcare Pathways:** Dedicated *Nursing Traineeship Pathways* (German language prep up to B1/B2 plus Medical German terminology paired with 3-year state-certified paid clinical *Ausbildung*) and *Specialisation Pathways for Medical Doctors (MDs)*.
   - **Integrated Logistics Ecosystem:** Bundled referrals/partnerships for ancillary services (blocked accounts, insurance, travel, accommodation, exam centers).

2. **B2B Agent Agreement & Non-Public Commission Governance**
   - Specific agent commission percentages and incentive tiers are **not published publicly**; they are negotiated and executed privately via written B2B Agent Agreements after agency vetting.
   - Application forms and GTCs distinguish between core institutional tuition/course fees and **transitory items** (local third-party consultancy services such as CV coaching, motivational-letter support, document translation, or legalization billed on behalf of cooperating local entities).

3. **Refund, Retention & Document Authenticity Clauses**
   - **Institution cancellation:** Full refund of fees paid if the provider cancels a booked program.
   - **Visa refusal / early withdrawal / missing entry requirements:** Administrative retention applies (publicly disclosed examples cite minimum retention such as €250 to cover administrative costs depending on processing stage).
   - **Digital/online courses:** Fees for already-accessed/invoiced online lessons are generally excluded from refunds (with vouchers sometimes used for structural schedule changes).
   - **Document integrity:** Contractually places responsibility for the authenticity and accuracy of all submitted academic and personal records on the applicant.

### 1.3 Key Takeaways for Move2Deutschland

| Adopt from Eurasia Institute | Differentiate / Strengthen for Move2Deutschland |
| :--- | :--- |
| Dedicated **Partner Portal** with structured application tracking and onboarding. | **Publicly transparent program framework** (clear tier mechanics, milestones, and ethical fee rules upfront—reducing asymmetry and attracting higher-integrity agents). |
| **Multi-pathway architecture** spanning study, vocational *Ausbildung*, and healthcare rather than single-product referrals. | **Explicit digital self-serve attribution** (`?ref=M2D-XXXXXX` + 90-day tracking) and real-time referral status visibility for both partner and staff. |
| Clear separation of **core program fees vs. third-party transitory costs** in contracts and invoices. | **Hard Employer-Pays wall** for healthcare/*Ausbildung*/job placements so candidates are never charged prohibited placement fees directly or indirectly. |
| Strict **document authenticity accountability** and staged cancellation/refund definitions. | **Built-in WHO Safeguards screening**, **RDG legal-advice red lines**, and **GDPR Chapter V (SCC)** controls for cross-border Africa–EU workflows. |
| Bundled auxiliary ecosystem (language, exams, insurance, banking). | **Strict non-guarantee positioning** across marketing and partner scripts—avoiding language that implies guaranteed admission or guaranteed visas. |

---

## 2. Recommended Move2Deutschland Track 1: Independent Consultants & Referral Agents

**Target `partner_type`:** `independent_agent`  
**Target `organization_type`:** `independent_consultant` (plus solo advisors, boutique study-abroad consultancies, language schools, diaspora community mentors, and career coaches).

### 2.1 Ethical Code Benchmarks Applied

Track 1 incorporates the core tenets of:
- **ICEF Agent Code of Conduct** (act in candidate's best interest, accurate/current destination and cost info, zero tolerance for document fraud, conflict-of-interest disclosure, legal compliance in origin and destination countries).
- **London Statement (2012)** & **British Council Agent Quality Framework (AQF) / National Code of Ethical Practice for UK Education Agents**, structured around six pillars:
  1. *Integrity* — honest, non-deceptive counseling.
  2. *Objectivity* — avoid steering candidates solely toward higher-commission options.
  3. *Professional Competence & Due Care* — stay current on German rules (no outdated visa thresholds or myths).
  4. *Transparency* — disclose referral relationships and any separate local coaching/translation fees clearly in writing.
  5. *Confidentiality* — protect candidate personal data under GDPR standards.
  6. *Professional Behavior* — obey origin-country, EU, and German regulations, including RDG boundaries.

### 2.2 Tiered Commission Model & Benchmarks

Global international education pathway commissions typically fall in the **10%–20%** range of net first-year tuition (with lower ranges of 10%–15% for selective/public institutions and 15%–20%+ for competitive private/pathway providers; vocational or intensive language schools sometimes vary higher). Move2Deutschland should adapt this benchmark to its **actual collected net advisory/program revenue**—never promising fixed earnings.

> **Critical Fee-Source Distinction (Anti-Exploitation Rule):**
> - **Advisory / Study / Language-Prep Service Packages** (where candidates voluntarily purchase Move2Deutschland non-placement educational/preparation services): Tiered percentage commissions apply strictly to **net collected M2D service revenue** (excluding VAT, payment-processor fees, refunds, chargebacks, and pass-through third-party fees such as embassy/VFS charges, blocked-account deposits, health insurance premiums, uni-assist fees, or exam fees).
> - **Job, *Ausbildung*, and Healthcare Placements**: Under the ILO Employer-Pays Principle and German **§ 296 SGB III**, **zero commission may ever be funded by fees charged to a jobseeker or trainee**. Any partner referral fee on employment/healthcare/*Ausbildung* placements must be funded exclusively out of **employer-paid or institution-paid B2B service fees**, and only in compliant markets/roles.

#### Recommended Illustrative Tier Structure (Aligned with DB `tier` Enum)

| Tier (`partners.tier`) | Qualification Threshold (Verified Converted Referrals / 12 Months)* | Suggested Service-Fee Commission Rate (`commission_rate_pct`) | Key Enablement & Perks |
| :--- | :--- | :--- | :--- |
| **Bronze** *(Default)* | 0 – 4 enrolled/converted referrals | **10.00%** (schema default) | Standard Partner Portal, `M2D-XXXXXX` link, approved brand kit, compliance onboarding pack |
| **Silver** | 5 – 14 converted referrals (and ≥ 90% document integrity pass rate) | **12.50%** | Priority counselor review SLA, quarterly product/policy briefing, co-branded info sheet |
| **Gold** | 15 – 29 converted referrals (and strong retention / low ineligible rate) | **15.00%** | Dedicated partner manager, quarterly co-hosted webinar, early access to new partner cohorts |
| **Strategic** | 30+ converted referrals *or* formally contracted regional hub | **Custom (up to 18–20% cap on eligible net service fees)** | Custom MOU/MSA, joint regional campaign support, annual compliance audit review |

*\*Thresholds and percentages above are **recommended program design targets**, not guaranteed partner income or industry-mandated rates. Final rates are governed solely by each partner's executed written agreement and approved `partners.commission_rate_pct` field.*

### 2.3 Attribution, Commission Milestones & Clawback Policy

1. **90-Day Attribution Window**
   - Unique tracking code format: `M2D-XXXXXX` passed via `?ref=M2D-XXXXXX` or submitted manually inside the Partner Portal with documented candidate consent.
   - **Attribution Model:** **First valid recorded touch** within a **90-calendar-day** window from link capture or portal submission to account signup/intake.
   - **Deduplication Rule:** If a candidate is already active in Move2Deutschland's CRM or was previously submitted by another partner within 90 days, the referral is marked `ineligible` (duplicate) with a timestamped reason. Self-referrals (matching partner email, phone, payment instrument, or household/device anomaly) are strictly disqualified.
   - **Dispute Window:** Partners may contest an attribution decision within **14 calendar days** of status notification by providing timestamped evidence of prior candidate consent and counseling.

2. **Milestone Lifecycle Mapping (`partner_referrals.status` → `payout_status`)**

| Referral Status | Operational Definition | Commission / Payout Status |
| :--- | :--- | :--- |
| `submitted` | Lead submitted via Partner Portal or captured via `?ref=M2D-XXXXXX` | `pending` (€0 accrued) |
| `contacted` | M2D team has initiated first contact / verification | `pending` |
| `in_review` | Candidate profile, documents, and route eligibility being screened | `pending` |
| `enrolled` | Candidate signed agreement, paid eligible net service fee (or confirmed compliant institutional cohort placement), **and passed initial withdrawal/census window** | `eligible` (once census/cooling-off cleared; otherwise held `pending`) |
| `visa_granted` | Candidate's visa/residence permit approved by competent German mission (optional milestone bonus tier for fully funded B2B cohorts only; never guarantees visa outcomes) | `eligible` / bonus unlocked if contracted |
| `ineligible` | Duplicate lead, outside route scope, WHO-safeguarded active recruitment violation, or missing baseline criteria | `void` |
| `withdrawn` | Candidate withdrew, refunded, or did not proceed prior to census date | `void` (or clawback if already paid) |

3. **Census Window & Clawback Terms (Benchmark: 4–6 Weeks Post-Enrollment)**
   - Commissions move from `pending` to `eligible` **only after** (a) net payment has settled with no pending dispute/chargeback, AND (b) a **30-to-42-day (4–6 week) census/cooling-off window** has elapsed without withdrawal, statutory cancellation, or refund.
   - **Full/Partial Clawback Triggers:** If a candidate withdraws and receives a refund, initiates a chargeback, is discovered to have submitted fraudulent documents with partner knowledge/negligence, or violates ethical-fee rules, 100% (or pro-rata portion matching the refunded fee) of the commission is **voided or offset** against the next payout cycle (or invoiced back if the partner is terminated).
   - **Visa Refusal Neutrality:** Because visa decisions are outside any party's control, commissions must **not** be designed to incentivize risky or low-eligibility filings; refunds of M2D service fees resulting from early withdrawal/visa refusal follow the written student/client GTC and trigger proportional commission adjustment.
   - **Payout Cadence:** Monthly or bi-monthly batch payout (e.g., Net 30 after invoice approval), minimum payout threshold recommended at **€100** to reduce cross-border banking fees; balances below threshold roll over.

### 2.4 Onboarding, Vetting & Ongoing Governance

1. **Application Intake (`partner_applications.status = 'pending'`)**
   - Collect legal name/entity, country & city, website/social footprint, experience summary, focus routes, estimated annual volume, and ethical-compliance attestation.
2. **Due Diligence Review (`under_review`)**
   - Identity & business registration check (KYC/KYB), digital footprint & complaint screening (reviews, social media for prohibited "guaranteed visa" claims), sanctions/PEP check on beneficial owners, and 1–2 reference checks for agencies claiming established volume.
   - **Sub-Agent Disclosure:** Agents must disclose whether they use sub-agents/local scouts. Unregistered sub-agent chains are prohibited; where approved, the primary partner bears full contractual and compliance liability for downstream actors.
3. **Approval & Activation (`approved` → `partners` record `active`)**
   - Auto-issue unique `M2D-XXXXXX` code, set default tier (`bronze`) and rate (`10.00%`), require digital acceptance of **`contract_version: 2026-v1`** (`contract_accepted_at`, `contract_signed_name`) incorporating the Code of Conduct, GDPR DPA/SCCs, RDG boundary clause, and payout details verification.
   - Require completion of a short **M2D Compliance & German Pathways Briefing** (covering current Opportunity Card rules, non-guarantee scripts, and WHO safeguards) before unlocking active payout eligibility.
4. **Escalation & Enforcement (`suspended` / `terminated`)**
   - Immediate suspension pending review for misrepresentation, unapproved candidate fees, "guaranteed visa" ads, GDPR mishandling, or suspected document tampering.

### 2.5 Compliance Guardrails & Anti-Fraud Controls

- **Zero Visa/Admission Guarantee Ban:** Prohibited wording list ("100% visa", "guaranteed job", "guaranteed admission", "bypass embassy", "fast-track guarantee").
- **Mandatory Written Fee Disclosure:** If an independent agent charges a candidate for separate local services (e.g., local coaching, notarization, certified translations), those fees must be itemized in writing as **independent agent services**, distinct from Move2Deutschland fees, and may **never** apply to job/*Ausbildung* placement.
- **Marketing & Brand Rules:** No bidding on Move2Deutschland trademarked search terms, no spoofed domains/social handles impersonating M2D or German government bodies (*Auswärtiges Amt*, *Make it in Germany*, *BA/ZAV*), and approved-claims kit only.
- **Technical Anti-Fraud:** Automated detection for duplicate candidate emails/phones, rapid spike submissions, abnormal `ineligible`/`withdrawn` ratios, self-referrals, and bank-account/beneficiary mismatch between contracted entity and payout destination.
- **Immutable Staff Controls:** Enforced at database layer—partners cannot edit their own `tier`, `commission_rate_pct`, `status`, `partner_code`, `commission_amount_eur`, `payout_status`, or referral `status`.

### 2.6 Track 1 Dashboard KPIs

| Category | KPI | Operational Use |
| :--- | :--- | :--- |
| **Volume & Funnel** | Submitted referrals (by route & month); Contacted → In-Review → Enrolled conversion % | Pipeline forecasting & partner enablement |
| **Quality & Integrity** | Qualification rate (`(in_review + enrolled + visa_granted) / submitted`); Document authenticity pass %; Duplicate/ineligible rate % | Tier promotion gate & anti-fraud signal |
| **Outcome Monitoring** | Withdrawal/refund rate % (within 42-day census); Visa-outcome tracking (informational—never used to punish good-faith advising, tracked to detect systemic mis-screening) | Advises training & route-criteria updates |
| **Financial & SLA** | Net commission earned, `pending` vs `eligible` vs `paid` EUR totals; Average review turnaround (target: ≤ 3 business days); Average payout cycle time | Partner trust & cash-flow governance |
| **Compliance** | Active complaints/grievances (target: 0 substantiated fee/fraud breaches); Annual Code of Conduct re-attestation completion % | Suspension/termination triggers |

---

## 3. Recommended Move2Deutschland Track 2: B2B Institutional Partnerships

**Target `partner_type`:** `institutional`  
**Target `organization_type` values:** `hospital_healthcare`, `employer_company`, `university_school`, `licensed_recruiter`, `public_institution`

### 3.1 B2B Value Proposition

German institutions and employers face structural talent and enrollment bottlenecks—yet direct cross-border recruitment from Africa and third countries exposes them to **high drop-off rates, fragmented recognition processes, visa delays, unauthorized-agency risks, and severe reputational harm** if candidates are charged illicit fees or recruited unsustainably.

Move2Deutschland's B2B partnership proposition delivers:
1. **Pre-Screened, Route-Validated Pipelines:** Candidates organized by verified qualifications, language CEFR level, recognition readiness, and legal pathway (`study`, `opportunity_card`, `healthcare_nursing`, `vocational_ausbildung`).
2. **Compliance-by-Design Governance:** Explicit alignment with the WHO Global Code of Practice, ILO Employer-Pays Principle, *Faire Anwerbung Pflege Deutschland* criteria, GDPR SCCs, and German RDG boundaries.
3. **Structured Administrative Readiness:** Complete digital dossiers, timeline transparency, and fewer incomplete applications entering employer HR or university admissions queues.
4. **Single EU Contracting Counterparty:** Clean B2B contracting and EU reverse-charge invoicing through **Buytripsnow OÜ (Estonia, EU)**.
5. **Post-Arrival & Retention Orientation:** Practical integration guidance reducing early attrition during onboarding or first semester.

### 3.2 Collaboration Models Matrix

| Partner Segment (`organization_type`) | Primary Collaboration Model | Commercial Structure (Employer/Institution-Paid Only Where Employment Applies) | Key Deliverables |
| :--- | :--- | :--- | :--- |
| **Hospitals & Care Groups** (`hospital_healthcare`) | Ethical Cohort Pipeline (Nursing *Ausbildung* / Recognition Bridge / Post-B1–B2 Integration) | B2B cohort retainer + milestone-based employer fee (e.g., signed training/employment contract, onboarding milestone). **Zero fee to nurse/trainee.** | WHO-screened candidate pool, language prep coordination, recognition dossier checklist, structured onboarding pack |
| **Employers / Mittelstand** (`employer_company`) | Direct Skilled-Talent & Opportunity Card Matching (§§ 20a/20b, Blue Card / Skilled Worker referrals) | B2B search/success fee or annual talent-partnership subscription paid strictly by employer | Role-mapped candidate shortlists, Opportunity Card points readiness check, trial-work coordination info, relocation logistics partner referrals |
| **Universities, *Studienkollegs* & *Ausbildung* Schools** (`university_school`) | International Admissions & Foundation Bridge Pipeline | Institutional recruitment agreement / per-enrolled-student net-tuition fee (where permitted by law/institution policy) or non-exclusive informational MOU for public tuition-free institutions | Pre-screened academic dossiers, language test readiness (TestDaF/telc/Goethe), reduced incomplete apps, pre-arrival orientation |
| **Licensed Recruiters** (`licensed_recruiter`) | Co-Brokering / Ethical Origin-or-Destination Delivery Alliance | Transparent written revenue-split / SLA fee-share schedule, strictly sub-agent-disclosed and Employer-Pays compliant | Licensed local sourcing or German-side employer representation, verified license registry proof, joint compliance audits |
| **Public Institutions / Chambers / Development Bodies** (`public_institution`) | Non-Commercial MOU, Mobility Pilot, or Skills-Partnership Program | Non-commission / grant-backed / cost-recovery pilot framework | Transparent reporting, ethical migration research/data sharing (aggregated/anonymized), joint pre-departure briefings |

### 3.3 Ethical Recruitment Guarantees (Africa Focus)

#### A. WHO Global Code of Practice (2010) & 2023 Safeguards List

Under the **WHO Global Code of Practice on the International Recruitment of Health Personnel**, countries on the **WHO Health Workforce Support and Safeguards List 2023** (UHC service coverage index below 55 and health workforce density below the global median of 49 doctors/nurses/midwives per 10,000 population) face acute health-system shortages and must be protected against "brain drain."

**40 of the 55 countries on the 2023 WHO Safeguards List are in Africa:**

> Angola, Benin, Burkina Faso, Burundi, Cameroon, Central African Republic, Chad, Comoros *(added 2023)*, Congo, Côte d'Ivoire, Democratic Republic of the Congo, Djibouti, Equatorial Guinea, Eritrea, Ethiopia, Gabon, Gambia, Ghana, Guinea, Guinea-Bissau, Lesotho, Liberia, Madagascar, Malawi, Mali, Mauritania, Mozambique, Niger, Nigeria, Rwanda *(added 2023)*, Senegal, Sierra Leone, Somalia, South Sudan, Sudan, Togo, Uganda, United Republic of Tanzania, Zambia *(added 2023)*, Zimbabwe *(added 2023)*.

**Move2Deutschland Operational Policy for Track 2 Healthcare Recruitment:**
1. **No Active Recruitment Without G2G Mandate:** Move2Deutschland will **not** conduct active international recruitment campaigns or employer-commissioned headhunting of health personnel (nurses, midwives, doctors) residing in any of the 40 WHO-safeguarded African countries unless conducted strictly under an explicit, verifiable **bilateral government-to-government (G2G) agreement** that complies with WHO safeguards.
2. **Scope Precision:** This safeguard governs *active international recruitment of health personnel*. It does **not** restrict non-health sectors (e.g., IT, engineering, hospitality, technical *Ausbildung*), nor does it prohibit individuals from independently seeking self-initiated higher education or informational guidance on German study/migration rules.
3. **Prioritize Surplus & Bilateral Partner Corridors:** For active healthcare pipelines, align with countries outside the WHO Safeguards List and/or structured G2G/bilateral mobility partnerships (see *Triple Win* below). Always re-verify the current WHO list before launching any new country cohort (next scheduled WHO revisions apply).

#### B. Germany *Triple Win* (GIZ & ZAV/BA) & *Faire Anwerbung Pflege Deutschland* (BMG/KDA)

Move2Deutschland benchmarks all healthcare partnerships against Germany's two flagship state-backed frameworks:
- ***Triple Win* Program (GIZ + Bundesagentur für Arbeit / ZAV, est. 2013):**
  - *Three wins:* (1) Safe, fair migration and equal working conditions for nurses; (2) sustainable staffing for German clinics/care homes; (3) zero destructive brain drain by cooperating only with partner nations that have a nursing surplus (notably **Tunisia** as a long-standing African Triple Win partner country, alongside non-African partners such as the Philippines, Indonesia, Vietnam, and specific Indian states; note that separate bilateral skills/mobility initiatives also evolve with countries like Morocco, Egypt, and Kenya, which must be verified individually rather than conflated with core Triple Win).
- ***Faire Anwerbung Pflege Deutschland* (BMG / KDA — RAL Quality Seal):**
  - Benchmark standard even before formal seal certification: **Employer-Pays Principle**, written transparency of migration timelines/contracts/wages in a language the candidate understands, alignment with WHO Global Code, ILO core conventions, and UN Guiding Principles on Business and Human Rights, and zero hidden debt-bondage or punitive retention-bond clauses.

#### C. ILO General Principles & Operational Guidelines for Fair Recruitment ("Employer-Pays Principle")

> **"No worker should pay for a job. Recruitment fees and related costs should not be charged directly or indirectly, in whole or in part, to workers."**

For **all** employment, healthcare, and vocational *Ausbildung* placements, Move2Deutschland partners must contractually commit that **none** of the following costs are shifted to candidates—neither upfront, nor via wage deductions, kickbacks, inflated tied services, or sub-agent intermediaries:
- Sourcing, advertising, interviewing, selection, and placement fees.
- Mandatory job-specific visa/work-permit/administrative processing fees required by the employer.
- Mandatory pre-employment medical clearances, screenings, or trade tests.
- Employer-mandated language/pre-departure training and credential-verification fees tied directly to a job offer.
- Deployment travel/transport and mandatory tied insurance required for the contracted placement.
- Any coercive "penalty bond" designed to trap a worker in an exploitative contract (any permissible training-cost repayment clause under German labor law must be reviewed by qualified German labor counsel and remain strictly lawful, proportionate, and time-limited).

*(Where candidates choose independently to purchase optional self-study tools or pursue self-funded university study prior to any job offer, such payments must be clearly voluntary, transparently priced, and never conditioned on a promised job.)*

### 3.4 Alignment with *Make it in Germany* Opportunity Card (*Chancenkarte* §§ 20a & 20b AufenthG)

Track 2 employers and licensed recruiters should understand how the Opportunity Card fits into sourcing pipelines—without treating it as a substitute for employer sponsorship where direct skilled-worker permits apply.

**Statutory Framework:** §§ 20a & 20b *Aufenthaltsgesetz* (AufenthG)

1. **Universal Basic Requirements (All Applicants)**
   - **Financial self-sufficiency (*Sicherung des Lebensunterhalts*):** Currently **€1,091 net/month** (**€13,092 for a full 12-month card**) via blocked account (*Sperrkonto*) or formal declaration of commitment (*Verpflichtungserklärung*). *(Note: This reflects the current BAföG base + 10% statutory job-search surcharge and supersedes the earlier 2024 rate. Always verify live figures on `make-it-in-germany.com` and the relevant German embassy before issuing candidate materials.)*
   - Adequate **health insurance** and a **valid passport**.

2. **Two Entry Routes (§ 20a AufenthG)**
   - **Route 1 — Skilled Worker Route (§ 20a Abs. 3 AufenthG):** Full recognition of a foreign university degree or vocational qualification in Germany. **No points required** and no strict statutory language certificate threshold (though practical language skills are strongly advised for employer integration).
   - **Route 2 — Points System Route (§ 20a Abs. 4 & § 20b AufenthG):**
     - **Mandatory Baseline Gatekeepers:** (1) Foreign university degree or vocational qualification of **at least 2 years** (state-recognized in country of origin) or German Chamber of Commerce Abroad (*AHK*) qualification, **AND** (2) **German A1** *or* **English B2** (CEFR).
     - **Minimum Score:** **≥ 6 points** across the statutory table:

| Criterion (§ 20b AufenthG) | Points |
| :--- | :---: |
| Partial recognition of foreign qualification / official deficit notice (*Anteilige Anerkennung*) | **4** |
| Qualification in a shortage (*Mangelberuf*) occupation | **1** |
| German **B2+** / **B1** / **A2** | **3** / **2** / **1** |
| English **C1+** / **B2** | **3** / **2** |
| Professional experience: **5+ yrs** (within last 7 yrs) / **2+ yrs** (within last 5 yrs) | **3** / **2** |
| Age at application: **Under 35** / **35–39** | **2** / **1** |
| Legal continuous residence in Germany **≥ 6 months** in last 5 yrs (non-tourist) | **1** |
| Accompanying spouse/partner also qualifies & applies simultaneously | **1** |

3. **Key Rights & Employer Touchpoints**
   - Maximum validity: **1 year**.
   - Permitted **secondary work (*Nebenbeschäftigung*)**: up to **20 hours/week**.
   - Permitted **trial work (*Probearbeiten*)**: up to **2 weeks per prospective employer**—enabling Track 2 employers to evaluate candidates in practice before converting to a full-time residence title (e.g., EU Blue Card or Skilled Worker permit).
   - **Compliance Boundary:** Track 2 partners may use these statutory criteria for general pre-screening readiness checklists only; **individualized visa-eligibility legal determinations** must be referred to a licensed German immigration lawyer (*Rechtsanwalt / Fachanwalt für Migrationsrecht*) under RDG.

### 3.5 B2B Institutional Intake & Governance Workflow

```text
1. Inquiry & Profile Intake (partner_applications: partner_type = 'institutional')
        │
2. Compliance, License & WHO Safeguard Screening (under_review)
   - Verify corporate registry (Handelsregister / local equivalent) & recruiting licenses
   - Screen target source countries against WHO 2023 Safeguards List (for health roles)
   - Confirm Employer-Pays attestation & zero-fee policy acceptance
        │
3. Scoping, Legal Contracting & Data Governance (approved -> partners: active)
   - Execute B2B MSA/MOU + Ethics Addendum + GDPR DPA (and SCCs if non-EEA)
   - Assign partner_code (M2D-XXXXXX), tier, & named account lead
        │
4. Role / Cohort Intake Brief
   - Define role/program specs, target CEFR level, recognition status, timeline,
     non-binding headcount target, and exact employer-covered cost schedule
        │
5. Consent-Gated Candidate Pipeline (partner_referrals)
   - Collect explicit GDPR consent before sharing any candidate dossier
   - Verify baseline documents & route fit (study / opportunity_card / healthcare / ausbildung)
        │
6. Milestone Tracking & Authorized Escalation
   - Track submitted -> contacted -> in_review -> enrolled -> visa_granted
   - Escalate legal visa questions strictly to licensed German immigration lawyers
        │
7. Post-Arrival Check-In & Annual Ethical Audit
   - Verify candidate received promised terms with zero hidden fees/deductions
   - Review SLA, retention, and compliance incidents before renewal
```

---

## 4. Legal, GDPR & EU Compliance Checklist (Buytripsnow OÜ)

> *Note: This checklist is an operational governance blueprint, not formal legal advice. Buytripsnow OÜ must have final contracts, DPAs, SCCs, VAT wording, and German-market terms reviewed by qualified Estonian/EU corporate-tax counsel and a German Rechtsanwalt (migration & labor law).*

### 4.1 GDPR (EU 2016/679) & Cross-Border Data Transfers

- [ ] **Controller / Processor Mapping:** Document where Buytripsnow OÜ acts as Controller (direct candidate signups, platform operations) vs. Processor or independent/joint Controller with B2B hospitals, universities, employers, or independent agents.
- [ ] **Lawful Basis (Art. 6):** Capture explicit, granular consent (Art. 6(1)(a)) or contract-necessity basis (Art. 6(1)(b)) before transferring candidate dossiers to third-party partners; **never** bundle mandatory marketing consent with application consent.
- [ ] **Transparency Notices (Art. 13/14):** Update Privacy Policy to explicitly list partner categories, cross-border recipient regions, retention periods, and candidate rights.
- [ ] **Data Minimization (Art. 5(1)(c)):** Share only fields needed at each stage (e.g., anonymized or skills-only summary before shortlisting; passports/IDs/transcripts only after mutual interest & explicit consent).
- [ ] **Special-Category & High-Risk Data:** Treat medical clearances, criminal-record checks, and identity scans with strict encryption, RBAC, and minimal retention (delete raw uploads promptly when no longer required).
- [ ] **Data Processing Agreements (Art. 28):** Require signed DPAs with all processors (CRM, email, cloud, sub-contractors, verification vendors).
- [ ] **Chapter V International Transfers (Art. 44–49):** For transfers to partners/agents in **third countries without an EU Adequacy Decision** (including most African countries and certain cloud vendors):
  - [ ] Execute current **EU Standard Contractual Clauses (SCCs)** (Art. 46).
  - [ ] Complete and archive a **Transfer Impact Assessment (TIA)** assessing local surveillance/legal access risks.
  - [ ] Enforce supplementary technical safeguards (TLS in transit, AES-256 at rest, MFA, role-scoped portal access rather than emailing unencrypted passport PDFs).
- [ ] **Data Subject Rights & Breach Protocol:** Maintain a workflow to honor access/erasure/rectification requests within 1 month (Art. 12), maintain a **Record of Processing Activities (Art. 30)**, and document a **72-hour supervisory-authority breach notification procedure (Art. 33)** (Estonian Data Protection Inspectorate — *Andmekaitse Inspektsioon*).

### 4.2 German Legal Services Act (*Rechtsdienstleistungsgesetz* — RDG)

- [ ] **Strict Prohibition on Unauthorized Legal Advice (§ 2 RDG):** Any individualized legal assessment of a specific person's visa eligibility, drafting legal arguments for consulates/*Ausländerbehörde*, or formal representation before immigration authorities is a **restricted legal service** in Germany. Violations risk **fines up to €50,000**, **legally void contracts** (loss of payment enforceability), and exposure to criminal liability under **§ 95 AufenthG** for incorrect/false statements.
- [ ] **Do NOT Rely on "Ancillary Service" (§ 5 RDG) for Core Visa Work:** Core immigration adjudication/strategy cannot safely be bundled as an "ancillary" add-on to relocation or referral packages.
- [ ] **Operational Red Line (Embed in Partner Contract & UI):**
  - **Allowed:** General public information about pathways, generic checklists, document-formatting/translation coordination, appointment-portal guidance, housing/insurance/banking logistics referrals, and non-binding readiness awareness.
  - **Prohibited (unless performed by a licensed *Rechtsanwalt*):** Advising a named individual *"you legally qualify for § X visa"*, selecting a visa legal strategy on their behalf, submitting legal pleadings, or representing applicants before German embassies or *Ausländerbehörde*.
- [ ] **Mandatory Legal Escalation Panel:** Maintain referral relationships with licensed German immigration attorneys (*Fachanwälte für Migrationsrecht*, verifiable in the official *Bundesrechtsanwaltsregister*) for complex cases, appeals, or legal eligibility opinions.

### 4.3 German Private Placement & Labor-Market Law (§§ 296 & 297 SGB III)

- [ ] **No Upfront Jobseeker Fees:** Under § 296 SGB III, private placement agencies are **prohibited** from accepting advance payments/deposits (*Vorschüsse*) from jobseekers; written form is mandatory.
- [ ] **Jobseeker Fee Cap & Prohibitions:** Where German law permits private jobseeker placement fees at all, fees are capped at **€2,000 (incl. VAT)** and strictly success-dependent (void under § 297 SGB III if defective). **Absolute ban** on charging fees to **apprentices/*Ausbildung* trainees** or **Minijob** jobseekers.
- [ ] **Move2Deutschland Higher Standard:** Adopt full **Employer-Pays** across **all** employment, healthcare, and *Ausbildung* placements—zero jobseeker/trainee placement fees regardless of whether the candidate is currently inside or outside Germany.
- [ ] **No Unlicensed Temporary Staffing (*AÜG*):** Clarify contractually that Move2Deutschland is **not** operating as a temporary-work/staffing agency (*Arbeitnehmerüberlassung*) and does not supply leased labor.

### 4.4 EU / Estonia Corporate, Tax, VAT & Financial Controls (Buytripsnow OÜ)

- [ ] **Corporate Disclosures:** Include Buytripsnow OÜ legal name, Estonian registry code, registered address, contact email, and VAT ID (once/as registered) on all partner agreements, invoices, and footer/legal notices.
- [ ] **B2B EU VAT Reverse Charge (EU VAT Directive Art. 196):**
  - [ ] Verify EU B2B partners' VAT IDs via the **VIES** system before issuing net-price invoices and include mandatory **"Reverse charge"** invoice legend (plus Estonian VD recapitulative statement reporting).
  - [ ] Monitor the Estonian **€40,000** annual domestic VAT registration threshold—while remembering that **cross-border intra-EU B2B service purchases/sales** require proper Estonian VAT ID registration (limited or full) for reverse-charge declarations on monthly KMD/VD filings.
  - [ ] Apply documented **third-country (non-EU) place-of-supply rules** and reverse-charge handling for incoming software/SaaS and non-EU agent invoices with Estonian accountant sign-off.
- [ ] **Partner Payout Invoices & Tax Responsibility:** Require compliant invoice/credit-note documentation prior to payout; stipulate that independent agents are sole independent contractors responsible for their own local income taxes, social contributions, and registrations—never employees or legal representatives of Buytripsnow OÜ.
- [ ] **KYC / AML / Sanctions Screening:** Screen institutional partners, beneficial owners, and independent agents against EU/UN sanctions lists prior to approval and before payouts; pay out **only** to verified bank accounts matching the contracted legal name (no anonymous crypto or unexplained third-party accounts).
- [ ] **Anti-Bribery & Anti-Corruption:** Include strict prohibition on bribes, kickbacks, facilitation payments to public/consular/university officials, or undisclosed side payments.

### 4.5 Consumer Protection, Transparency & Grievance Mechanism

- [ ] **Mandatory Non-Guarantee Notices:** Display clear disclaimers across partner marketing, intake forms, and portals stating visas, admissions, recognition, and job offers cannot be guaranteed.
- [ ] **Clear Refund & Withdrawal Terms:** Separate non-refundable accessed digital products from refundable/cancellable services and third-party pass-through fees; honor applicable EU consumer statutory withdrawal rules for direct B2C digital/service sales.
- [ ] **Accessible Candidate Grievance Channel:** Operate a dedicated, confidential reporting channel (linked in candidate portal and onboarding emails) allowing candidates to report any partner demanding unauthorized placement fees, guaranteeing visas, holding passports, or pressuring document fabrication—with **non-retaliation protection** and a defined investigation SLA (acknowledge ≤ 48 hours, initial containment ≤ 5 business days).
- [ ] **Records & Audit Retention:** Retain signed partner agreements (`2026-v1` + acceptance timestamps), consent logs, fee disclosures, and payout ledgers in accordance with Estonian accounting/tax retention law (typically 7 years for financial records) balanced against GDPR deletion cycles for candidate ID documents.

---

## 5. Alignment Matrix: Blueprint → Live Platform Schema

To ensure operational readiness without duplicating logic, this blueprint maps directly onto Move2Deutschland's partnership schema (`supabase/migrations/0004_partnership_program.sql`):

| Blueprint Component | Table / Field Mapping | Security / Operational Guardrail |
| :--- | :--- | :--- |
| Two-track structure | `partner_applications.partner_type` & `partners.partner_type` (`'independent_agent' \| 'institutional'`) | Separate onboarding copy, checklists, and fee rules per track |
| Institutional segmentation | `partner_applications.organization_type` (`'hospital_healthcare' \| 'employer_company' \| 'university_school' \| 'licensed_recruiter' \| 'public_institution' \| 'independent_consultant'`) | Drives WHO safeguard check when `hospital_healthcare` or `healthcare_nursing` is selected |
| Onboarding pipeline | `partner_applications.status` (`'pending' \| 'under_review' \| 'approved' \| 'rejected'`) | Public/auth can `INSERT` only as `'pending'` with null `admin_notes` / `reviewed_by` |
| Unique attribution code | `partners.partner_code` (`M2D-XXXXXX`) + `register_referral_by_code(...)` RPC | SECURITY DEFINER RPC lets signed-up candidates record `?ref=` safely without exposing `public.partners` |
| Tiers & commission rate | `partners.tier` (`'bronze' \| 'silver' \| 'gold' \| 'strategic'`), `partners.commission_rate_pct` (default `10.00`) | Immutable to partners via DB trigger; staff-only edits |
| Contract acceptance | `partners.contract_version` (`'2026-v1'`), `contract_accepted_at`, `contract_signed_name` | Must be populated before enabling payout eligibility |
| Route tracking | `partner_referrals.route` (`'study' \| 'opportunity_card' \| 'healthcare_nursing' \| 'vocational_ausbildung' \| 'other'`) | Triggers route-specific compliance flags (Employer-Pays / WHO / RDG) |
| Referral & payout states | `partner_referrals.status` (`'submitted'...'visa_granted' \| 'ineligible' \| 'withdrawn'`), `payout_status` (`'pending' \| 'eligible' \| 'paid' \| 'void'`) | Partners may `INSERT`/`SELECT` own referrals but cannot modify `status`, `commission_amount_eur`, or `payout_status` |
| Suspension / termination | `partners.status` (`'active' \| 'suspended' \| 'terminated'`) | Staff-only trigger; immediate halt to referrals & pending payouts on fraud/ethics breach |

---

## 6. Sources & Authoritative References

- **Eurasia Institute for International Education (EIIE, Berlin):** `eurasia-institute.com` (network, Agent Portal, academic/Studienkolleg/Ausbildung/healthcare pathways, TestDaF/telc accreditation, GTCs & refund framework).
- **ICEF Agent Code of Conduct & Agency Status (IAS):** `icef.com` (ethical counseling, fraud zero tolerance, conflict-of-interest & vetting standards).
- **British Council Agent Quality Framework (AQF), National Code of Ethical Practice for UK Education Agents & London Statement (2012):** `britishcouncil.org` (six ethical principles, counselor training, sub-agent governance).
- **WHO Global Code of Practice on the International Recruitment of Health Personnel (2010) & Health Workforce Support and Safeguards List 2023:** `who.int` / ReliefWeb summary (55 countries globally, 40 in Africa, UHC index < 55 & workforce density < 49/10,000 criteria).
- **Germany *Triple Win* Program (GIZ & ZAV/BA):** `giz.de`, `arbeitsagentur.de`, `triple-win-programm.de` (government-to-government nursing recruitment, surplus-country principle, Tunisia as long-standing African partner country).
- ***Faire Anwerbung Pflege Deutschland* (BMG / KDA RAL Seal):** `bundesgesundheitsministerium.de` (Employer-Pays, transparency, WHO/ILO/UNGP alignment).
- **ILO General Principles and Operational Guidelines for Fair Recruitment & Definition of Recruitment Fees and Related Costs:** `ilo.org` (Employer-Pays Principle, direct/indirect fee prohibitions).
- **German Opportunity Card (*Chancenkarte* §§ 20a & 20b AufenthG):** `make-it-in-germany.com`, `gesetze-im-internet.de`, `diplo.de` (full recognition vs. points route, 6-point table, 20 h/wk secondary work, 2-week trial work, current €1,091/month / €13,092/year financial requirement).
- **German Legal Services Act (*Rechtsdienstleistungsgesetz* — RDG):** `gesetze-im-internet.de` (§§ 2, 5 RDG, unauthorized legal advice restrictions, €50,000 fine exposure, § 95 AufenthG risk).
- **German Social Security Code III (§§ 296 & 297 SGB III):** `gesetze-im-internet.de` (private placement agency rules, written form, no upfront fees, €2,000 cap, zero fees for *Ausbildung*/Minijobs).
- **EU GDPR (EU 2016/679, Chapter V Art. 44–49 SCCs) & EU VAT Directive Art. 196 (B2B Reverse Charge for Estonian OÜ):** Official EU GDPR & Estonian e-Tax/VAT compliance guidance.
