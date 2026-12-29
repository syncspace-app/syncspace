import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceBottomNav, WorkspaceSidebarNav } from "./workspace-nav";

const navigation = vi.hoisted(() => ({
  pathname: "/dashboard",
  searchParams: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => navigation.searchParams,
}));

beforeEach(() => {
  navigation.pathname = "/dashboard";
  navigation.searchParams = new URLSearchParams();
});

describe("WorkspaceSidebarNav", () => {
  it("renders links to documents, shared documents and settings", () => {
    render(<WorkspaceSidebarNav />);
    const nav = screen.getByRole("navigation", { name: "Primary" });

    expect(
      within(nav).getByRole("link", { name: "Documents" }),
    ).toHaveAttribute("href", "/dashboard");
    expect(
      within(nav).getByRole("link", { name: "Shared with me" }),
    ).toHaveAttribute("href", "/dashboard?scope=shared");
    expect(within(nav).getByRole("link", { name: "Settings" })).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("marks Documents as the current page by default with accent styling", () => {
    render(<WorkspaceSidebarNav />);

    const documents = screen.getByRole("link", { name: "Documents" });
    const shared = screen.getByRole("link", { name: "Shared with me" });
    const settings = screen.getByRole("link", { name: "Settings" });

    expect(documents).toHaveAttribute("aria-current", "page");
    expect(documents).toHaveClass("bg-accent", "text-accent-foreground");
    expect(shared).not.toHaveAttribute("aria-current");
    expect(shared).not.toHaveClass("bg-accent");
    expect(settings).not.toHaveAttribute("aria-current");
  });

  it("marks Shared with me when scope is shared", () => {
    navigation.searchParams = new URLSearchParams({ scope: "shared" });
    render(<WorkspaceSidebarNav />);

    expect(
      screen.getByRole("link", { name: "Shared with me" }),
    ).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Documents" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("marks Settings on the settings route", () => {
    navigation.pathname = "/settings";
    render(<WorkspaceSidebarNav />);

    expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Documents" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});

describe("WorkspaceBottomNav", () => {
  it("renders Docs, Shared and Settings with the active view marked", () => {
    navigation.searchParams = new URLSearchParams({ scope: "shared" });
    render(<WorkspaceBottomNav />);
    const nav = screen.getByRole("navigation", { name: "Primary" });

    expect(within(nav).getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "/dashboard",
    );
    expect(within(nav).getByRole("link", { name: "Shared" })).toHaveAttribute(
      "href",
      "/dashboard?scope=shared",
    );
    expect(within(nav).getByRole("link", { name: "Settings" })).toHaveAttribute(
      "href",
      "/settings",
    );
    expect(within(nav).getByRole("link", { name: "Shared" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: "Docs" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});
