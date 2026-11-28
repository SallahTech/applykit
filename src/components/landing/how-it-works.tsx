const steps = [
  {
    title: "Paste the job",
    description: "Drop in a job link or the description. ApplyKit pulls out the company, role, location and requirements.",
  },
  {
    title: "Tailor your CV",
    description: "Your summary, bullets and skills are rewritten in the job's language, using only what's already on your CV.",
  },
  {
    title: "Track the application",
    description: "It lands on your board as Saved. Move it through Applied, Interview and Offer, and set a reminder to follow up.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="border-t px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">How it works</p>
        <h2 id="how-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          From job post to tracked application.
        </h2>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="bg-background p-6">
              <span className="flex size-7 items-center justify-center rounded-full border text-xs font-semibold tabular-nums text-muted-foreground">
                {i + 1}
              </span>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
