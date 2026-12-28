"use client";

import { SkipLink } from "@/components/layout/skip-link";
import { Button } from "@/components/ui/button";

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-md flex-1 flex-col items-start justify-center gap-4 px-5 py-16 outline-none"
      >
        <h1 className="text-2xl font-semibold tracking-tight">
          {"We couldn't load your workspace"}
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          We could not reach SyncSpace. Check your connection and try again.
        </p>
        <Button type="button" className="h-11 lg:h-9" onClick={reset}>
          Try again
        </Button>
      </main>
    </div>
  );
}
