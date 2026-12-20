// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EditorToolbar } from "./editor-toolbar";

function createEditor() {
  return new Editor({
    element: document.createElement("div"),
    extensions: [StarterKit.configure({ undoRedo: false })],
    content: "<p>Hello</p>",
  });
}

describe("EditorToolbar", () => {
  let editor: Editor;

  beforeEach(() => {
    editor = createEditor();
    editor.commands.selectAll();
  });

  afterEach(() => {
    editor.destroy();
  });

  it("toggles bold and reflects the pressed state", async () => {
    const user = userEvent.setup();
    render(<EditorToolbar editor={editor} onLinkClick={vi.fn()} />);

    const bold = screen.getByRole("button", { name: "Bold" });
    await user.click(bold);

    expect(editor.isActive("bold")).toBe(true);
    expect(bold).toHaveAttribute("aria-pressed", "true");
  });

  it("calls the link handler", async () => {
    const onLinkClick = vi.fn();
    const user = userEvent.setup();
    render(<EditorToolbar editor={editor} onLinkClick={onLinkClick} />);

    await user.click(screen.getByRole("button", { name: "Link" }));

    expect(onLinkClick).toHaveBeenCalledOnce();
  });
});
