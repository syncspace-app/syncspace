// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EditorShell } from "./editor-shell";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn() }),
}));

describe("EditorShell", () => {
  it("shows the formatting toolbar for editors", async () => {
    render(<EditorShell documentId="editor-shell-test" />);

    expect(
      await screen.findByRole("toolbar", { name: "Formatting" }),
    ).toBeInTheDocument();
  });

  it("shows the read-only banner and hides formatting for viewers", async () => {
    render(<EditorShell documentId="viewer-shell-test" editable={false} />);

    expect(
      screen.getByText("You have view access. Ask the owner for edit access."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("toolbar", { name: "Formatting" }),
    ).not.toBeInTheDocument();
  });
});
