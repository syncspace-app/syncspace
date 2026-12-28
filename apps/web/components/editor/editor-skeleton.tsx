import { Skeleton } from "@/components/ui/skeleton";

export function EditorSkeleton() {
  return (
    <div className="flex min-h-dvh flex-col bg-background" aria-busy="true">
      <span className="sr-only">Loading editor</span>
      <div className="flex h-14 items-center gap-2 border-b border-border bg-card px-4">
        <Skeleton className="size-8 rounded-md" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="hidden h-11 items-center gap-1 border-b border-border bg-card px-3 sm:flex">
        {Array.from({ length: 10 }, (_, index) => (
          <Skeleton key={index} className="size-8 rounded-md" />
        ))}
      </div>
      <div className="mx-auto w-full max-w-180 px-4 pt-6 sm:mt-8">
        <Skeleton className="h-[60dvh] w-full rounded-xl" />
      </div>
    </div>
  );
}
