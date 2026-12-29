import { describe, expect, it } from "vitest";
import { getInitials } from "./initials";

describe("getInitials", () => {
  it.each([
    ["Sonali Gupta", "SG"],
    ["ada lovelace", "AL"],
    ["Ada", "AD"],
    ["  Grace   Brewster   Hopper ", "GH"],
    ["Jean-Luc Picard", "JP"],
    ["", "?"],
    ["   ", "?"],
  ])("turns %j into %j", (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});
