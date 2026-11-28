"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ORIGINAL_CV, TAILORED_CV, KEYWORDS, DEMO_SCORES } from "@/lib/mock-data";
import { CVData } from "@/types";

function CVCard({ cv, variant }: { cv: CVData; variant: "original" | "tailored" }) {
  const tailored = variant === "tailored";
  return (
    <article className="h-full rounded-xl border bg-card p-6">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">
          {tailored ? "Tailored for Ledgerly" : "Original CV"}
        </p>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${
            tailored
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {tailored ? DEMO_SCORES.after : DEMO_SCORES.before}% match
        </span>
      </div>

      <h3 className="text-lg font-semibold">{cv.name}</h3>
      <p className="text-xs text-muted-foreground">{cv.contact}</p>

      <p className={`mt-4 text-sm leading-relaxed ${tailored ? "rounded-lg bg-emerald-500/[0.07] p-3" : "text-muted-foreground"}`}>
        {cv.summary}
      </p>

      <p className="mb-2 mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">Experience</p>
      {cv.experience.map((exp) => (
        <div key={exp.company} className="mb-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold">{exp.company}</span>
            <span className="text-xs text-muted-foreground">{exp.dateRange}</span>
          </div>
          <p className="text-xs text-muted-foreground">{exp.title}</p>
          <ul className="mt-1.5 space-y-1">
            {exp.bullets.map((b) => (
              <li
                key={b.text}
                className={`text-sm ${b.enhanced ? "rounded bg-emerald-500/[0.07] px-2 py-1" : "px-2 py-0.5 text-muted-foreground"}`}
              >
                {b.text}
                {b.enhanced && (
                  <span className="ml-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">Reworded</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="mb-2 mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">Skills</p>
      <ul className="flex flex-wrap gap-1.5">
        {cv.skills.map((s) => (
          <li
            key={s.name}
            className={`rounded-md px-2 py-0.5 text-xs ${
              s.status === "matched"
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : s.status === "added"
                  ? "border border-dashed border-blue-500/50 text-blue-700 dark:text-blue-400"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {s.name}
          </li>
        ))}
      </ul>
    </article>
  );
}

export function CVDemo() {
  const missing = KEYWORDS.filter((k) => !k.found);
  return (
    <section id="example" aria-labelledby="example-heading" className="border-t bg-muted/30 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Example</p>
        <h2 id="example-heading" className="mt-2 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
          The same experience, written for the job.
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Every change rewords or reorders something already on the CV. No new numbers,
          tools or achievements. Skills are only added when an existing bullet backs them up.
        </p>

        <div className="mt-10 hidden gap-6 md:grid md:grid-cols-2">
          <CVCard cv={ORIGINAL_CV} variant="original" />
          <CVCard cv={TAILORED_CV} variant="tailored" />
        </div>

        <div className="mt-8 md:hidden">
          <Tabs defaultValue="tailored">
            <TabsList>
              <TabsTrigger value="original">Original</TabsTrigger>
              <TabsTrigger value="tailored">Tailored</TabsTrigger>
            </TabsList>
            <TabsContent value="original"><CVCard cv={ORIGINAL_CV} variant="original" /></TabsContent>
            <TabsContent value="tailored"><CVCard cv={TAILORED_CV} variant="tailored" /></TabsContent>
          </Tabs>
        </div>

        <div className="mt-6 rounded-xl border bg-card p-5">
          <p className="text-sm font-medium">Asked for in the job, not found in the CV</p>
          <p className="mt-1 text-sm text-muted-foreground">
            ApplyKit won&apos;t write these in for you. If you do have this experience, add it to your base CV and tailor again.
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {missing.map((k) => (
              <li key={k.text} className="rounded-md border border-dashed px-2 py-0.5 text-xs text-muted-foreground">
                {k.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
