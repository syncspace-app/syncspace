import type { Metadata } from "next";
import { SignOutButton } from "@/components/auth/sign-out-button";

export const metadata: Metadata = {
  title: "Settings · SyncSpace",
  description: "Manage your SyncSpace workspace settings.",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      <h1 className="text-2xl leading-8 font-semibold tracking-tight text-foreground">
        Settings
      </h1>
      <div className="mt-6">
        <SignOutButton />
      </div>
    </div>
  );
}
