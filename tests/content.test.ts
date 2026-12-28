import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { FINANCIAL_FACTS, whatsappLink, CONTACT, APPROVED_STATS } from "../src/content/facts";
import { faqs } from "../src/components/FAQ";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? sourceFiles(p) : /\.(tsx?|css)$/.test(n) ? [p] : [];
  });
}
const files = sourceFiles("src").filter((f) => !f.includes("content") && !f.includes("admin"));
const read = (f: string) => readFileSync(f, "utf8");

describe("financial figures come from one shared source", () => {
  it("does not hard-code superseded or conflicting amounts in UI code", () => {
    for (const f of files) {
      const text = read(f);
      expect(text, f).not.toMatch(/11,?208/);
      expect(text, f).not.toMatch(/11,?904/);
      expect(text, f).not.toMatch(/1,?027/);
    }
  });

  it("records route, currency, unit, source and review date for every fact", () => {
    for (const fact of Object.values(FINANCIAL_FACTS)) {
      expect(fact.currency).toBe("EUR");
      expect(fact.unit).toBeTruthy();
      expect(fact.source.url).toMatch(/^https:\/\//);
      expect(fact.lastReviewed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(["study", "opportunity-card", "general"]).toContain(fact.route);
    }
  });

  it("keeps monthly and yearly figures consistent", () => {
    expect(FINANCIAL_FACTS.studyBlockedAccountMonthly.amount * 12).toBe(FINANCIAL_FACTS.studyBlockedAccountYearly.amount);
    expect(FINANCIAL_FACTS.opportunityCardMonthly.amount * 12).toBe(FINANCIAL_FACTS.opportunityCardYearly.amount);
  });
});

describe("claims and placeholders", () => {
  it("has no blanket tuition-free, '100% Opportunity' or 'guaranteed' marketing claims", () => {
    for (const f of files.filter((f) => /Landing|FAQ|CostsSupport|Footer|Contact|Navbar/.test(f))) {
      const text = read(f);
      expect(text, f).not.toMatch(/0 Tuition\. 100%/);
      expect(text, f).not.toMatch(/Months Guaranteed/i);
    }
  });

  it("shows no unapproved statistics", () => {
    expect(APPROVED_STATS.every((s) => s.approved && s.evidence)).toBe(true);
  });

  it("has no placeholder '#' links in shared chrome or contact", () => {
    for (const f of files.filter((f) => /Footer|FAQ|Contact|Landing/.test(f))) {
      expect(read(f), f).not.toMatch(/href="#"/);
      expect(read(f), f).not.toMatch(/Map coming soon/);
    }
  });

  it("encodes the WhatsApp message exactly once", () => {
    const link = whatsappLink();
    expect(link).toBe(`https://wa.me/${CONTACT.whatsapp.number}?text=${encodeURIComponent(CONTACT.whatsapp.message)}`);
    expect(link).not.toContain("%25");
    expect(decodeURIComponent(link.split("text=")[1])).toBe(CONTACT.whatsapp.message);
  });

  it("keeps WhatsApp chat and placeholder number removed from public UI", () => {
    for (const f of files.filter((f) => /Landing|Contact|Footer|Dashboard|TermsOfService/.test(f))) {
      const text = read(f);
      expect(text, f).not.toMatch(/WhatsAppButton/);
      expect(text, f).not.toMatch(/wa\.me/);
      expect(text, f).not.toMatch(/234\s?812\s?345\s?6789/);
    }
  });
});

describe("FAQ deep links", () => {
  it("has a pricing answer and unique ids matching the Contact shortcuts", () => {
    const ids = faqs.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cost = faqs.find((f) => f.id === "faq-service-cost");
    expect(cost?.answer).toMatch(/quote/i);
    const contact = read("src/pages/Contact.tsx");
    for (const m of contact.matchAll(/id: "(faq-[a-z-]+)"/g)) expect(ids).toContain(m[1]);
  });
});

