> **DRAFT TEMPLATE — REQUIRES REVIEW BY QUALIFIED LEGAL COUNSEL (EU/ESTONIAN & GERMAN RDG/EMPLOYMENT LAW) BEFORE EXECUTION**

# Move2Deutschland Partner & Agent Onboarding Handbook

**Document Type:** Operational Playbook & Compliance Guide (Track 1 Approved Agents & Track 2 Coordinators)  
**Version:** `2026-v1`  
**Operating Company:** Buytripsnow OÜ (Estonia, EU), operating as **Move2Deutschland** (`https://move2deutschland.com`)  
**Partner Support & Compliance Desk:** `info@move2deutschland.com`  
**Financial Indicators Last Reviewed:** `2026-11-02` *(always confirm live statutory amounts on the official German links below before advising any candidate to transfer funds)*

---

> **Welcome to the Move2Deutschland Partner Network!**  
> Thank you for completing our vetting process. Move2Deutschland is a private informational, preparation-coordination, and relocation advisory service—not a university, embassy, or German government authority. Together, we uphold the highest standards of honesty, fee transparency, data privacy, and ethical recruitment across Africa and Europe. Keep this handbook close as your daily operational reference.

---

## 1. Partner Portal Walkthrough (`/partner/dashboard`)

Once your application is approved (`partner_applications.status = 'approved'`) and your account is activated (`partners.status = 'active'`), log into your authenticated **Partner Portal** at **`https://move2deutschland.com/partner/dashboard`**.

### Step 1: Complete Electronic Contract Acceptance (`2026-v1`)
1. On your first login, open the **Partner Agreement** banner inside `/partner/dashboard`.
2. Read the **Independent Consultant & Referral Agent Agreement (`2026-v1`)** and **Partner Program Terms (`2026-v1`)** in full.
3. Confirm the mandatory compliance checkboxes (non-guarantee rule, RDG § 2 legal-advice boundary, ILO Employer-Pays / SGB III §§ 296–297 zero jobseeker fee rule, WHO Safeguards, and GDPR consent).
4. Type your **exact Full Legal Name** (matching your KYC ID / authorized corporate signatory) and click **Accept**.
   - The system permanently records `contract_version = '2026-v1'`, `contract_accepted_at` (UTC timestamp), and `contract_signed_name`.
   - **Important:** You can explore the portal right away, but **commission payouts remain locked** until contract acceptance and KYC payout bank details are verified.

### Step 2: Copy Your Unique Referral Code & Link (`?ref=M2D-XXXXXX`)
1. Locate your unique **Partner Code** (`M2D-XXXXXX`, stored in `partners.partner_code`) at the top of `/partner/dashboard`.
2. Click **Copy Referral Link** to copy your pre-formatted attribution URL:
   - Homepage referral link: `https://move2deutschland.com/?ref=M2D-XXXXXX`
   - You can also append `?ref=M2D-XXXXXX` to pathway pages such as `/programs` or `/opportunity-card`.
3. **How 90-Day First-Touch Attribution Works:**
   - When a new candidate visits via your `?ref=M2D-XXXXXX` link and registers or submits an intake form within **90 calendar days**, they are attributed to you automatically (**first valid recorded touch**).
   - Candidates already active in Move2Deutschland's CRM or previously referred by another partner within 90 days are automatically deduplicated (`ineligible`).
   - **Never submit self-referrals** (your own account, staff, or matching household/payment details)—they are automatically disqualified and trigger compliance review.

### Step 3: Submit a Candidate Manually (Consent Required!)
If you counsel a candidate offline and want to register them directly in `/partner/dashboard`:
1. **Capture Explicit Consent First:** Before typing any personal data, explain that their details will be shared with **Buytripsnow OÜ (Move2Deutschland, Estonia, EU)**, share our Privacy Policy (`https://move2deutschland.com/privacy`), and keep verifiable written/digital consent on file.
2. Open **Submit Referral** in `/partner/dashboard` and enter:
   - Candidate full name, active email, and phone/WhatsApp number;
   - Country of residence & target pathway (`study`, `opportunity_card`, `healthcare_nursing`, `vocational_ausbildung`, or `other`);
   - Concise factual background notes (degree/grade scale, language certificate level, intended intake).
3. **Data Minimization Rule:** Do **not** email or upload raw passport scans, medical records, or bank statements unless explicitly requested inside a secure encrypted portal step.

### Step 4: Track Referral Statuses
Monitor every referred candidate live inside your Partner Portal pipeline (`partner_referrals.status`):

```text
submitted ──▶ contacted ──▶ in_review ──▶ enrolled ──▶ visa_granted
                                │
                                ├──▶ ineligible (duplicate / out of scope / WHO conflict / failed baseline)
                                └──▶ withdrawn  (candidate cancelled / refunded / chargeback)
```

| Status | What It Means | Your Next Action |
| :--- | :--- | :--- |
| **`submitted`** | Referral captured via `?ref=M2D-XXXXXX` or portal form (`payout_status = pending`). | Wait for M2D screening (target review SLA: ≤ 3 business days). |
| **`contacted`** | Move2Deutschland advisor has reached out to the candidate for verification. | Encourage candidate to check email and respond honestly. |
| **`in_review`** | Candidate academic, language, financial, and route readiness under review. | Support with genuine, non-legal document readiness only if requested. |
| **`enrolled`** | Candidate signed M2D service agreement and net service fee settled. | **4–6 week (30–42 day) Census Window** starts before commission moves from `pending` to `eligible`. |
| **`visa_granted`** | Competent German embassy/consulate approved the candidate's visa (informational milestone). | Celebrate responsibly—never market this as a "guaranteed" outcome for future clients! |
| **`ineligible`** | Duplicate lead, self-referral, outside scope, WHO-safeguarded active recruitment violation, or missing baseline criteria (`payout_status = void`). | Review reason. If you have timestamped prior consent proving attribution error, dispute within **14 calendar days** via `info@move2deutschland.com`. |
| **`withdrawn`** | Candidate withdrew, cancelled, refunded, or initiated a chargeback (`payout_status = void` or clawback). | No commission payable; respect candidate's decision without pressure. |

### Step 5: Commission Ledger & Payout Details
- Inside **Commissions & Payouts** on `/partner/dashboard`, inspect your active tier (`bronze` 10.00% | `silver` 12.50% | `gold` 15.00% | `strategic` custom), your `pending`, `eligible`, and `paid` totals in **EUR**, and your payout profile.
- **Remember:** Commissions apply **strictly** to **Commissionable Net Service Revenue** on voluntary, non-placement M2D advisory/preparation packages. Commissions are **0%** on government/visa fees, blocked-account deposits, insurance, university tuition/semester fees, and **0%** on any jobseeker/trainee placement fee.
- **System Controls:** Partner tier, commission rate, referral statuses, and payout statuses are managed exclusively by Move2Deutschland staff and cannot be edited by partners.

---

## 2. Candidate Qualification Checklist (Pre-Screening Guide)

> **RDG § 2 Reminder:** Use this checklist **strictly for general informational pre-screening** to save candidates time and avoid unrealistic expectations. Never tell a candidate *"you legally qualify for a visa"*—individualized legal eligibility determinations belong solely to licensed German immigration lawyers (*Rechtsanwälte*) and German authorities.

### 2.1 Study in Germany Pathway (`study`)
- [ ] **Academic Grading Scale Checked:** Move2Deutschland's online route check (`https://move2deutschland.com/#find-route`) accepts:
  - **5.0 scale** (common in Nigerian universities),
  - **4.0 scale**, and
  - **Percentage (0–100%)**.
- [ ] **Degree / Secondary Recognition Sanity Check:** Verify whether the candidate's institution/degree is recognized in Germany using the official **[anabin Database](https://anabin.kmk.org/)** and **[DAAD — Study in Germany](https://www.study-in-germany.de/en/)** (note: secondary school graduates from several African systems may require *Studienkolleg* or 1–2 years of recognized university study—verify per country and programme).
- [ ] **Language Readiness:** Confirm whether target programmes are English-taught (IELTS/TOEFL/accepted proof per specific university) or German-taught (TestDaF, telc, Goethe, DSH). Encourage learning German early for daily life and part-time jobs.
- [ ] **Tuition vs. Semester Contribution Expectation Set Honestly:** Explain clearly that while many public universities do not charge tuition for international students, **this is not universal** (some federal states, specific Master's programmes, and private universities charge tuition). Students also pay an administrative **semester contribution (indicatively EUR 150–300 per semester; verify directly with each university)**.
- [ ] **Financial Proof Indicator (Blocked Account / *Sperrkonto*):**
  - **Monthly indicator:** **EUR 992 / month**
  - **12-month indicator:** **EUR 11,904 / year**
  - *Reviewed: `2026-11-02` (`secondary` verification). This is a legal minimum proof-of-funds indicator, NOT a full living-cost budget (cities like Munich/Frankfurt often cost more). Always confirm current thresholds directly on the **[German Federal Foreign Office — Visa Service](https://www.auswaertiges-amt.de/en/visa-service)** before advising any transfer.*
- [ ] **Realistic Timeline:** Winter semester usually begins in **October**; Summer semester usually begins in **April**. Candidates should start **6–9+ months** in advance for transcripts, recognition checks, language tests, and embassy appointment queues.

### 2.2 Opportunity Card Pathway (`opportunity_card` — §§ 20a & 20b AufenthG)
Encourage candidates to run Move2Deutschland's self-check at `https://move2deutschland.com/opportunity-card` and verify rules on **[Make it in Germany — Opportunity Card](https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card)**.

**Check Universal Baseline Requirements First:**
- [ ] Valid passport and adequate health insurance coverage.
- [ ] **Financial Proof Indicator:** **EUR 1,091 net / month** (**EUR 13,092 / year**) via blocked account (*Sperrkonto*), formal declaration of commitment (*Verpflichtungserklärung*), or qualifying part-time job income where accepted by the competent mission.
  - *Reviewed: `2026-11-02` (`secondary` verification). Always confirm live amounts directly on **[Make it in Germany — Opportunity Card](https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card)** and the relevant German Embassy website.*

**Then Check Which of the Two Statutory Routes Applies:**
- [ ] **Option A — Direct Skilled Worker Route (§ 20a Abs. 3 AufenthG):** Candidate holds a German university degree, German vocational training, OR a foreign university/vocational qualification **fully recognized in Germany** (check **[anabin](https://anabin.kmk.org/)** or **[Anerkennung in Deutschland](https://www.anerkennung-in-deutschland.de/)**).
  - *Result:* **No points required** and no strict statutory baseline language certificate required (though practical German/English is strongly advised for job hunting). Financial proof still required.
- [ ] **Option B — The 6-Point System Route (§ 20a Abs. 4 & § 20b AufenthG):**
  1. **Mandatory Gatekeeper #1 (Qualification):** Foreign university degree OR at least **2 years** of vocational training state-recognized in the country where it was issued (or German Chamber of Commerce Abroad / *AHK* qualification).
  2. **Mandatory Gatekeeper #2 (Language):** Accepted certificate for **German A1** *OR* **English B2** (minimum).
  3. **Mandatory Gatekeeper #3 (Minimum 6 Points):** Check indicative score using the statutory rubric:

| Statutory Criterion (§ 20b AufenthG) | Indicative Points |
| :--- | :---: |
| Partial recognition of foreign qualification / official deficit notice (*Anteilige Anerkennung*) | **4** |
| Qualification in a recognized shortage occupation (*Mangelberuf*) | **1** |
| German language proficiency: **B2+** / **B1** / **A2** | **3** / **2** / **1** |
| English language proficiency: **C1+** / **B2** *(additional to German or standalone per statutory rules)* | **3** / **2** |
| Relevant professional experience: **5+ years** (in last 7 yrs) / **2+ years** (in last 5 yrs) | **3** / **2** |
| Age at application: **Under 35** / **35–39** *(verify exact cut-offs on Make it in Germany)* | **2** / **1** |
| Prior legal continuous stay in Germany **≥ 6 months** in last 5 yrs (non-tourist) | **1** |
| Accompanying spouse/partner also qualifies and applies jointly | **1** |

- [ ] **Key Rights Awareness:** Valid up to **1 year**; permits up to **20 hours/week** secondary work (*Nebenbeschäftigung*) and up to **2 weeks** of trial work (*Probearbeiten*) per prospective employer.

### 2.3 Vocational *Ausbildung* & Healthcare/Nursing Quick Compliance Check
- [ ] **Zero Candidate Placement Fee Rule:** Confirm the candidate has **NOT** been asked to pay any placement, interview, or job-offer fee (strictly banned under ILO Employer-Pays & German SGB III §§ 296–297).
- [ ] **WHO 2023 Safeguards List Check (Healthcare Only):** Is the candidate a practicing nurse, midwife, or doctor residing in one of the **40 WHO-safeguarded African countries** (e.g., Nigeria, Ghana, Cameroon, Ethiopia, Senegal, Uganda, Zimbabwe, etc.)?
  - If **YES**: **STOP.** Do **NOT** conduct active healthcare recruitment or promise hospital placement unless Move2Deutschland has confirmed a valid, written bilateral **G2G mandate** in advance.
- [ ] **Language Realism:** Dual *Ausbildung* and nursing recognition programmes generally require **German B1 to B2** proficiency prior to clinical/training start.

### Official Verification Links (Bookmark These!)
- **German Federal Foreign Office — Visa Service:** https://www.auswaertiges-amt.de/en/visa-service
- **Make it in Germany — Opportunity Card:** https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card
- **DAAD — Study in Germany:** https://www.study-in-germany.de/en/
- **anabin — University Degree Recognition Database:** https://anabin.kmk.org/
- **Anerkennung in Deutschland — Vocational & Regulated Professions:** https://www.anerkennung-in-deutschland.de/

---

## 3. Partner Do's & Don'ts

| Topic | DO (Compliant Best Practice) | DON'T (Grounds for Suspension / Termination) |
| :--- | :--- | :--- |
| **Positioning & Claims** | Say: *"Move2Deutschland is a private advisory service that helps you prepare a structured application. Final admission and visa decisions rest solely with universities and German authorities."* | **NEVER** say: *"100% visa approval"*, *"guaranteed admission"*, *"guaranteed job"*, *"embassy fast-track"*, or *"all German universities are 100% free"*. |
| **German Law (RDG § 2)** | Share public pathway guides, checklists, and official German government links. Escalate complex visa cases, past refusals, or legal eligibility questions to `info@move2deutschland.com` for referral to a licensed German *Rechtsanwalt*. | **NEVER** give individualized legal visa opinions (*"you legally qualify under § X"*), write embassy legal appeals/remonstrations, or claim to represent candidates at the German Embassy or *Ausländerbehörde*. |
| **Fees & Payments** | Clearly separate the 4 cost categories (M2D advisory fees, university/authority charges, personal blocked account, living expenses). If offering optional lawful local services (e.g., certified translations), give a separate itemized written quote labeled as your own independent service. | **NEVER** charge any placement fee to a jobseeker, nurse, or *Ausbildung* trainee. **NEVER** collect M2D service fees, embassy fees, or blocked-account money into your personal/agency bank account. **NEVER** hold a candidate's passport or original certificates. |
| **GDPR & Data Privacy** | Obtain documented, explicit, unbundled candidate consent first. Share `https://move2deutschland.com/privacy`. Submit minimal intake details via `/partner/dashboard` (HTTPS/MFA). Delete temporary local candidate files securely once no longer needed. | **NEVER** upload candidates without consent, send unencrypted passport PDFs/bank statements over WhatsApp or public Wi-Fi, share your portal login, or sell/reuse candidate data for unrelated marketing. |
| **Document Integrity** | Verify basic consistency (names, dates, grading scales) and remind candidates that German embassies and uni-assist audit authenticity rigorously. Report suspected fake documents immediately to `info@move2deutschland.com`. | **NEVER** edit, "clean up", backdate, or ignore suspicious transcripts, WAEC/NECO certificates, language certificates, or bank statements. |
| **Brand & Marketing** | Use only approved Move2Deutschland partner assets and include the required independent-partner disclaimer on your site/socials. | **NEVER** register domains/handles containing *"Move2Deutschland"* or *"Buytripsnow"*, bid on M2D brand keywords, or imply endorsement by the German Embassy, DAAD, or *Make it in Germany*. |

---

## 4. Invoice & Payout Checklist

Before requesting or expecting a commission payout, verify every item below:

- [ ] **1. Contract Accepted:** `contract_version = '2026-v1'`, `contract_accepted_at`, and `contract_signed_name` are recorded in `/partner/dashboard`.
- [ ] **2. KYC & Bank Account Verified:** Your identity/business KYC is approved and your payout bank account is held in the **exact contracted legal name** (no third-party accounts, cash, or anonymous crypto wallets).
- [ ] **3. Census Window Cleared (`payout_status = 'eligible'`):** The referred candidate is `enrolled`, Move2Deutschland has received settled net non-placement service revenue, and the **4–6 week (30–42 calendar day) Census Window** has passed without withdrawal, refund, or chargeback.
- [ ] **4. Minimum Threshold Met:** Your total `eligible` commission balance is at least **EUR 100.00** (smaller balances automatically roll over to the next payout cycle).
- [ ] **5. Compliant Commercial Invoice Prepared:** Send your invoice (or confirm Company's self-billed credit note if enabled) containing:
  - Your Full Legal Name / Business Name, Registered Address, and Tax/VAT ID (if applicable);
  - Unique Invoice Number and Invoice Date;
  - **Bill To:** Buytripsnow OÜ (operating as Move2Deutschland), `[Registered Address, Estonia]`, `[Registry Code / EU VAT ID]`;
  - Itemized list of eligible Referral IDs (or batch summary matching `/partner/dashboard`) and **Net EUR** total;
  - **EU VAT-Registered Partners Only:** Include your valid **VIES-verifiable EU VAT ID** and the mandatory legal legend: **`"Reverse charge — Art. 196 EU VAT Directive 2006/112/EC"`** (0% VAT charged on invoice);
  - Your verified IBAN / SWIFT / BIC banking details matching your KYC profile.
- [ ] **6. Settlement Timing & Clawback Awareness:** Approved invoices are settled in **EUR** via monthly/bi-monthly batch payout within **Net 30 calendar days** of approval. Remember that any subsequent refund, chargeback, or compliance breach triggers a pro-rata or 100% clawback/offset against future balances.

---

## 5. Escalation Contacts & Support SLAs

All official partner communications, disputes, and escalations go to our central desk at **`info@move2deutschland.com`**. Using the exact subject-line tag below ensures rapid routing:

| Purpose | Email & Subject Prefix | Response / Action SLA |
| :--- | :--- | :--- |
| **General Partner Portal & Onboarding Support** | `info@move2deutschland.com` — `[PARTNER-SUPPORT]` | ≤ 2 business days |
| **Referral Screening Inquiries** | `info@move2deutschland.com` — `[REFERRAL-CHECK]` | Initial review target ≤ 3 business days |
| **Attribution / Deduplication Dispute** | `info@move2deutschland.com` — `[ATTRIBUTION-DISPUTE]` *(file within 14 calendar days with consent proof)* | Acknowledgement ≤ 2 business days; decision ≤ 10 business days |
| **RDG Legal-Advice Escalation (*Rechtsanwalt* Referral)** | `info@move2deutschland.com` — `[RDG-LEGAL-ESCALATION]` | Priority routing ≤ 2 business days |
| **Invoices & Commission Payouts** | `info@move2deutschland.com` — `[PAYOUT-INVOICE]` | Verification ≤ 5 business days; Net 30 settlement after approval |
| **Suspected Document Fraud / Ethics / Confidential Grievance** | `info@move2deutschland.com` — `[GRIEVANCE-CONFIDENTIAL]` | Acknowledgement **≤ 48 hours**; initial containment **≤ 5 business days** |
| **Data Privacy / Security Incident (Mandatory 24h Notice)** | `info@move2deutschland.com` — `[DATA-INCIDENT-URGENT]` | Partner MUST notify within **24 hours**; immediate M2D triage for GDPR Art. 33 (72h) compliance |

---

*Thank you for representing ethical, transparent, and lawful pathways to Germany. When in doubt—never guess or promise; write to `info@move2deutschland.com`.*
