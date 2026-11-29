import { Check, UserPlus, WifiOff, type LucideIcon } from "lucide-react";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const features: Feature[] = [
  {
    icon: WifiOff,
    title: "Works offline",
    description:
      "Keep writing without a connection. Changes stay on your device and sync when you are back.",
  },
  {
    icon: UserPlus,
    title: "Real-time collaboration",
    description:
      "Edit together with live cursors and presence, without overwriting each other.",
  },
  {
    icon: Check,
    title: "Honest save status",
    description:
      "See whether work is saved locally, syncing, or confirmed on the server.",
  },
];

export function Features() {
  return (
    <section
      id="features"
      tabIndex={-1}
      aria-labelledby="features-heading"
      className="scroll-mt-24 py-14 outline-none lg:py-20"
    >
      <div className="mx-auto w-full max-w-336 px-4 sm:px-6 lg:px-8">
        <h2
          id="features-heading"
          className="mx-auto max-w-2xl text-center text-[26px] leading-8 font-semibold tracking-tight sm:text-3xl sm:leading-9 lg:text-4xl lg:leading-10"
        >
          Built for work that doesn’t wait
        </h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:mt-12 lg:grid-cols-3 lg:gap-8">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-xl border border-border bg-card p-6 lg:min-h-64 lg:p-7"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
