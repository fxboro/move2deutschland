import { useEffect } from "react";

export const SITE_URL = "https://move2deutschland.com";
export const SITE_NAME = "Move2Deutschland";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero/hero-1024.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
  "Move2Deutschland relocation guidance for studying and building a career in Germany from Africa";
export const DEFAULT_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogType?: "website" | "article";
  ogImage?: string;
  ogImageAlt?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function normalizePath(path: string): string {
  if (!path || path === "/") return "/";
  const withLeadingSlash = path.startsWith("/") ? path : `/${path}`;
  return withLeadingSlash.replace(/\/+$/, "");
}

function canonicalUrl(path: string): string {
  const normalized = normalizePath(path);
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

function upsertMeta(
  attr: "name" | "property",
  key: string,
  content: string,
): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function removeMeta(attr: "name" | "property", key: string): void {
  document.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

function upsertCanonical(href: string): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

const ROUTE_JSONLD_ID = "route-jsonld";

export function applySeo(config: SeoConfig): void {
  const url = canonicalUrl(config.path);
  const ogImage = config.ogImage || DEFAULT_OG_IMAGE;
  const ogImageAlt = config.ogImageAlt || DEFAULT_OG_IMAGE_ALT;
  const ogType = config.ogType || "website";
  const robots = config.noindex ? "noindex, nofollow" : DEFAULT_ROBOTS;

  document.title = config.title;
  upsertMeta("name", "description", config.description);
  upsertMeta("name", "robots", robots);

  if (config.keywords && config.keywords.length > 0) {
    upsertMeta("name", "keywords", config.keywords.join(", "));
  } else {
    removeMeta("name", "keywords");
  }

  upsertCanonical(url);

  // Open Graph
  upsertMeta("property", "og:site_name", SITE_NAME);
  upsertMeta("property", "og:locale", "en_US");
  upsertMeta("property", "og:type", ogType);
  upsertMeta("property", "og:url", url);
  upsertMeta("property", "og:title", config.title);
  upsertMeta("property", "og:description", config.description);
  upsertMeta("property", "og:image", ogImage);
  upsertMeta("property", "og:image:alt", ogImageAlt);

  // Twitter
  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", config.title);
  upsertMeta("name", "twitter:description", config.description);
  upsertMeta("name", "twitter:image", ogImage);
  upsertMeta("name", "twitter:image:alt", ogImageAlt);

  // Route-scoped JSON-LD
  const existing = document.getElementById(ROUTE_JSONLD_ID);
  if (config.jsonLd) {
    const graphItems = Array.isArray(config.jsonLd)
      ? config.jsonLd
      : [config.jsonLd];
    const payload = {
      "@context": "https://schema.org",
      "@graph": graphItems.map((item) => {
        const { "@context": _ctx, ...rest } = item;
        return rest;
      }),
    };
    const scriptEl =
      existing instanceof HTMLScriptElement
        ? existing
        : document.createElement("script");
    scriptEl.id = ROUTE_JSONLD_ID;
    scriptEl.type = "application/ld+json";
    scriptEl.textContent = JSON.stringify(payload);
    if (!existing) {
      document.head.appendChild(scriptEl);
    }
  } else if (existing) {
    existing.remove();
  }
}

export function useSeo(config: SeoConfig): void {
  const serialized = JSON.stringify(config);
  useEffect(() => {
    const parsed = JSON.parse(serialized) as SeoConfig;
    applySeo(parsed);
    return () => {
      document.getElementById(ROUTE_JSONLD_ID)?.remove();
    };
  }, [serialized]);
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(
  items: Array<{ question: string; answer: string }>,
): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildOpportunityCardJsonLd(): Array<Record<string, unknown>> {
  return [
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/opportunity-card#app`,
      name: "German Opportunity Card (Chancenkarte) Self-Check Calculator",
      url: `${SITE_URL}/opportunity-card`,
      applicationCategory: "UtilityApplication",
      operatingSystem: "Any",
      inLanguage: "en",
      description:
        "Interactive eligibility self-check for Germany's Opportunity Card (Chancenkarte) under §§ 20a & 20b AufenthG, covering both the Direct Skilled Worker route and the 6-point career relocation rubric for applicants from Nigeria and across Africa.",
      provider: { "@id": `${SITE_URL}/#organization` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "EUR",
      },
    },
    {
      "@type": "HowTo",
      name: "How to Check Your Eligibility for the German Opportunity Card (Chancenkarte)",
      description:
        "Determine whether you qualify via the Direct Skilled Worker route or the 6-point system under §§ 20a & 20b AufenthG to look for a career in Germany.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Check baseline qualification, language, and proof of funds",
          text: "Confirm whether you hold a German or fully recognized foreign qualification, or a foreign degree/2+ year vocational training recognized in your home country with at least A1 German or B2 English, plus proof of living funds.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Calculate your 6-point Chancenkarte criteria",
          text: "If using the points-based route, score points for partial qualification recognition, German/English proficiency, professional experience, age, shortage occupations, prior Germany stays, and joint spouse applications.",
        },
      ],
    },
  ];
}

export function buildProgramsJsonLd(): Array<Record<string, unknown>> {
  return [
    {
      "@type": "Service",
      "@id": `${SITE_URL}/programs#service`,
      name: "Germany Relocation, Study & Career Advisory Pathways",
      url: `${SITE_URL}/programs`,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: ["Nigeria", "Africa", "Germany", "Europe"],
      description:
        "Structured advisory pathways for African and Nigerian applicants pursuing German university admission or career relocation via the German Opportunity Card (Chancenkarte). Private advisory service; not a university or government authority.",
    },
    {
      "@type": "ItemList",
      name: "Move2Deutschland Relocation Pathways",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Study in Germany Pathway",
          url: `${SITE_URL}/programs`,
          description:
            "University selection across public and English-taught programs, Nigerian CGPA to German grade conversion guidance, document review, and blocked account orientation.",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Opportunity Card (Chancenkarte) Career Pathway",
          url: `${SITE_URL}/opportunity-card`,
          description:
            "Self-check under §§ 20a & 20b AufenthG for skilled workers exploring careers in Germany and Europe, qualification recognition pointers (anabin and Anerkennung in Deutschland), and proof-of-funds planning.",
        },
      ],
    },
  ];
}
