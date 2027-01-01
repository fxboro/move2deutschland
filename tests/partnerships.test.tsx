// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor, cleanup, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// Hoisted mocks for Supabase and async partnerService actions
// ---------------------------------------------------------------------------

const {
  mockGetSession,
  mockProfileRole,
  mockPartnerLookupRow,
  mockSubmitPartnerApplication,
  mockGetMyPartnerProfile,
  mockGetMyPartnerApplications,
  mockAcceptPartnerContract,
  mockSubmitPartnerReferral,
  mockSubscribeToMyPartnerReferrals,
  mockApprovePartnerApplication,
  mockUpdatePartnerApplicationStatus,
  mockUpdatePartnerRecord,
  mockUpdatePartnerReferral,
  mockDeletePartnerApplication,
} = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockProfileRole: { current: "user" as string | null },
  mockPartnerLookupRow: { current: null as { id: string } | null },
  mockSubmitPartnerApplication: vi.fn(),
  mockGetMyPartnerProfile: vi.fn(),
  mockGetMyPartnerApplications: vi.fn(),
  mockAcceptPartnerContract: vi.fn(),
  mockSubmitPartnerReferral: vi.fn(),
  mockSubscribeToMyPartnerReferrals: vi.fn(),
  mockApprovePartnerApplication: vi.fn(),
  mockUpdatePartnerApplicationStatus: vi.fn(),
  mockUpdatePartnerRecord: vi.fn(),
  mockUpdatePartnerReferral: vi.fn(),
  mockDeletePartnerApplication: vi.fn(),
}));

vi.mock("../src/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: () => mockGetSession(),
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
    from: vi.fn((table: string) => {
      if (table === "profiles") {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              maybeSingle: vi.fn().mockImplementation(async () => ({
                data: mockProfileRole.current ? { role: mockProfileRole.current } : null,
                error: null,
              })),
            })),
          })),
        };
      }
      if (table === "partners") {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                maybeSingle: vi.fn().mockImplementation(async () => ({
                  data: mockPartnerLookupRow.current,
                  error: null,
                })),
              })),
              maybeSingle: vi.fn().mockImplementation(async () => ({
                data: mockPartnerLookupRow.current,
                error: null,
              })),
            })),
          })),
        };
      }
      return {
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          })),
        })),
      };
    }),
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

vi.mock("../src/services/partnerService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/services/partnerService")>();
  return {
    ...actual,
    submitPartnerApplication: (...args: any[]) => mockSubmitPartnerApplication(...args),
    getMyPartnerProfile: (...args: any[]) => mockGetMyPartnerProfile(...args),
    getMyPartnerApplications: (...args: any[]) => mockGetMyPartnerApplications(...args),
    acceptPartnerContract: (...args: any[]) => mockAcceptPartnerContract(...args),
    submitPartnerReferral: (...args: any[]) => mockSubmitPartnerReferral(...args),
    subscribeToMyPartnerReferrals: (...args: any[]) =>
      mockSubscribeToMyPartnerReferrals(...args),
    approvePartnerApplication: (...args: any[]) => mockApprovePartnerApplication(...args),
    updatePartnerApplicationStatus: (...args: any[]) =>
      mockUpdatePartnerApplicationStatus(...args),
    updatePartnerRecord: (...args: any[]) => mockUpdatePartnerRecord(...args),
    updatePartnerReferral: (...args: any[]) => mockUpdatePartnerReferral(...args),
    deletePartnerApplication: (...args: any[]) => mockDeletePartnerApplication(...args),
  };
});

import {
  generatePartnerCode,
  captureReferralFromUrl,
  getStoredReferralCode,
  clearStoredReferralCode,
  buildPartnersCsv,
  buildReferralsCsv,
  type PartnerApplicationItem,
  type PartnerRecord,
  type PartnerReferralItem,
} from "../src/services/partnerService";
import { checkIsAdmin, checkIsPartner, clearRoleCache } from "../src/utils/auth";
import type { AppUser } from "../src/lib/supabase";
import Partners from "../src/pages/Partners";
import PartnerDashboard from "../src/pages/PartnerDashboard";
import PartnersTab from "../src/components/admin/PartnersTab";
import { ToastProvider } from "../src/components/Toast";

// Stub jsdom missing scrollIntoView
beforeEach(() => {
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
  }
  vi.clearAllMocks();
  localStorage.clear();
  clearRoleCache();
  mockProfileRole.current = "user";
  mockPartnerLookupRow.current = null;
  mockGetSession.mockResolvedValue({ data: { session: null } });
  mockSubscribeToMyPartnerReferrals.mockImplementation((_partnerId, onUpdate) => {
    onUpdate([]);
    return vi.fn();
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const makeUser = (id: string, email = `${id}@example.com`): AppUser => ({
  id,
  uid: id,
  email,
  displayName: "Test User",
  photoURL: null,
  emailVerified: true,
  raw: { id, email } as any,
});

// ---------------------------------------------------------------------------
// 1. partnerService.ts pure utilities
// ---------------------------------------------------------------------------

describe("partnerService utilities", () => {
  it("generatePartnerCode produces M2D-XXXXXX format with unambiguous characters", () => {
    for (let i = 0; i < 20; i += 1) {
      const code = generatePartnerCode();
      expect(code).toMatch(/^M2D-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    }
    expect(generatePartnerCode("INST")).toMatch(
      /^INST-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/,
    );
  });

  it("captureReferralFromUrl / getStoredReferralCode / clearStoredReferralCode enforce 90-day attribution & expiry", () => {
    vi.useFakeTimers();
    const t0 = new Date("2027-01-01T10:00:00Z").getTime();
    vi.setSystemTime(t0);

    // Captures ?ref= and normalizes uppercase
    const captured = captureReferralFromUrl("?ref=m2d-abc123&utm_source=linkedin");
    expect(captured).toBe("M2D-ABC123");
    expect(getStoredReferralCode()).toBe("M2D-ABC123");

    // Still valid after 89 days
    vi.setSystemTime(t0 + 89 * 24 * 60 * 60 * 1000);
    expect(getStoredReferralCode()).toBe("M2D-ABC123");

    // Expires after 90 days + 1 second
    vi.setSystemTime(t0 + 90 * 24 * 60 * 60 * 1000 + 1000);
    expect(getStoredReferralCode()).toBeNull();

    // Captures ?partner_ref= alias and supports manual clearing
    expect(captureReferralFromUrl("?partner_ref=M2D-XYZ789")).toBe("M2D-XYZ789");
    expect(getStoredReferralCode()).toBe("M2D-XYZ789");
    clearStoredReferralCode();
    expect(getStoredReferralCode()).toBeNull();

    // Rejects invalid / malformed referral codes
    expect(captureReferralFromUrl("?ref=ab")).toBeNull();
    expect(captureReferralFromUrl("?ref=BAD CODE!")).toBeNull();
    expect(getStoredReferralCode()).toBeNull();
  });

  it("buildPartnersCsv formats headers, escapes quotes, and neutralizes formula injection", () => {
    const partner: PartnerRecord = {
      id: "p-1",
      partnerType: "independent_agent",
      partnerCode: "M2D-SAFE99",
      tier: "silver",
      commissionRatePct: 12.5,
      organizationName: '=CMD|" /C calc"!A0',
      contactName: 'Ada "Lagos" Okafor',
      email: "+malicious@example.com",
      phone: "-491234567",
      country: "@Nigeria",
      status: "active",
      contractVersion: "2026-v1",
      contractAcceptedAt: "2027-01-01T12:00:00Z",
      payoutDetails: {},
      createdAt: "2027-01-01T10:00:00Z",
      updatedAt: "2027-01-01T12:00:00Z",
    };

    const csv = buildPartnersCsv([partner]);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe(
      "Partner Code,Type,Organization,Contact Name,Email,Phone,Country,Tier,Commission Rate (%),Status,Contract Version,Contract Accepted At,Created At",
    );
    // Formula prefixes (=, +, -, @) neutralized with leading single quote, quotes doubled
    expect(lines[1]).toContain(`"'=CMD|"" /C calc""!A0"`);
    expect(lines[1]).toContain(`"Ada ""Lagos"" Okafor"`);
    expect(lines[1]).toContain(`"'+malicious@example.com"`);
    expect(lines[1]).toContain(`"'-491234567"`);
    expect(lines[1]).toContain(`"'@Nigeria"`);
    expect(lines[1]).toContain(`"12.50"`);
  });

  it("buildReferralsCsv formats headers, resolves partner lookup, escapes quotes, and neutralizes formulas", () => {
    const partner: PartnerRecord = {
      id: "p-1",
      partnerType: "institutional",
      partnerCode: "M2D-HOSP01",
      tier: "strategic",
      commissionRatePct: 12,
      organizationName: "Berlin Care, GmbH",
      contactName: "Dr. Weber",
      email: "weber@berlincare.de",
      country: "Germany",
      status: "active",
      contractVersion: "2026-v1",
      payoutDetails: {},
      createdAt: "2027-01-01T10:00:00Z",
      updatedAt: "2027-01-01T10:00:00Z",
    };
    const referral: PartnerReferralItem = {
      id: "ref-1",
      partnerId: "p-1",
      candidateName: '=HYPERLINK("https://evil.test","Click")',
      candidateEmail: "cand@example.com",
      candidatePhone: "+2348001234567",
      route: "opportunity_card",
      status: "enrolled",
      commissionAmountEur: 185.5,
      payoutStatus: "eligible",
      notes: 'Note with "quotes" and, comma',
      createdAt: "2027-01-02T09:00:00Z",
      updatedAt: "2027-01-02T09:00:00Z",
    };

    const csv = buildReferralsCsv([referral], { "p-1": partner });
    const lines = csv.split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe(
      "Referral ID,Partner Code,Partner Name,Candidate Name,Candidate Email,Candidate Phone,Route,Status,Commission (EUR),Payout Status,Notes,Created At",
    );
    expect(lines[1]).toContain(`"M2D-HOSP01"`);
    expect(lines[1]).toContain(`"Berlin Care, GmbH"`);
    expect(lines[1]).toContain(`"'=HYPERLINK(""https://evil.test"",""Click"")"`);
    expect(lines[1]).toContain(`"'+2348001234567"`);
    expect(lines[1]).toContain(`"185.50"`);
    expect(lines[1]).toContain(`"Note with ""quotes"" and, comma"`);
  });
});

// ---------------------------------------------------------------------------
// 2. auth.ts role checks
// ---------------------------------------------------------------------------

describe("auth.ts checkIsAdmin / checkIsPartner role separation", () => {
  it('returns false from checkIsAdmin for role "partner" and "user"', async () => {
    mockProfileRole.current = "partner";
    expect(await checkIsAdmin(makeUser("partner-1"))).toBe(false);
    expect(await checkIsPartner(makeUser("partner-1"))).toBe(true);

    clearRoleCache();
    mockProfileRole.current = "user";
    expect(await checkIsAdmin(makeUser("user-1"))).toBe(false);
  });

  it('returns true from checkIsAdmin for "super_admin", "counselor", and "document_verifier"', async () => {
    for (const role of ["super_admin", "counselor", "document_verifier"] as const) {
      clearRoleCache();
      mockProfileRole.current = role;
      expect(await checkIsAdmin(makeUser(`staff-${role}`)), role).toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// 3. Partners.tsx public page
// ---------------------------------------------------------------------------

describe("Partners.tsx", () => {
  const renderPartners = () =>
    render(
      <MemoryRouter initialEntries={["/partners"]}>
        <Partners />
      </MemoryRouter>,
    );

  it("renders both partnership tracks and downloadable links for all 4 partnership docs", () => {
    renderPartners();

    expect(
      screen.getByRole("heading", { name: /Independent Consultants & Referral Agents/i }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", {
        name: /Companies, Hospitals, Universities, Recruiters & Public Institutions/i,
      }),
    ).toBeDefined();

    const expectedDocs = [
      "/resources/partnerships/INDEPENDENT_AGENT_AGREEMENT.md",
      "/resources/partnerships/PARTNER_PROGRAM_TERMS.md",
      "/resources/partnerships/INSTITUTIONAL_MOU_FRAMEWORK.md",
      "/resources/partnerships/AGENT_ONBOARDING_HANDBOOK.md",
    ];
    const links = Array.from(document.querySelectorAll("a[download]"));
    const hrefs = links.map((a) => a.getAttribute("href"));
    for (const docHref of expectedDocs) {
      expect(hrefs, `Missing download link for ${docHref}`).toContain(docHref);
    }
  });

  it("switches application tabs via role='tablist' and calls submitPartnerApplication on submit", async () => {
    mockSubmitPartnerApplication.mockResolvedValue({ id: "app-uuid-001" });
    renderPartners();

    const tablist = screen.getByRole("tablist", { name: /Partnership application track/i });
    const agentTab = within(tablist).getByRole("tab", { name: /Independent Referral Agent/i });
    const instTab = within(tablist).getByRole("tab", { name: /Institutional Partnership/i });

    expect(agentTab.getAttribute("aria-selected")).toBe("true");
    expect(instTab.getAttribute("aria-selected")).toBe("false");
    expect(screen.queryByLabelText(/Organization Name/i)).toBeNull();

    // Switch to Institutional tab
    fireEvent.click(instTab);
    expect(instTab.getAttribute("aria-selected")).toBe("true");
    expect(agentTab.getAttribute("aria-selected")).toBe("false");
    expect(screen.getByLabelText(/Organization Name/i)).toBeDefined();

    // Fill out institutional inquiry
    fireEvent.change(screen.getByLabelText(/Organization Name/i), {
      target: { value: "Nordklinik GmbH" },
    });
    fireEvent.change(screen.getByLabelText(/Organization Type/i), {
      target: { value: "hospital_healthcare" },
    });
    fireEvent.change(screen.getByLabelText(/Primary Contact Full Name/i), {
      target: { value: "Dr. Hannah Becker" },
    });
    fireEvent.change(screen.getByLabelText(/Work \/ Business Email/i), {
      target: { value: "hannah@nordklinik.de" },
    });
    fireEvent.change(screen.getByLabelText(/^Country/i), {
      target: { value: "Germany" },
    });
    fireEvent.change(screen.getByLabelText(/Collaboration Goals & Timeline/i), {
      target: { value: "Looking to build a WHO-compliant nursing cohort for Q3." },
    });

    // Accept compliance checkbox
    const complianceCheckbox = screen.getByRole("checkbox", {
      name: /ILO Employer-Pays Principle/i,
    });
    fireEvent.click(complianceCheckbox);

    // Submit form
    fireEvent.click(
      screen.getByRole("button", { name: /Submit Institutional Inquiry/i }),
    );

    await waitFor(() => {
      expect(mockSubmitPartnerApplication).toHaveBeenCalledTimes(1);
    });

    expect(mockSubmitPartnerApplication).toHaveBeenCalledWith(
      expect.objectContaining({
        partnerType: "institutional",
        organizationName: "Nordklinik GmbH",
        organizationType: "hospital_healthcare",
        contactName: "Dr. Hannah Becker",
        email: "hannah@nordklinik.de",
        country: "Germany",
        message: "Looking to build a WHO-compliant nursing cohort for Q3.",
      }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Application received/i)).toBeDefined();
    });
  });
});

// ---------------------------------------------------------------------------
// 4. PartnerDashboard.tsx contract gate & referral submission
// ---------------------------------------------------------------------------

describe("PartnerDashboard.tsx", () => {
  const basePartner: PartnerRecord = {
    id: "partner-100",
    userId: "user-partner-1",
    partnerType: "independent_agent",
    partnerCode: "M2D-AB12CD",
    tier: "bronze",
    commissionRatePct: 10,
    contactName: "Chidi Nwosu",
    email: "chidi@example.com",
    country: "Nigeria",
    status: "active",
    contractVersion: "2026-v1",
    contractAcceptedAt: undefined,
    contractSignedName: undefined,
    payoutDetails: {},
    createdAt: "2027-01-01T10:00:00Z",
    updatedAt: "2027-01-01T10:00:00Z",
  };

  const renderDashboard = () =>
    render(
      <ToastProvider>
        <MemoryRouter initialEntries={["/partner/dashboard"]}>
          <PartnerDashboard />
        </MemoryRouter>
      </ToastProvider>,
    );

  it("renders contract acceptance gate when contractAcceptedAt is null, calls acceptPartnerContract, and enables referral submission", async () => {
    mockProfileRole.current = "partner";
    mockGetSession.mockResolvedValue({
      data: {
        session: {
          user: {
            id: "user-partner-1",
            email: "chidi@example.com",
            email_confirmed_at: "2027-01-01T00:00:00Z",
            user_metadata: { full_name: "Chidi Nwosu" },
          },
        },
      },
    });
    mockGetMyPartnerProfile.mockResolvedValue(basePartner);
    mockGetMyPartnerApplications.mockResolvedValue([]);

    const signedPartner: PartnerRecord = {
      ...basePartner,
      contractAcceptedAt: "2027-01-02T14:00:00Z",
      contractSignedName: "Chidi Nwosu",
    };
    mockAcceptPartnerContract.mockResolvedValue(signedPartner);
    mockSubmitPartnerReferral.mockResolvedValue({
      id: "ref-999",
      partnerId: basePartner.id,
      candidateName: "Amara Eze",
      candidateEmail: "amara@example.com",
      route: "study",
      status: "submitted",
      commissionAmountEur: 0,
      payoutStatus: "pending",
      createdAt: "2027-01-02T14:05:00Z",
      updatedAt: "2027-01-02T14:05:00Z",
    });

    renderDashboard();

    // Wait for contract acceptance gate to render
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /Action Required: Accept Partner Agreement/i }),
      ).toBeDefined();
    });

    // Referral form button should be disabled before contract acceptance
    const submitReferralBtn = screen.getByRole("button", { name: /Submit Referral/i });
    expect((submitReferralBtn as HTMLButtonElement).disabled || submitReferralBtn.closest("fieldset")?.disabled).toBe(true);

    // Confirm compliance checkbox and typed legal name, then accept
    const agreeCheckbox = screen.getByRole("checkbox", {
      name: /I have read and agree to the Partner Agreement/i,
    });
    fireEvent.click(agreeCheckbox);

    const sigInput = screen.getByLabelText(/Typed Legal Full Name/i);
    fireEvent.change(sigInput, { target: { value: "Chidi Nwosu" } });

    fireEvent.click(
      screen.getByRole("button", { name: /Accept & Activate Agreement/i }),
    );

    await waitFor(() => {
      expect(mockAcceptPartnerContract).toHaveBeenCalledWith(
        "partner-100",
        "Chidi Nwosu",
        "2026-v1",
      );
    });

    // Gate disappears and referral submission is now enabled
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: /Action Required: Accept Partner Agreement/i }),
      ).toBeNull();
    });

    const unlockedSubmitBtn = screen.getByRole("button", { name: /Submit Referral/i });
    expect(unlockedSubmitBtn.closest("fieldset")?.disabled).toBe(false);

    // Submit a candidate referral to verify enabled workflow
    fireEvent.change(screen.getByLabelText(/Candidate Name/i), {
      target: { value: "Amara Eze" },
    });
    fireEvent.change(screen.getByLabelText(/Candidate Email/i), {
      target: { value: "amara@example.com" },
    });
    fireEvent.click(
      screen.getByRole("checkbox", { name: /candidate has consented/i }),
    );
    fireEvent.click(unlockedSubmitBtn);

    await waitFor(() => {
      expect(mockSubmitPartnerReferral).toHaveBeenCalledWith(
        "partner-100",
        expect.objectContaining({
          candidateName: "Amara Eze",
          candidateEmail: "amara@example.com",
          route: "study",
        }),
      );
    });
  });
});

// ---------------------------------------------------------------------------
// 5. Admin PartnersTab.tsx
// ---------------------------------------------------------------------------

describe("PartnersTab.tsx", () => {
  const sampleApps: PartnerApplicationItem[] = [
    {
      id: "app-1",
      partnerType: "independent_agent",
      contactName: "Tunde Bakare",
      email: "tunde@advisors.ng",
      country: "Nigeria",
      city: "Lagos",
      focusRoutes: ["study", "opportunity_card"],
      message: "Experienced education advisor in Lagos.",
      status: "pending",
      createdAt: "2027-01-01T08:00:00Z",
      updatedAt: "2027-01-01T08:00:00Z",
    },
  ];

  const samplePartners: PartnerRecord[] = [
    {
      id: "part-1",
      partnerType: "institutional",
      partnerCode: "M2D-INST01",
      tier: "strategic",
      commissionRatePct: 12,
      organizationName: "Rhein Hospital Group",
      contactName: "Sabine Klein",
      email: "klein@rhein-hospital.de",
      country: "Germany",
      status: "active",
      contractVersion: "2026-v1",
      contractAcceptedAt: "2027-01-01T12:00:00Z",
      contractSignedName: "Sabine Klein",
      payoutDetails: {},
      createdAt: "2027-01-01T09:00:00Z",
      updatedAt: "2027-01-01T12:00:00Z",
    },
  ];

  const sampleReferrals: PartnerReferralItem[] = [
    {
      id: "ref-1",
      partnerId: "part-1",
      candidateName: "Kemi Adeyemi",
      candidateEmail: "kemi@example.com",
      route: "opportunity_card",
      status: "enrolled",
      commissionAmountEur: 250,
      payoutStatus: "eligible",
      createdAt: "2027-01-02T10:00:00Z",
      updatedAt: "2027-01-02T10:00:00Z",
    },
  ];

  const renderPartnersTab = (userRole: string) =>
    render(
      <ToastProvider>
        <PartnersTab
          applications={sampleApps}
          partners={samplePartners}
          referrals={sampleReferrals}
          userRole={userRole}
        />
      </ToastProvider>,
    );

  it("renders Applications, Approved Partners, and Referrals & Payouts sub-tabs", () => {
    renderPartnersTab("counselor");

    const tablist = screen.getByRole("tablist", { name: /Partner management sections/i });
    const appsTab = within(tablist).getByRole("tab", { name: /Applications/i });
    const partnersTab = within(tablist).getByRole("tab", { name: /Approved Partners/i });
    const referralsTab = within(tablist).getByRole("tab", { name: /Referrals & Payouts/i });

    expect(appsTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Tunde Bakare")).toBeDefined();

    fireEvent.click(partnersTab);
    expect(partnersTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("M2D-INST01")).toBeDefined();

    fireEvent.click(referralsTab);
    expect(referralsTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Kemi Adeyemi")).toBeDefined();
    expect(screen.getByText(/Eligible \/ Paid: EUR 250\.00/i)).toBeDefined();
  });

  it("opens Approve Partner modal and calls approvePartnerApplication", async () => {
    mockApprovePartnerApplication.mockResolvedValue({
      ...samplePartners[0],
      id: "part-new",
      partnerCode: "M2D-CUSTOM",
      contactName: "Tunde Bakare",
      organizationName: undefined,
    });

    renderPartnersTab("counselor");

    fireEvent.click(screen.getByRole("button", { name: /^Approve$/i }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Tunde Bakare" })).toBeDefined();

    fireEvent.change(within(dialog).getByLabelText(/Initial Tier/i), {
      target: { value: "silver" },
    });
    fireEvent.change(within(dialog).getByLabelText(/Custom Partner Code/i), {
      target: { value: "M2D-CUSTOM" },
    });

    fireEvent.click(
      within(dialog).getByRole("button", { name: /Confirm & Approve Partner/i }),
    );

    await waitFor(() => {
      expect(mockApprovePartnerApplication).toHaveBeenCalledWith(
        sampleApps[0],
        expect.objectContaining({
          tier: "silver",
          commissionRatePct: 12.5,
          partnerCode: "M2D-CUSTOM",
          contractVersion: "2026-v1",
        }),
      );
    });
  });

  it("hides delete button from counselor and shows delete confirmation modal for super_admin", async () => {
    mockDeletePartnerApplication.mockResolvedValue(undefined);

    // Counselor: no delete button in table or review modal
    const { unmount } = renderPartnersTab("counselor");
    expect(
      screen.queryByRole("button", { name: /Delete application from Tunde Bakare/i }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Review$/i }));
    expect(screen.queryByRole("button", { name: /Delete Application/i })).toBeNull();
    unmount();

    // Super Admin: delete button visible and opens confirmation modal
    renderPartnersTab("super_admin");
    const deleteBtn = screen.getByRole("button", {
      name: /Delete application from Tunde Bakare/i,
    });
    fireEvent.click(deleteBtn);

    const confirmDialog = screen.getByRole("dialog", {
      name: /Delete partner application\?/i,
    });
    expect(within(confirmDialog).getByText(/tunde@advisors\.ng/i)).toBeDefined();

    fireEvent.click(
      within(confirmDialog).getByRole("button", { name: /Confirm Delete/i }),
    );

    await waitFor(() => {
      expect(mockDeletePartnerApplication).toHaveBeenCalledWith(
        "app-1",
        "tunde@advisors.ng",
      );
    });
  });
});

// ---------------------------------------------------------------------------
// 6. Static checks: partnership docs, legal review headers, sitemap & llms
// ---------------------------------------------------------------------------

describe("Partnership static artifacts and SEO discovery", () => {
  const DOC_FILES = [
    "INDEPENDENT_AGENT_AGREEMENT.md",
    "PARTNER_PROGRAM_TERMS.md",
    "INSTITUTIONAL_MOU_FRAMEWORK.md",
    "AGENT_ONBOARDING_HANDBOOK.md",
  ];

  it("verifies all 4 partnership docs exist, match byte-for-byte between docs/ and public/resources/, and include the legal-counsel review header", () => {
    for (const filename of DOC_FILES) {
      const docsPath = join("docs", "partnerships", filename);
      const publicPath = join("public", "resources", "partnerships", filename);

      expect(existsSync(docsPath), `Missing ${docsPath}`).toBe(true);
      expect(existsSync(publicPath), `Missing ${publicPath}`).toBe(true);

      const docsContent = readFileSync(docsPath, "utf8");
      const publicContent = readFileSync(publicPath, "utf8");
      expect(publicContent, `Mismatch for ${filename}`).toBe(docsContent);
      expect(docsContent, `Missing legal review header in ${filename}`).toContain(
        "DRAFT TEMPLATE — REQUIRES REVIEW BY QUALIFIED LEGAL COUNSEL",
      );
    }
  });

  it("verifies sitemap.xml, llms.txt, and llms-full.txt include /partners and exclude /partner/dashboard from sitemap.xml", () => {
    const sitemap = readFileSync(join("public", "sitemap.xml"), "utf8");
    expect(sitemap).toContain("https://move2deutschland.com/partners");
    expect(sitemap).not.toContain("/partner/dashboard");

    const llms = readFileSync(join("public", "llms.txt"), "utf8");
    expect(llms).toContain("https://move2deutschland.com/partners");
    for (const filename of DOC_FILES) {
      expect(llms).toContain(`/resources/partnerships/${filename}`);
    }

    const llmsFull = readFileSync(join("public", "llms-full.txt"), "utf8");
    expect(llmsFull).toContain("https://move2deutschland.com/partners");
    for (const filename of DOC_FILES) {
      expect(llmsFull).toContain(`/resources/partnerships/${filename}`);
    }
  });
});
