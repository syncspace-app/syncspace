"use client";

import { Logo } from "@/components/logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSession } from "@/features/auth/auth-queries";
import { SignOutButton } from "./sign-out-button";

export function DashboardPlaceholder() {
  const { data: user } = useSession();

  if (user === null || user === undefined) {
    return null;
  }

  return (
    <>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Logo />
          <SignOutButton />
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-5xl flex-1 items-start px-5 py-10 outline-none sm:px-8"
      >
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>
              <h1 className="text-2xl font-semibold tracking-tight">
                Welcome to SyncSpace
              </h1>
            </CardTitle>
            <CardDescription>
              You are signed in. Your documents will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="font-medium text-muted-foreground">Name</dt>
                <dd className="mt-0.5">{user.name}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Email</dt>
                <dd className="mt-0.5">{user.email}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
