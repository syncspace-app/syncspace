export type WorkspaceView = "documents" | "shared" | "settings";

export function getActiveWorkspaceView(
  pathname: string,
  scope: string | null | undefined,
): WorkspaceView {
  if (pathname === "/settings" || pathname.startsWith("/settings/")) {
    return "settings";
  }

  if (pathname === "/dashboard" && scope === "shared") {
    return "shared";
  }

  return "documents";
}
