import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  wordmarkClassName?: string;
};

export function Logo({ className, wordmarkClassName }: Readonly<LogoProps>) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-primary">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-7 text-primary"
          aria-hidden="true"
        >
          <rect
            x="11"
            y="3.5"
            width="9.5"
            height="13"
            rx="2"
            fill="white"
            fillOpacity="0.7"
          />
          <rect x="5" y="5" width="14" height="16" rx="2.4" fill="white" />
          <path
            d="m8 12.7 2.7 2.7 4.8-5.2"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "text-[21px] leading-none font-semibold tracking-tight",
          wordmarkClassName,
        )}
      >
        Sync<span className="text-primary">Space</span>
      </span>
    </span>
  );
}
