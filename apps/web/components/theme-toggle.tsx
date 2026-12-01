"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const options = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
] as const;

type ThemeToggleProps = {
  className?: string;
  buttonClassName?: string;
  labelClassName?: string;
};

export function ThemeToggle({
  className,
  buttonClassName,
  labelClassName,
}: Readonly<ThemeToggleProps>) {
  const { theme, setTheme } = useTheme();
  // True only after hydration, so the server and first client render match.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return (
    <div
      role="group"
      aria-label="Theme"
      className={cn(
        "inline-flex gap-1 rounded-lg border border-border bg-card p-1",
        className,
      )}
    >
      {options.map(({ value, label, Icon }) => {
        const active = mounted && theme === value;
        return (
          <Button
            key={value}
            type="button"
            variant="ghost"
            size="sm"
            aria-label={label}
            aria-pressed={active}
            onClick={() => setTheme(value)}
            className={cn(
              "px-2.5 text-muted-foreground",
              active &&
                "border-border bg-accent text-accent-foreground hover:bg-accent",
              buttonClassName,
            )}
          >
            <Icon aria-hidden="true" />
            <span className={labelClassName}>{label}</span>
          </Button>
        );
      })}
    </div>
  );
}
