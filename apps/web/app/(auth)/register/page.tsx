import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account · SyncSpace",
  description: "Create your SyncSpace account and start collaborating.",
};

export default function RegisterPage() {
  return (
    <AuthPanel
      title="Create your account"
      description="Start collaborating in minutes."
    >
      <RegisterForm />
    </AuthPanel>
  );
}
