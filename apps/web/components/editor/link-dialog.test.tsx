// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LinkDialog } from "./link-dialog";

function createEditor() {
  const editor = new Editor({
    element: document.createElement("div"),
    extensions: [StarterKit.configure({ undoRedo: false })],
    content: "<p>Hello</p>",
  });

  editor.commands.selectAll();
  return editor;
}

describe("LinkDialog", () => {
  let editor: Editor;

  beforeEach(() => {
    editor = createEditor();
  });

  afterEach(() => {
    editor.destroy();
  });

  it("rejects a javascript URL", async () => {
    const user = userEvent.setup();
    render(<LinkDialog editor={editor} open onOpenChange={() => {}} />);

    const input = screen.getByLabelText("URL");
    await user.clear(input);
    await user.type(input, "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(
      await screen.findByText("Enter an http, https or mailto link."),
    ).toBeInTheDocument();
    expect(editor.getAttributes("link").href).toBeUndefined();
  });

  it("applies an https link", async () => {
    const user = userEvent.setup();
    render(<LinkDialog editor={editor} open onOpenChange={() => {}} />);

    const input = screen.getByLabelText("URL");
    await user.clear(input);
    await user.type(input, "example.com/path");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(editor.getAttributes("link").href).toBe("https://example.com/path");
  });
});
