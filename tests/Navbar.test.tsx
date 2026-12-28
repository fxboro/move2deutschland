// @vitest-environment jsdom
import { vi, describe, it, expect, afterEach } from "vitest";
import React from "react";
import { render, screen, cleanup, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../src/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
  },
  toAppUser: (u: any) => u || null,
}));
vi.mock("../src/utils/auth", () => ({
  checkIsAdmin: vi.fn().mockResolvedValue(false),
  clearRoleCache: vi.fn(),
}));

import Navbar from "../src/components/Navbar";

const renderNav = (path = "/") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
    </MemoryRouter>,
  );

afterEach(cleanup);

describe("Navbar", () => {
  it("separates 'Log in' from 'Start application'", () => {
    renderNav();
    const nav = screen.getByRole("navigation", { name: /primary/i });
    const login = within(nav).getAllByRole("link", { name: /^log in$/i })[0];
    const start = within(nav).getAllByRole("link", { name: /^start application$/i })[0];
    expect(login.getAttribute("href")).toContain("mode=login");
    expect(start.getAttribute("href")).toContain("mode=signup");
    expect(login.getAttribute("href")).not.toBe(start.getAttribute("href"));
  });

  it("marks the current page with aria-current", () => {
    renderNav("/programs");
    const nav = screen.getByRole("navigation", { name: /primary/i });
    const current = within(nav).getAllByRole("link").filter((a) => a.getAttribute("aria-current") === "page");
    expect(current.map((a) => a.textContent)).toContain("Programs");
    expect(current.some((a) => a.textContent === "About")).toBe(false);
  });

  it("uses a translucent navy glass header and offers a skip link", () => {
    const { unmount } = renderNav();
    const nav = screen.getByRole("navigation", { name: /primary/i });
    expect(nav.className).toContain("bg-prussian-blue/");
    expect(nav.className).toContain("bg-prussian-blue/35");
    expect(nav.className).toContain("backdrop-blur");
    expect(nav.className).toContain("navbar-glass");
    expect(nav.className).not.toContain("bg-white/10");
    expect(screen.getByRole("link", { name: /skip to main content/i }).getAttribute("href")).toBe("#main-content");
    unmount();

    render(
      <MemoryRouter initialEntries={["/programs"]}>
        <Navbar isAlwaysSolid />
      </MemoryRouter>,
    );
    const solidNav = screen.getByRole("navigation", { name: /primary/i });
    expect(solidNav.className).toContain("bg-prussian-blue/65");
    expect(solidNav.className).toContain("navbar-glass");
  });

  it("links in-page sections through the home route and omits footer-only links", () => {
    renderNav("/contact");
    const nav = screen.getByRole("navigation", { name: /primary/i });
    expect(within(nav).getAllByRole("link", { name: "How it works" })[0].getAttribute("href")).toBe("/#how-it-works");
    expect(within(nav).queryByRole("link", { name: "Contact" })).toBeNull();
    expect(within(nav).queryByRole("link", { name: "FAQ" })).toBeNull();
    expect(within(nav).queryByRole("link", { name: "Success Stories" })).toBeNull();
  });
});

