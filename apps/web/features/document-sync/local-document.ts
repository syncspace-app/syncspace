import * as Y from "yjs";

/**
 * Creates the in-memory Y.Doc for the editor. No provider or persistence is
 * attached yet; y-indexeddb and Hocuspocus arrive with the sync stories.
 */
export function createLocalDocument(documentId: string): Y.Doc {
  return new Y.Doc({ guid: documentId });
}
