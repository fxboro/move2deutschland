import { describe, it, expect } from "vitest";
import { authUrl, resolvePostAuthPath, sanitizeRedirect } from "../src/utils/navigation";

describe("auth destinations", () => {
  it("distinguishes starting an application from logging in", () => {
    const signup = authUrl({ mode: "signup", redirect: "/dashboard" });
    const login = authUrl({ mode: "login", redirect: "/dashboard" });
    expect(signup).not.toBe(login);
    expect(signup).toContain("mode=signup");
    expect(login).toContain("mode=login");
  });

  it("preserves redirect and chosen route through the query string", () => {
    const url = authUrl({ mode: "signup", redirect: "/opportunity-card", route: "work" });
    const search = url.slice(url.indexOf("?"));
    expect(resolvePostAuthPath(search)).toBe("/opportunity-card?route=work");
  });

  it("falls back to the dashboard and accepts the legacy bare redirect", () => {
    expect(resolvePostAuthPath("")).toBe("/dashboard");
    expect(resolvePostAuthPath("?redirect=dashboard")).toBe("/dashboard");
  });

  it("rejects open redirects", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "javascript:alert(1)", "/admin", "/unknown"]) {
      expect(sanitizeRedirect(bad)).toBeNull();
    }
    expect(resolvePostAuthPath("?redirect=https://evil.example")).toBe("/dashboard");
  });
});

