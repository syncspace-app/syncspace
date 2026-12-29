import { describe, expect, it } from "vitest";
import { safeRedirect } from "./redirect";

describe("safeRedirect", () => {
  it.each([
    ["/dashboard", "/dashboard"],
    ["/documents/123?tab=comments#top", "/documents/123?tab=comments#top"],
    ["/settings", "/settings"],
    [" /invite ", "/invite"],
  ])("keeps same-origin path %s", (input, expected) => {
    expect(safeRedirect(input)).toBe(expected);
  });

  it.each([
    undefined,
    null,
    "",
    "   ",
    "dashboard",
    "https://evil.example/phish",
    "http://evil.example",
    "//evil.example/path",
    "/\\evil.example",
    "javascript:alert(1)",
    "data:text/html,hi",
  ])("falls back to /dashboard for %s", (input) => {
    expect(safeRedirect(input)).toBe("/dashboard");
  });

  it("uses a custom fallback when provided", () => {
    expect(safeRedirect("https://evil.example", "/login")).toBe("/login");
  });
});
