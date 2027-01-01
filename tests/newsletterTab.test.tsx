// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";

const mockDeleteSubscriber = vi.fn().mockResolvedValue(undefined);

vi.mock("../src/services/adminService", async () => {
  const actual = await vi.importActual<typeof import("../src/services/adminService")>(
    "../src/services/adminService",
  );
  return {
    ...actual,
    deleteNewsletterSubscriber: (...args: Parameters<typeof actual.deleteNewsletterSubscriber>) =>
      mockDeleteSubscriber(...args),
  };
});

import {
  buildNewsletterCsv,
  NewsletterSubscriberItem,
} from "../src/services/adminService";
import NewsletterTab from "../src/components/admin/NewsletterTab";
import { ToastProvider } from "../src/components/Toast";

const SAMPLE_SUBSCRIBERS: NewsletterSubscriberItem[] = [
  {
    id: "sub-1",
    email: "ada@example.com",
    source: "footer",
    createdAt: "2027-01-01T08:00:00.000Z",
  },
  {
    id: "sub-2",
    email: "tunde@example.org",
    source: "landing",
    createdAt: "2026-12-30T12:30:00.000Z",
  },
  {
    id: "sub-3",
    email: "amaka@example.net",
    source: "contact",
    createdAt: "2026-12-28T09:15:00.000Z",
  },
];

function renderTab(subscribers: NewsletterSubscriberItem[], userRole: string) {
  return render(
    <ToastProvider>
      <NewsletterTab subscribers={subscribers} userRole={userRole} />
    </ToastProvider>,
  );
}

describe("buildNewsletterCsv", () => {
  it("formats headers and rows, escapes quotes, and neutralizes formula injection prefixes", () => {
    const csv = buildNewsletterCsv([
      {
        id: "1",
        email: '=cmd("calc")@example.com',
        source: "+footer",
        createdAt: "-2027-01-01",
      },
      {
        id: "2",
        email: "@admin@example.com",
        source: "landing",
        createdAt: "2027-01-02T00:00:00Z",
      },
    ]);

    const lines = csv.split("\n");
    expect(lines[0]).toBe("Email,Source,Subscribed At");
    expect(lines[1]).toBe(`"'=cmd(""calc"")@example.com","'+footer","'-2027-01-01"`);
    expect(lines[2]).toBe(`"'@admin@example.com","landing","2027-01-02T00:00:00Z"`);
  });
});

describe("NewsletterTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("displays live subscriber count and filters by search query and source pill", () => {
    renderTab(SAMPLE_SUBSCRIBERS, "counselor");

    expect(screen.getByText("Newsletter Subscribers (3)")).toBeTruthy();
    expect(screen.getByText("ada@example.com")).toBeTruthy();
    expect(screen.getByText("tunde@example.org")).toBeTruthy();
    expect(screen.getByText("amaka@example.net")).toBeTruthy();

    // Filter by search input
    fireEvent.change(screen.getByPlaceholderText(/Search by email/i), {
      target: { value: "tunde" },
    });
    expect(screen.queryByText("ada@example.com")).toBeNull();
    expect(screen.getByText("tunde@example.org")).toBeTruthy();
    expect(screen.getByText("Showing 1 of 3 subscribers")).toBeTruthy();

    // Clear search and filter by source pill
    fireEvent.change(screen.getByPlaceholderText(/Search by email/i), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^contact$/i }));
    expect(screen.queryByText("ada@example.com")).toBeNull();
    expect(screen.queryByText("tunde@example.org")).toBeNull();
    expect(screen.getByText("amaka@example.net")).toBeTruthy();
    expect(screen.getByText("Showing 1 of 3 subscribers")).toBeTruthy();
  });

  it("allows super_admin to delete a subscriber after confirming in the modal", async () => {
    renderTab(SAMPLE_SUBSCRIBERS, "super_admin");

    expect(screen.getByRole("columnheader", { name: /Actions/i })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Delete ada@example.com" }));

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Remove subscriber?")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Delete Subscriber" }));

    await waitFor(() => {
      expect(mockDeleteSubscriber).toHaveBeenCalledTimes(1);
      expect(mockDeleteSubscriber).toHaveBeenCalledWith("sub-1", "ada@example.com");
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("hides delete controls from counselors and exports a CSV Blob on click", () => {
    renderTab(SAMPLE_SUBSCRIBERS, "counselor");

    expect(screen.queryByRole("columnheader", { name: /Actions/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Delete /i })).toBeNull();

    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    const createObjectURL = vi.fn().mockReturnValue("blob:mock-newsletter-csv");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      value: createObjectURL,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: revokeObjectURL,
      configurable: true,
      writable: true,
    });

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    try {
      fireEvent.click(screen.getByRole("button", { name: /Export CSV/i }));

      expect(createObjectURL).toHaveBeenCalledTimes(1);
      const blobArg = createObjectURL.mock.calls[0][0];
      expect(blobArg).toBeInstanceOf(Blob);
      expect((blobArg as Blob).type).toContain("text/csv");
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-newsletter-csv");
    } finally {
      Object.defineProperty(URL, "createObjectURL", {
        value: originalCreateObjectURL,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(URL, "revokeObjectURL", {
        value: originalRevokeObjectURL,
        configurable: true,
        writable: true,
      });
    }
  });
});
