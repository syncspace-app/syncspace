import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { WorkspaceGuard } from "@/components/auth/workspace-guard";
import { SkipLink } from "@/components/layout/skip-link";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { authKeys } from "@/features/auth/auth-keys";
import { getServerSession } from "@/lib/api/server-session";
import { makeQueryClient } from "@/lib/query-client";

export default async function ProtectedLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const requestHeaders = await headers();
  const currentPath = requestHeaders.get("x-pathname") ?? "/dashboard";
  const session = await getServerSession();

  if (session === null) {
    redirect(`/login?redirect=${encodeURIComponent(currentPath)}`);
  }

  const queryClient = makeQueryClient();
  queryClient.setQueryData(authKeys.session, session);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <WorkspaceGuard>
        <SkipLink />
        <WorkspaceShell>{children}</WorkspaceShell>
      </WorkspaceGuard>
    </HydrationBoundary>
  );
}
