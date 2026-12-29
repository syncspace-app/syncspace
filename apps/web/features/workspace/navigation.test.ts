import { describe, expect, it } from "vitest";
import { getActiveWorkspaceView, type WorkspaceView } from "./navigation";

const cases: Array<
  [pathname: string, scope: string | null | undefined, expected: WorkspaceView]
> = [
  ["/dashboard", null, "documents"],
  ["/dashboard", undefined, "documents"],
  ["/dashboard", "owned", "documents"],
  ["/dashboard", "shared", "shared"],
  ["/settings", null, "settings"],
  ["/settings/profile", null, "settings"],
];

describe("getActiveWorkspaceView", () => {
  it.each(cases)(
    "resolves %s with scope %s to %s",
    (pathname, scope, expected) => {
      expect(getActiveWorkspaceView(pathname, scope)).toBe(expected);
    },
  );
});
