import Link from "next/link";
import { ArrowRight, Check, RefreshCw } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-336 gap-12 px-4 pt-8 pb-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:pt-16 lg:pb-20">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Offline-first collaboration
        </span>

        <h1 className="mt-5 text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl xl:text-6xl">
          Your workspace.
          <br />
          Always in sync.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          Write and collaborate on documents together, even when your connection
          drops. SyncSpace keeps your work safe and tells you exactly where it
          stands.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/register"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 gap-2 px-5 text-sm",
            )}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
            Get started
          </Link>
          <a
            href="#how-it-works"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 bg-card px-5 text-sm dark:bg-secondary",
            )}
          >
            See how it works
          </a>
        </div>
      </div>

      <HeroPreview />
    </section>
  );
}

function HeroPreview() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-155 justify-self-center rounded-xl border border-border bg-card lg:justify-self-end"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
        <span className="text-sm font-medium">Product roadmap</span>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-1.5">
            <span className="flex size-6 items-center justify-center rounded-full bg-collab-1 text-[10px] font-semibold text-collab-text ring-2 ring-card">
              AG
            </span>
            <span className="flex size-6 items-center justify-center rounded-full bg-collab-2 text-[10px] font-semibold text-collab-text ring-2 ring-card">
              RK
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-1 text-[11px] font-medium text-success">
            <Check className="size-3" aria-hidden="true" />
            Saved
          </span>
        </div>
      </div>

      <div className="px-5 pt-5 pb-6">
        <p className="text-2xl font-semibold tracking-tight">Product roadmap</p>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
          Our goal for Q1 is reliable offline editing.{" "}
          <span className="relative ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-collab-6">
            <span className="absolute -top-5 left-0 rounded bg-collab-6 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-collab-text">
              Riya
            </span>
          </span>{" "}
          Everything else follows.
        </p>

        <div className="mt-5 space-y-2.5">
          <div className="h-2.5 w-full rounded-full bg-muted" />
          <div className="h-2.5 w-3/4 rounded-full bg-muted" />
        </div>
      </div>
    </div>
  );
}
