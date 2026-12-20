import type { Metadata } from "next";
import { SkipLink } from "@/components/layout/skip-link";
import { EditorClient } from "./editor-client";

export const metadata: Metadata = {
  title: "Document · SyncSpace",
};

export default async function DocumentPage(
  props: PageProps<"/documents/[documentId]">,
) {
  const { documentId } = await props.params;

  return (
    <>
      <SkipLink />
      <main id="main-content" tabIndex={-1} className="min-h-dvh outline-none">
        <EditorClient documentId={documentId} />
      </main>
    </>
  );
}
