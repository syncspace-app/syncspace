const steps = [
  {
    title: "Create",
    description: "Start a document from your dashboard.",
  },
  {
    title: "Share",
    description: "Invite people as editors or viewers.",
  },
  {
    title: "Write anywhere",
    description: "Keep going offline. Everything syncs on reconnect.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      tabIndex={-1}
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 py-14 outline-none lg:py-20"
    >
      <div className="mx-auto w-full max-w-336 px-4 sm:px-6 lg:px-8">
        <h2
          id="how-it-works-heading"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          How it works
        </h2>

        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6 lg:mt-12 lg:gap-12">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {index + 1}
              </span>
              <h3 className="mt-3 text-base font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
