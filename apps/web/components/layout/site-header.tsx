import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";
import { navLinks } from "./nav-links";

export function SiteHeader() {
  return (
    <header className="relative border-b border-border">
      <div className="mx-auto flex h-16 w-full max-w-336 items-center justify-between px-4 sm:px-6 lg:h-22 lg:px-8">
        <Link
          href="/"
          aria-label="SyncSpace home"
          className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo />
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          <nav aria-label="Main" className="flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/login"
              className="rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Sign in
            </Link>
          </nav>
          <ThemeToggle />
          <Link
            href="/register"
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
          >
            Get started
          </Link>
        </div>

        <MobileNav />
      </div>
    </header>
  );
}
