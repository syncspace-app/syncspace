"use client";

import dynamic from "next/dynamic";
import { EditorSkeleton } from "@/components/editor/editor-skeleton";

const EditorShell = dynamic(
  () =>
    import("@/components/editor/editor-shell").then(
      (module) => module.EditorShell,
    ),
  {
    ssr: false,
    loading: () => <EditorSkeleton />,
  },
);

export function EditorClient({ documentId }: Readonly<{ documentId: string }>) {
  return <EditorShell documentId={documentId} />;
}
