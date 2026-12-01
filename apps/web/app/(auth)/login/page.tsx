import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in · SyncSpace",
  description: "Sign in to your SyncSpace workspace.",
};

export default function LoginPage() {
  return (
    <AuthPanel title="Welcome back" description="Sign in to your workspace.">
      <SignInForm />
    </AuthPanel>
  );
}
