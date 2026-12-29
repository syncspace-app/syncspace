"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/features/auth/auth-queries";
import { cn } from "@/lib/utils";

type SignOutButtonProps = {
  className?: string;
};

export function SignOutButton({ className }: SignOutButtonProps) {
  const signOut = useSignOut();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={signOut.isPending}
      aria-busy={signOut.isPending || undefined}
      onClick={() => {
        signOut.mutate(undefined, {
          onError: () => {
            toast.error(
              "We couldn't sign you out. Check your connection and try again.",
            );
          },
        });
      }}
      className={cn("h-11 lg:h-9", className)}
    >
      {signOut.isPending ? (
        <>
          <LoaderCircle
            className="animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Signing out…
        </>
      ) : (
        <>
          <LogOut aria-hidden="true" />
          Sign out
        </>
      )}
    </Button>
  );
}
