"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSession } from "@/features/auth/auth-queries";
import { getInitials } from "@/lib/initials";

export function WorkspaceUserFooter() {
  const { data: user } = useSession();

  if (user === null || user === undefined) {
    return null;
  }

  return (
    <div className="mt-auto flex min-w-0 items-center justify-center gap-2.5 px-3.5 py-4 lg:justify-start lg:px-4">
      <Avatar size="sm" className="size-7" aria-hidden="true">
        <AvatarFallback className="text-foreground">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-sm font-medium text-foreground max-lg:sr-only">
        {user.name}
      </span>
    </div>
  );
}
