// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  INITIAL_OPPORTUNITY_CARD_ANSWERS,
  OPPORTUNITY_CARD_STORAGE_KEY,
  calculateOpportunityCard,
  formatOpportunityCardBadge,
} from "../src/utils/opportunityCard";

const mockUpdateEq = vi.fn().mockResolvedValue({ error: null });
const mockUpdate = vi.fn(() => ({ eq: mockUpdateEq }));
const mockFrom = vi.fn((_table: string) => ({ update: mockUpdate }));
const mockGetSession = vi.fn().mockResolvedValue({ data: { session: null } });

vi.mock("../src/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: () => mockGetSession(),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
    from: (table: string) => mockFrom(table),
  },
  toAppUser: (u: any) =>
    u
      ? {
          id: u.id,
          uid: u.id,
          email: u.email ?? null,
          displayName: u.user_metadata?.full_name ?? null,
          photoURL: null,
          emailVerified: Boolean(u.email_confirmed_at),
          raw: u,
        }
      : null,
}));

vi.mock("../src/utils/auth", () => ({
  checkIsAdmin: vi.fn().mockResolvedValue(false),
  checkIsPartner: vi.fn().mockResolvedValue(false),
  clearRoleCache: vi.fn(),
}));

import OpportunityCard from "../src/pages/OpportunityCard";
import { ToastProvider } from "../src/components/Toast";

describe("calculateOpportunityCard (§§ 20a & 20b AufenthG)", () => {
  it("qualifies directly as skilled worker without points or language gateway when funds are met", () => {
    const res = calculateOpportunityCard({
      ...INITIAL_OPPORTUNITY_CARD_ANSWERS,
      qualificationType: "german_or_fully_recognized",
      germanLevel: "none",
      englishLevel: "none",
      financialReadiness: "yes",
    });

    expect(res.pathway).toBe("direct_skilled_worker");
    expect(res.eligible).toBe(true);
    expect(res.reason).toBe("direct_skilled_worker");
    expect(res.score).toBe(0);
    expect(res.missingRequirements).toHaveLength(0);
  });

  it("blocks direct skilled worker route when proof of financial resources is missing", () => {
    const res = calculateOpportunityCard({
      ...INITIAL_OPPORTUNITY_CARD_ANSWERS,
      qualificationType: "german_or_fully_recognized",
      financialReadiness: "no",
    });

    expect(res.pathway).toBe("direct_skilled_worker");
    expect(res.eligible).toBe(false);
    expect(res.reason).toBe("financial_not_met");
    expect(res.missingRequirements.length).toBeGreaterThan(0);
  });

  it("rejects applicants without formal degree or 2-year vocational qualification", () => {
    const res = calculateOpportunityCard({
      ...INITIAL_OPPORTUNITY_CARD_ANSWERS,
      qualificationType: "none",
      financialReadiness: "yes",
    });

    expect(res.eligible).toBe(false);
    expect(res.reason).toBe("prerequisites_not_met");
    expect(res.meetsBasicQualification).toBe(false);
  });

  it("stacks German B2 (+3) and English C1 (+1) with experience (+2) = 6 points (meets threshold)", () => {
    const res = calculateOpportunityCard({
      ...INITIAL_OPPORTUNITY_CARD_ANSWERS,
      qualificationType: "foreign_recognized_home",
      germanLevel: "B2_plus", // +3
      englishLevel: "C1_plus", // +1
      financialReadiness: "yes",
      partialRecognition: "no",
      experience: "2to4_in_5", // +2
      age: "over_40", // 0
      shortageOccupation: "no",
      germanyStay: "no",
      spouseApplying: "no",
    });

    expect(res.score).toBe(6);
    expect(res.meetsPoints).toBe(true);
    expect(res.eligible).toBe(true);
    expect(res.reason).toBe("points_met");
  });

  it("flags exactly 5 points as insufficient and explains 1 point gap", () => {
    const res = calculateOpportunityCard({
      ...INITIAL_OPPORTUNITY_CARD_ANSWERS,
      qualificationType: "foreign_recognized_home",
      germanLevel: "B1", // +2
      englishLevel: "B2", // 0 extra
      financialReadiness: "yes",
      partialRecognition: "no",
      experience: "2to4_in_5", // +2
      age: "36_to_40", // +1
      shortageOccupation: "no",
      germanyStay: "no",
      spouseApplying: "no",
    });

    expect(res.score).toBe(5);
    expect(res.eligible).toBe(false);
    expect(res.reason).toBe("points_insufficient");
    expect(res.missingRequirements.some((m) => m.includes("1 more point"))).toBe(true);
  });

  it("awards +4 for partial recognition, +3 for 5+ yrs exp, +2 for <=35, +1 shortage, +1 stay, +1 spouse (no double-counting)", () => {
    const res = calculateOpportunityCard({
      qualificationType: "foreign_recognized_home",
      germanLevel: "A2", // +1 (A1 baseline included, not stacked)
      englishLevel: "C1_plus", // +1
      financialReadiness: "yes",
      partialRecognition: "yes", // +4
      experience: "5plus_in_7", // +3
      age: "35_or_under", // +2
      shortageOccupation: "yes", // +1
      germanyStay: "yes", // +1
      spouseApplying: "yes", // +1
    });

    expect(res.score).toBe(14);
    expect(res.eligible).toBe(true);
  });

  it("returns prerequisites_not_met if basic language (A1 German or B2 English) is missing even with 6+ points", () => {
    const res = calculateOpportunityCard({
      qualificationType: "foreign_recognized_home",
      germanLevel: "none",
      englishLevel: "none",
      financialReadiness: "yes",
      partialRecognition: "yes", // +4
      experience: "5plus_in_7", // +3
      age: "35_or_under", // +2
      shortageOccupation: "no",
      germanyStay: "no",
      spouseApplying: "no",
    });

    expect(res.score).toBe(9);
    expect(res.meetsBasicLanguage).toBe(false);
    expect(res.eligible).toBe(false);
    expect(res.reason).toBe("prerequisites_not_met");
  });

  it("returns financial_not_met when 6+ points are reached but funds proof is missing", () => {
    const res = calculateOpportunityCard({
      ...INITIAL_OPPORTUNITY_CARD_ANSWERS,
      qualificationType: "foreign_recognized_home",
      germanLevel: "A1",
      englishLevel: "C1_plus", // +1
      financialReadiness: "no",
      partialRecognition: "yes", // +4
      experience: "under2",
      age: "35_or_under", // +2
      shortageOccupation: "no",
      germanyStay: "no",
      spouseApplying: "no",
    });

    expect(res.score).toBe(7);
    expect(res.meetsPoints).toBe(true);
    expect(res.eligible).toBe(false);
    expect(res.reason).toBe("financial_not_met");
  });

  it("formats badges cleanly for new and legacy records", () => {
    expect(formatOpportunityCardBadge(null).label).toBe("Not taken");
    expect(
      formatOpportunityCardBadge({ reason: "fully_recognized", score: 0, eligible: true })
        .scoreLabel,
    ).toBe("Direct");
    expect(
      formatOpportunityCardBadge({
        pathway: "points_system",
        reason: "points_met",
        score: 7,
        eligible: true,
      }).shortLabel,
    ).toBe("Eligible (7 pts)");
  });
});

describe("OpportunityCard self-check UI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockGetSession.mockResolvedValue({ data: { session: null } });
  });

  afterEach(() => {
    cleanup();
  });

  const renderPage = (entry = "/opportunity-card?start=1") =>
    render(
      <ToastProvider>
        <MemoryRouter initialEntries={[entry]}>
          <OpportunityCard />
        </MemoryRouter>
      </ToastProvider>,
    );

  it("hides the numeric score behind a sign-up gate for guests and saves score in localStorage", async () => {
    renderPage();

    // Select points-system qualification
    fireEvent.click(
      screen.getByRole("button", {
        name: /Foreign university degree OR 2\+ year vocational training/i,
      }),
    );

    // Choose German B2+ (+3) and English C1+ (+1)
    fireEvent.change(screen.getByLabelText(/Highest certified German/i), {
      target: { value: "B2_plus" },
    });
    fireEvent.change(screen.getByLabelText(/Highest certified English/i), {
      target: { value: "C1_plus" },
    });

    // Financial proof: Yes
    fireEvent.click(screen.getByRole("button", { name: /^Yes, I can$/i }));

    // Go to Step 2
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Points System Criteria/i })).toBeDefined();
    });

    // Answer Step 2
    const yesNoGroups = screen.getAllByRole("button", { name: /^no$/i });
    yesNoGroups.forEach((btn) => fireEvent.click(btn));
    fireEvent.change(screen.getByLabelText(/Post-qualification work experience/i), {
      target: { value: "2to4_in_5" }, // +2
    });
    fireEvent.click(screen.getByRole("button", { name: /35 or younger/i })); // +2

    // Total expected score = 3 + 1 + 2 + 2 = 8 points
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Your Eligibility Check Is Ready/i })).toBeDefined();
    });

    // Guest must NOT see numeric score or points breakdown yet
    expect(screen.queryByText(/8 \/ 6\+/)).toBeNull();
    expect(screen.queryByText(/Points & Criteria Breakdown/i)).toBeNull();
    expect(
      screen.getByRole("button", { name: /Create Free Account to View Your Score/i }),
    ).toBeDefined();

    // Score MUST be saved in localStorage for syncing after signup/login
    const saved = JSON.parse(localStorage.getItem(OPPORTUNITY_CARD_STORAGE_KEY) || "null");
    expect(saved).toBeTruthy();
    expect(saved.score).toBe(8);
    expect(saved.eligible).toBe(true);
    expect(saved.pathway).toBe("points_system");
  });

  it("saves directly to Supabase and shows full breakdown when signed in as a candidate", async () => {
    mockGetSession.mockResolvedValue({
      data: {
        session: {
          user: {
            id: "cand-123",
            email: "candidate@example.com",
            email_confirmed_at: "2026-01-01T00:00:00Z",
          },
        },
      },
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Basic Requirements/i })).toBeDefined();
    });

    // Direct Skilled Worker path skips Step 2
    fireEvent.click(
      screen.getByRole("button", {
        name: /German degree\/vocational training OR fully recognized foreign qualification/i,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: /^Yes, I can$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Continue$/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Your Opportunity Card Result/i })).toBeDefined();
    });

    expect(screen.getByText("Direct")).toBeDefined();
    expect(screen.getByText("Eligible (Direct Route)")).toBeDefined();
    expect(mockFrom).toHaveBeenCalledWith("profiles");
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        opportunity_card: expect.objectContaining({
          pathway: "direct_skilled_worker",
          eligible: true,
        }),
      }),
    );
    expect(mockUpdateEq).toHaveBeenCalledWith("id", "cand-123");
  });
});
