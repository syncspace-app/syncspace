"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import FocusLock from "react-focus-lock";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { navLinks } from "./nav-links";

const linkClassName =
  "block rounded-md px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <FocusLock
        disabled={!open}
        returnFocus
        lockProps={
          open
            ? {
                role: "dialog",
                "aria-modal": true,
                "aria-label": "Menu",
              }
            : undefined
        }
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-11"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>

        {open ? (
          <>
            <button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setOpen(false)}
              className="fixed inset-x-0 top-16 bottom-0 z-30 cursor-default bg-overlay"
            />
            <nav
              id="mobile-nav"
              aria-label="Mobile"
              className="absolute inset-x-0 top-full z-40 border-b border-border bg-background px-4 pt-2 pb-6 shadow-lg sm:px-6"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={linkClassName}
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-3 border-t border-border pt-4">
                <ThemeToggle className="w-full" buttonClassName="h-11 flex-1" />
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className={cn("mt-3", linkClassName)}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "mt-2 h-11 w-full",
                  )}
                >
                  Get started
                </Link>
              </div>
            </nav>
          </>
        ) : null}
      </FocusLock>
    </div>
  );
}
