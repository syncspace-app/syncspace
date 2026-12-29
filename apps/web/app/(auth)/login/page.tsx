import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { SignInForm } from "@/components/auth/sign-in-form";
import { safeRedirect } from "@/features/auth/redirect";

export const metadata: Metadata = {
  title: "Sign in · SyncSpace",
  description: "Sign in to your SyncSpace workspace.",
};

type LoginPageProps = {
  searchParams: Promise<{ redirect?: string | string[] | undefined }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = safeRedirect(
    typeof params.redirect === "string" ? params.redirect : undefined,
  );

  return (
    <AuthPanel title="Welcome back" description="Sign in to your workspace.">
      <SignInForm redirectTo={redirectTo} />
    </AuthPanel>
  );
}
