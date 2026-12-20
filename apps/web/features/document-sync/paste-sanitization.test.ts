// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import { sanitizePastedHtml } from "./paste-sanitization";

function parseWithTiptap(html: string): string {
  const editor = new Editor({
    extensions: [StarterKit.configure({ undoRedo: false })],
    content: sanitizePastedHtml(html),
  });

  const output = editor.getHTML();
  editor.destroy();
  return output;
}

describe("sanitizePastedHtml", () => {
  it("removes scripts, styles and inline event handlers", () => {
    const html =
      '<p onclick="alert(1)">Hello<script>alert(2)</script><style>p{color:red}</style></p>';

    const sanitized = sanitizePastedHtml(html);

    expect(sanitized).toBe("<p>Hello</p>");
  });

  it("removes dangerous URL attributes", () => {
    const html =
      '<p><a href="javascript:alert(1)">Link</a><img src="data:text/html,evil"></p>';

    const sanitized = sanitizePastedHtml(html);

    expect(sanitized).not.toContain("javascript:");
    expect(sanitized).not.toContain("data:");
  });

  it("leaves Tiptap with only schema-allowed content", () => {
    const html =
      '<h2 onclick="steal()">Title</h2><p>Body<script>alert(1)</script><img src="x" onerror="steal()"></p>';

    expect(parseWithTiptap(html)).toBe("<h2>Title</h2><p>Body</p>");
  });
});
