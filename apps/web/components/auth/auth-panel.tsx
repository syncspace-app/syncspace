import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

type AuthPanelProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthPanel({
  title,
  description,
  children,
}: Readonly<AuthPanelProps>) {
  return (
    <Card className="w-full max-w-sm gap-0 overflow-visible rounded-xl border-0 bg-transparent px-0 py-0 ring-0 sm:border sm:border-border sm:bg-card sm:px-8 sm:py-8">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm leading-5 text-muted-foreground">
        {description}
      </p>
      <div className="mt-6">{children}</div>
    </Card>
  );
}
