// @vitest-environment jsdom
import { vi, describe, it, expect, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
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

import Landing from "../src/pages/Landing";

afterEach(cleanup);

describe("Homepage Hero Motion", () => {
  it("renders the hero image with motion classes and high fetch priority", () => {
    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );

    const hero = document.querySelector('section[aria-labelledby="hero-heading"]')!;
    const layer = hero.querySelector(".hero-motion-layer")!;
    const img = layer.querySelector("img.hero-motion-img")!;

    expect(layer.tagName).toBe("PICTURE");
    expect(img).toBeTruthy();
    expect(img.getAttribute("fetchpriority")).toBe("high");
    expect(hero.getAttribute("data-motion-paused")).toBeNull();
  });

  it("toggles pause/play state without aria-pressed and sets data-motion-paused", () => {
    render(
      <MemoryRouter>
        <Landing />
      </MemoryRouter>,
    );

    const hero = document.querySelector('section[aria-labelledby="hero-heading"]')!;
    const pauseBtn = screen.getByRole("button", { name: "Pause background motion" });

    expect(pauseBtn.getAttribute("type")).toBe("button");
    expect(pauseBtn.hasAttribute("aria-pressed")).toBe(false);

    fireEvent.click(pauseBtn);
    expect(hero.getAttribute("data-motion-paused")).toBe("true");

    const playBtn = screen.getByRole("button", { name: "Play background motion" });
    expect(playBtn.hasAttribute("aria-pressed")).toBe(false);

    fireEvent.click(playBtn);
    expect(hero.getAttribute("data-motion-paused")).toBeNull();
  });
});
