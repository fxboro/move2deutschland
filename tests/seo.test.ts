// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  applySeo,
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildOpportunityCardJsonLd,
} from "../src/utils/seo";
import { FINANCIAL_FACTS } from "../src/content/facts";

const readFile = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

describe("applySeo", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.title = "";
  });

  it("updates title, meta tags, canonical URL, OG/Twitter tags, and route JSON-LD", () => {
    applySeo({
      title: "Opportunity Card Calculator | Move2Deutschland",
      description: "Check your 6-point Chancenkarte eligibility.",
      path: "/opportunity-card/",
      keywords: ["Opportunity Card", "Chancenkarte", "career in Germany"],
      jsonLd: [
        ...buildOpportunityCardJsonLd(),
        buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Opportunity Card", path: "/opportunity-card" },
        ]),
      ],
    });

    expect(document.title).toBe("Opportunity Card Calculator | Move2Deutschland");
    expect(
      document.querySelector('meta[name="description"]')?.getAttribute("content"),
    ).toBe("Check your 6-point Chancenkarte eligibility.");
    expect(
      document.querySelector('meta[name="keywords"]')?.getAttribute("content"),
    ).toBe("Opportunity Card, Chancenkarte, career in Germany");
    expect(
      document.querySelector('meta[name="robots"]')?.getAttribute("content"),
    ).toContain("index, follow");
    expect(
      document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    ).toBe(`${SITE_URL}/opportunity-card`);
    expect(
      document.querySelector('meta[property="og:url"]')?.getAttribute("content"),
    ).toBe(`${SITE_URL}/opportunity-card`);
    expect(
      document.querySelector('meta[property="og:site_name"]')?.getAttribute("content"),
    ).toBe("Move2Deutschland");
    expect(
      document.querySelector('meta[name="twitter:card"]')?.getAttribute("content"),
    ).toBe("summary_large_image");

    const jsonLdEl = document.getElementById("route-jsonld");
    expect(jsonLdEl).toBeTruthy();
    const parsed = JSON.parse(jsonLdEl?.textContent || "{}");
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(Array.isArray(parsed["@graph"])).toBe(true);
    expect(parsed["@graph"].length).toBe(3);
  });

  it("sets noindex, nofollow for private/auth routes and removes stale JSON-LD", () => {
    applySeo({
      title: "Home",
      description: "Desc",
      path: "/",
      jsonLd: { "@type": "WebPage", name: "Home" },
    });
    expect(document.getElementById("route-jsonld")).toBeTruthy();

    applySeo({
      title: "Candidate Dashboard | Move2Deutschland",
      description: "Private dashboard.",
      path: "/dashboard",
      noindex: true,
    });

    expect(
      document.querySelector('meta[name="robots"]')?.getAttribute("content"),
    ).toBe("noindex, nofollow");
    expect(document.querySelector('meta[name="keywords"]')).toBeNull();
    expect(document.getElementById("route-jsonld")).toBeNull();
  });
});

describe("public/robots.txt and public/sitemap.xml", () => {
  it("welcomes major search & AI agents while disallowing private/auth paths", () => {
    const robots = readFile("public/robots.txt");
    for (const agent of [
      "OAI-SearchBot",
      "GPTBot",
      "ChatGPT-User",
      "ClaudeBot",
      "Google-Extended",
      "PerplexityBot",
      "GrokBot",
      "DeepSeekBot",
    ]) {
      expect(robots).toContain(`User-agent: ${agent}`);
    }
    for (const disallowed of [
      "/admin",
      "/dashboard",
      "/auth",
      "/verify-email",
      "/reset-password",
    ]) {
      expect(robots).toContain(`Disallow: ${disallowed}`);
    }
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  it("lists all 8 public indexable routes and excludes private routes in sitemap.xml", () => {
    const sitemap = readFile("public/sitemap.xml");
    const publicRoutes = [
      "/",
      "/opportunity-card",
      "/programs",
      "/about",
      "/success-stories",
      "/contact",
      "/privacy",
      "/terms",
    ];
    for (const route of publicRoutes) {
      const expected = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}`;
      expect(sitemap).toContain(`<loc>${expected}</loc>`);
    }
    for (const privateRoute of [
      "/admin",
      "/dashboard",
      "/auth",
      "/verify-email",
      "/reset-password",
    ]) {
      expect(sitemap).not.toContain(`${SITE_URL}${privateRoute}`);
    }
  });
});

describe("AI knowledge files (llms.txt, llms-full.txt, guides)", () => {
  it("exists, links valid local guide markdown files, uses current figures, and avoids prohibited claims", () => {
    const llms = readFile("public/llms.txt");
    const llmsFull = readFile("public/llms-full.txt");

    const guideMatches = Array.from(
      llms.matchAll(/https:\/\/move2deutschland\.com(\/guides\/[a-z0-9-]+\.md)/g),
    );
    expect(guideMatches.length).toBeGreaterThanOrEqual(3);

    const filesToCheck: Array<{ name: string; text: string }> = [
      { name: "public/llms.txt", text: llms },
      { name: "public/llms-full.txt", text: llmsFull },
    ];

    for (const match of guideMatches) {
      const relPath = join("public", match[1]);
      expect(existsSync(join(process.cwd(), relPath)), relPath).toBe(true);
      filesToCheck.push({ name: relPath, text: readFile(relPath) });
    }

    const studyMonthly = String(FINANCIAL_FACTS.studyBlockedAccountMonthly.amount);
    const ocMonthly = FINANCIAL_FACTS.opportunityCardMonthly.amount.toLocaleString("en-US");
    expect(llmsFull).toContain(`EUR ${studyMonthly}`);
    expect(llmsFull).toContain(`EUR ${ocMonthly}`);

    for (const file of filesToCheck) {
      expect(file.text, file.name).not.toMatch(/11,?208/);
      expect(file.text, file.name).not.toMatch(/1,?027/);
      expect(file.text, file.name).not.toMatch(/Months Guaranteed/i);
      expect(file.text, file.name).not.toMatch(/0 Tuition\. 100%/i);
      expect(file.text, file.name).toMatch(/not a university|not a government|private advisory/i);
    }
  });
});

describe("index.html SEO and non-JS discovery", () => {
  it("contains valid base JSON-LD, discovery links, and noscript overview", () => {
    const html = readFile("index.html");
    expect(html).toContain('<link rel="canonical" href="https://move2deutschland.com/" />');
    expect(html).toContain('<link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />');
    expect(html).toContain('href="/llms.txt"');
    expect(html).toContain('href="/llms-full.txt"');
    expect(html).toContain("<noscript>");

    const match = html.match(
      /<script id="base-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    expect(match).toBeTruthy();
    const parsed = JSON.parse(match![1]);
    expect(parsed["@context"]).toBe("https://schema.org");
    const types = parsed["@graph"].flatMap((node: any) =>
      Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]],
    );
    expect(types).toContain("Organization");
    expect(types).toContain("ProfessionalService");
    expect(types).toContain("WebSite");
    expect(types).toContain("FAQPage");
  });
});
