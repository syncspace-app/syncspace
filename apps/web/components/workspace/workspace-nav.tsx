"use client";

import {
  FileText,
  SlidersHorizontal,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getActiveWorkspaceView,
  type WorkspaceView,
} from "@/features/workspace/navigation";
import { cn } from "@/lib/utils";

type WorkspaceNavItem = {
  view: WorkspaceView;
  href: string;
  label: string;
  mobileLabel: string;
  icon: LucideIcon;
};

const workspaceNavItems: readonly WorkspaceNavItem[] = [
  {
    view: "documents",
    href: "/dashboard",
    label: "Documents",
    mobileLabel: "Docs",
    icon: FileText,
  },
  {
    view: "shared",
    href: "/dashboard?scope=shared",
    label: "Shared with me",
    mobileLabel: "Shared",
    icon: Users,
  },
  {
    view: "settings",
    href: "/settings",
    label: "Settings",
    mobileLabel: "Settings",
    icon: SlidersHorizontal,
  },
];

function useActiveView(): WorkspaceView {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return getActiveWorkspaceView(pathname, searchParams.get("scope"));
}

export function WorkspaceSidebarNav() {
  const activeView = useActiveView();

  return (
    <nav
      aria-label="Primary"
      className="flex flex-col items-center gap-1 px-3.5 pt-1 lg:items-stretch lg:px-3"
    >
      <TooltipProvider delay={400}>
        {workspaceNavItems.map((item) => {
          const active = item.view === activeView;
          const Icon = item.icon;

          return (
            <Tooltip key={item.view}>
              <TooltipTrigger
                render={
                  <Link
                    href={item.href}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center gap-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:h-9 lg:w-full lg:justify-start lg:px-3",
                      active
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  />
                }
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline">{item.label}</span>
              </TooltipTrigger>
              <TooltipContent side="right" className="lg:hidden">
                {item.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </TooltipProvider>
    </nav>
  );
}

export function WorkspaceBottomNav() {
  const activeView = useActiveView();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card sm:hidden"
    >
      <ul className="grid grid-cols-3">
        {workspaceNavItems.map((item) => {
          const active = item.view === activeView;
          const Icon = item.icon;

          return (
            <li key={item.view}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span>{item.mobileLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
