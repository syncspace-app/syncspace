"use client";

import { Collaboration } from "@tiptap/extension-collaboration";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { ChevronLeft, Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { createLocalDocument } from "@/features/document-sync/local-document";
import { isAllowedLinkHref } from "@/features/document-sync/link-schemes";
import { sanitizePastedHtml } from "@/features/document-sync/paste-sanitization";
import { cn } from "@/lib/utils";
import { EditorToolbar } from "./editor-toolbar";
import { LinkDialog } from "./link-dialog";

const DEFAULT_TITLE = "Untitled document";

type EditorShellProps = {
  documentId: string;
  editable?: boolean;
};

export function EditorShell({
  documentId,
  editable = true,
}: Readonly<EditorShellProps>) {
  const router = useRouter();
  const [yDoc] = useState(() => createLocalDocument(documentId));
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          undoRedo: false,
          link: {
            openOnClick: false,
            autolink: true,
            linkOnPaste: true,
            HTMLAttributes: {
              rel: "noopener noreferrer",
              target: "_blank",
            },
            isAllowedUri: (url) => isAllowedLinkHref(url),
          },
        }),
        Collaboration.configure({ document: yDoc }),
      ],
      editorProps: {
        attributes: {
          class: "tiptap",
          role: "textbox",
          "aria-label": "Document content",
          "aria-multiline": "true",
        },
        transformPastedHTML: sanitizePastedHtml,
      },
      editable,
      immediatelyRender: false,
      onDestroy: () => {
        yDoc.destroy();
      },
    },
    [yDoc],
  );

  useEffect(() => {
    editor?.setEditable(editable);
  }, [editable, editor]);

  const displayTitle = title.trim() || DEFAULT_TITLE;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card px-2 sm:px-4">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Go back"
          onClick={() => router.back()}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <span className="truncate text-sm font-medium text-foreground">
          {displayTitle}
        </span>
      </header>

      {!editable && (
        <div className="flex items-center gap-2 border-b border-border bg-accent px-4 py-2 text-sm text-accent-foreground">
          <Eye className="size-4 shrink-0" aria-hidden="true" />
          <span>You have view access. Ask the owner for edit access.</span>
        </div>
      )}

      {editable && editor && (
        <EditorToolbar
          editor={editor}
          onLinkClick={() => setLinkDialogOpen(true)}
        />
      )}

      <div className="flex flex-1 flex-col">
        <div
          className={cn(
            "mx-auto w-full max-w-180 px-4 pt-6 pb-24",
            "sm:mt-8 sm:mb-10 sm:min-h-[60dvh] sm:rounded-xl sm:border sm:border-border sm:bg-card sm:px-8 sm:py-10 sm:pb-10",
            "lg:px-12",
          )}
        >
          {editable ? (
            <input
              type="text"
              aria-label="Document title"
              value={title}
              maxLength={255}
              placeholder={DEFAULT_TITLE}
              onChange={(event) => setTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  editor?.commands.focus("end");
                }
              }}
              className="w-full border-0 bg-transparent p-0 text-[28px] leading-9 font-bold tracking-tight text-foreground outline-none placeholder:text-muted-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-4xl sm:leading-11"
            />
          ) : (
            <h1 className="text-[28px] leading-9 font-bold tracking-tight text-foreground sm:text-4xl sm:leading-11">
              {displayTitle}
            </h1>
          )}

          <EditorContent editor={editor} className="mt-4" />
        </div>
      </div>

      {editable && editor && (
        <LinkDialog
          editor={editor}
          open={linkDialogOpen}
          onOpenChange={setLinkDialogOpen}
        />
      )}
    </div>
  );
}
