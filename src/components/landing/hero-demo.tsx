"use client";

import { useState } from "react";
import { ArrowLeft, Check, Minus } from "lucide-react";
import { SAMPLE_JOB_DESCRIPTION, DEMO_RESULTS, DEMO_SCORES, KEYWORDS } from "@/lib/mock-data";
import { MatchScoreRing } from "./match-score-ring";

// A worked example, not a live call: the copy says so.
export function HeroDemo() {
  const [view, setView] = useState<"job" | "result">("job");
  const missing = KEYWORDS.filter((k) => !k.found);

  return (
    <div className="rounded-2xl border bg-card shadow-sm shadow-black/5 dark:shadow-none">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <p className="text-sm font-medium">
          {view === "job" ? "Example job description" : "Example result"}
        </p>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Sample data</span>
      </div>

      {view === "job" ? (
        <div className="p-5">
          <pre className="whitespace-pre-wrap rounded-lg bg-muted/60 p-4 font-sans text-sm leading-relaxed text-muted-foreground">
            {SAMPLE_JOB_DESCRIPTION}
          </pre>
          <button
            type="button"
            onClick={() => setView("result")}
            className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Show the tailored CV
          </button>
        </div>
      ) : (
        <div className="p-5" aria-live="polite">
          <div className="flex items-center gap-4">
            <MatchScoreRing score={DEMO_SCORES.after} size={84} strokeWidth={7} />
            <div>
              <p className="text-sm text-muted-foreground">Match score</p>
              <p className="text-lg font-semibold tabular-nums">
                {DEMO_SCORES.before}% <span className="text-muted-foreground">to</span>{" "}
                <span className="text-emerald-600 dark:text-emerald-400">{DEMO_SCORES.after}%</span>
              </p>
            </div>
          </div>

          <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">What changed</p>
          <ul className="mt-2 space-y-1.5">
            {DEMO_RESULTS.changes.map((c) => (
              <li key={c} className="flex gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                {c}
              </li>
            ))}
          </ul>

          <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Not in the CV, so not added
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {missing.map((k) => (
              <li key={k.text} className="inline-flex items-center gap-1 rounded-md border border-dashed px-2 py-0.5 text-xs text-muted-foreground">
                <Minus className="size-3" />
                {k.text}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm">
            <button
              type="button"
              onClick={() => setView("job")}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Back to the job
            </button>
            <a href="#example" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Full before and after
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
