import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CtaBand() {
  return (
    <section className="mx-auto w-full max-w-336 px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
      <div className="rounded-xl bg-accent px-6 py-14 text-center sm:py-16 lg:py-20">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
          Start writing. We’ll keep it in sync.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          Create an account and open your first document in under a minute.
        </p>
        <Link
          href="/register"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-7 h-11 px-5 text-sm",
          )}
        >
          Get started
        </Link>
      </div>
    </section>
  );
}
