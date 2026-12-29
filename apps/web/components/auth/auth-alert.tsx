import { LoaderCircle, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

type AuthAlertProps = {
  tone: "error" | "info";
  children: ReactNode;
  className?: string;
};

export function AuthAlert({ tone, children, className }: AuthAlertProps) {
  return (
    <Alert
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "border-transparent px-3 py-2.5",
        tone === "error"
          ? "bg-error-bg text-error-text"
          : "bg-accent text-accent-foreground",
        className,
      )}
    >
      {tone === "error" ? (
        <TriangleAlert aria-hidden="true" />
      ) : (
        <LoaderCircle
          className="animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      <AlertDescription className="text-sm leading-5 text-inherit">
        {children}
      </AlertDescription>
    </Alert>
  );
}
