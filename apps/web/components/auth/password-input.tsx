"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type"> & {
  id: string;
};

export function PasswordInput({
  id,
  className,
  disabled,
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        id={id}
        type={isVisible ? "text" : "password"}
        disabled={disabled}
        className={cn("h-11 pe-12 lg:h-9", className)}
        {...props}
      />
      <button
        type="button"
        aria-label="Show password"
        aria-pressed={isVisible}
        aria-controls={id}
        disabled={disabled}
        onClick={() => {
          setIsVisible((visible) => !visible);
        }}
        className={cn(
          "absolute end-0.5 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-md",
          "text-muted-foreground transition-colors hover:text-foreground",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "disabled:pointer-events-none disabled:opacity-50 lg:size-8",
        )}
      >
        {isVisible ? (
          <EyeOff className="size-4" aria-hidden="true" />
        ) : (
          <Eye className="size-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
