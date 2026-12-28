"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { subscribeToSignedOut } from "@/features/auth/auth-channel";
import { authKeys } from "@/features/auth/auth-keys";
import { useSession } from "@/features/auth/auth-queries";

export function WorkspaceGuard({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { data: user } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    return subscribeToSignedOut(() => {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });
      queryClient.setQueryData(authKeys.session, null);
    });
  }, [queryClient]);

  useEffect(() => {
    if (user !== null) {
      return;
    }

    const currentPath = `${window.location.pathname}${window.location.search}`;
    router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
    router.refresh();
  }, [user, router]);

  if (user === null || user === undefined) {
    return null;
  }

  return <>{children}</>;
}
