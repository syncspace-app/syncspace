import { describe, expect, it } from "vitest";
import { isAllowedLinkHref, normalizeLinkHref } from "./link-schemes";

describe("normalizeLinkHref", () => {
  it.each([
    ["https://example.com", "https://example.com"],
    ["http://example.com/path?q=1", "http://example.com/path?q=1"],
    ["mailto:ada@example.com", "mailto:ada@example.com"],
    ["  https://example.com  ", "https://example.com"],
    ["example.com", "https://example.com"],
    ["//example.com", "https://example.com"],
  ])("accepts %s", (input, expected) => {
    expect(normalizeLinkHref(input)).toBe(expected);
  });

  it.each([
    "",
    "   ",
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "ftp://example.com",
    "file:///etc/passwd",
  ])("rejects %s", (input) => {
    expect(normalizeLinkHref(input)).toBeNull();
  });
});

describe("isAllowedLinkHref", () => {
  it("accepts allowed schemes and rejects the rest", () => {
    expect(isAllowedLinkHref("https://example.com")).toBe(true);
    expect(isAllowedLinkHref("mailto:ada@example.com")).toBe(true);
    expect(isAllowedLinkHref("example.com")).toBe(false);
    expect(isAllowedLinkHref("javascript:alert(1)")).toBe(false);
    expect(isAllowedLinkHref(null)).toBe(false);
    expect(isAllowedLinkHref(undefined)).toBe(false);
  });
});
