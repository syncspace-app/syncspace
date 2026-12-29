import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { WorkspaceBottomNav, WorkspaceSidebarNav } from "./workspace-nav";
import { WorkspaceUserFooter } from "./workspace-user-footer";

export function WorkspaceShell({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh bg-background">
      <div className="sticky top-0 hidden h-dvh w-18 shrink-0 flex-col border-e border-sidebar-border bg-sidebar sm:flex lg:w-60">
        <header className="flex h-16 shrink-0 items-center justify-center px-4 lg:justify-start">
          <Link
            href="/dashboard"
            aria-label="SyncSpace dashboard"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-0 lg:min-w-0 lg:justify-start"
          >
            <Logo wordmarkClassName="hidden lg:inline" />
          </Link>
        </header>
        <WorkspaceSidebarNav />
        <WorkspaceUserFooter />
      </div>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col pb-20 outline-none sm:pb-0"
      >
        {children}
      </main>

      <WorkspaceBottomNav />
    </div>
  );
}
