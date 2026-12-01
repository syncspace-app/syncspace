import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthHeader() {
  return (
    <header className="mx-auto flex w-full max-w-336 items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link
        href="/"
        aria-label="SyncSpace home"
        className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:min-h-0"
      >
        <Logo wordmarkClassName="hidden min-[375px]:inline" />
      </Link>

      <ThemeToggle
        labelClassName="hidden sm:inline"
        className="gap-0.5 p-0.5 sm:gap-1 sm:p-1"
        buttonClassName="h-11 min-w-11 px-2.5 lg:h-8 lg:min-w-0"
      />
    </header>
  );
}
