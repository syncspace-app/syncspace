"use client";

import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { normalizeLinkHref } from "@/features/document-sync/link-schemes";

type LinkDialogProps = {
  editor: Editor;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type LinkDialogBodyProps = {
  editor: Editor;
  onClose: () => void;
};

function LinkDialogBody({ editor, onClose }: Readonly<LinkDialogBodyProps>) {
  const [href, setHref] = useState(
    () => editor.getAttributes("link").href ?? "",
  );
  const [error, setError] = useState<string | null>(null);

  function submitLink() {
    const trimmed = href.trim();

    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      onClose();
      return;
    }

    const normalized = normalizeLinkHref(trimmed);

    if (!normalized) {
      setError("Enter an http, https or mailto link.");
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: normalized })
      .run();
    onClose();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Add link</DialogTitle>
        <DialogDescription>
          Links can point to http, https or mailto addresses.
        </DialogDescription>
      </DialogHeader>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submitLink();
        }}
      >
        <Field>
          <FieldLabel htmlFor="link-url">URL</FieldLabel>
          <Input
            id="link-url"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoFocus
            placeholder="https://example.com"
            value={href}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "link-url-error" : undefined}
            onChange={(event) => {
              setHref(event.target.value);
              setError(null);
            }}
          />
          <FieldError
            id="link-url-error"
            className="text-xs"
            errors={[error ? { message: error } : undefined]}
          />
        </Field>

        <DialogFooter className="mt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Apply</Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function LinkDialog({
  editor,
  open,
  onOpenChange,
}: Readonly<LinkDialogProps>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        finalFocus={() => document.getElementById("editor-link-button")}
      >
        {open && (
          <LinkDialogBody editor={editor} onClose={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
