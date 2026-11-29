import Link from "next/link";
import { Logo } from "@/components/logo";

type FooterLink = {
  href: string;
  label: string;
  external?: boolean;
};

const footerColumns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { href: "#features", label: "Features" },
      { href: "#how-it-works", label: "How it works" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "Project",
    links: [
      {
        href: "https://github.com/syncspace-app/syncspace",
        label: "GitHub",
        external: true,
      },
      {
        href: "https://github.com/syncspace-app/syncspace/tree/main/docs",
        label: "Documentation",
        external: true,
      },
    ],
  },
];

const linkClassName =
  "inline-flex min-h-11 min-w-11 items-center rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-0 lg:min-w-0";

function FooterLinkItem({ link }: Readonly<{ link: FooterLink }>) {
  if (link.external) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
      >
        {link.label}
      </a>
    );
  }

  if (link.href.startsWith("#")) {
    return (
      <a href={link.href} className={linkClassName}>
        {link.label}
      </a>
    );
  }

  return (
    <Link href={link.href} className={linkClassName}>
      {link.label}
    </Link>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto w-full max-w-336 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between md:gap-16">
          <div className="max-w-xs">
            <Link
              href="/"
              aria-label="SyncSpace home"
              className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <Logo />
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              Your workspace. Always in sync.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:gap-12 md:max-w-sm md:gap-16"
          >
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h2 className="text-sm font-semibold">{column.title}</h2>
                <ul className="mt-2 space-y-0 lg:mt-4 lg:space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <FooterLinkItem link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <p className="mt-12 text-xs text-muted-foreground">© 2026 SyncSpace</p>
      </div>
    </footer>
  );
}
