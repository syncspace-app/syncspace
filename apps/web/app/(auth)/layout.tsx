import type { ReactNode } from "react";
import { AuthHeader } from "@/components/auth/auth-header";
import { SkipLink } from "@/components/layout/skip-link";

export default function AuthLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <AuthHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 items-start justify-center px-5 pt-8 pb-16 outline-none sm:px-8 lg:pt-14"
      >
        {children}
      </main>
    </div>
  );
}
