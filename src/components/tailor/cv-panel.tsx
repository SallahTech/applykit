"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { ParsedCVData } from "@/lib/ai/provider";
import { Textarea } from "@/components/ui/textarea";

interface CVPanelProps {
  variant: "original" | "tailored";
  cvData: ParsedCVData;
  matchScore: number;
  matchLabel: string;
  changes?: string[];
  keywords?: { found: string[]; missing: string[] };
  enhancedBullets?: string[];
  skillStatuses?: Array<{ name: string; status: "matched" | "added" | "default" }>;
  /** Tailored side only: edit summary, bullets and skills in place. */
  editing?: boolean;
  onChange?: (cv: ParsedCVData) => void;
}

const sectionLabel = "text-xs font-medium uppercase tracking-wide text-muted-foreground";
const fieldClass =
  "min-h-0 resize-none bg-background border-border text-sm leading-relaxed focus:border-blue-500/60 [field-sizing:content]";

export function CVPanel({
  variant,
  cvData,
  matchScore,
  matchLabel,
  changes,
  keywords,
  enhancedBullets,
  skillStatuses,
  editing = false,
  onChange,
}: CVPanelProps) {
  const [newSkill, setNewSkill] = useState("");
  const tailored = variant === "tailored";
  const canEdit = tailored && editing && !!onChange;

  const getSkillStatus = (name: string) =>
    skillStatuses?.find((s) => s.name === name)?.status ?? "default";

  const update = (patch: Partial<ParsedCVData>) => onChange?.({ ...cvData, ...patch });
  const updateBullets = (expIndex: number, bullets: string[]) =>
    update({
      experience: cvData.experience.map((exp, i) => (i === expIndex ? { ...exp, bullets } : exp)),
    });

  const addSkill = () => {
    const skill = newSkill.trim();
    if (!skill || cvData.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) return;
    update({ skills: [...cvData.skills, skill] });
    setNewSkill("");
  };

  const contactLine = [cvData.contact.email, cvData.contact.location, cvData.contact.linkedin]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="h-full overflow-y-auto p-6">
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center justify-between">
          <span className={`text-sm font-medium ${tailored ? "text-foreground" : "text-muted-foreground"}`}>
            {tailored ? (canEdit ? "Tailored · editing" : "Tailored") : "Original CV"}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${
              tailored
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {matchScore}% · {matchLabel}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full ${tailored ? "bg-emerald-500" : "bg-muted-foreground/40"}`}
            style={{ width: `${matchScore}%` }}
          />
        </div>
      </div>

      {/* What changed */}
      {changes && changes.length > 0 && (
        <div className="mb-5 rounded-lg border bg-muted/40 p-4">
          <p className="text-sm font-medium">What changed</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {changes.map((change, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden="true">·</span>
                {change}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Name and contact */}
      <h3 className="text-xl font-bold text-foreground">{cvData.contact.name}</h3>
      <p className="mb-4 text-xs text-muted-foreground">{contactLine}</p>

      {/* Summary */}
      <p className={`${sectionLabel} mb-2`}>Summary</p>
      {canEdit ? (
        <Textarea
          value={cvData.summary}
          onChange={(e) => update({ summary: e.target.value })}
          className={fieldClass}
          aria-label="Summary"
        />
      ) : (
        <p
          className={`rounded-lg p-3 text-sm leading-relaxed ${
            tailored ? "bg-emerald-500/[0.07] text-foreground/90" : "bg-muted/50 text-muted-foreground"
          }`}
        >
          {cvData.summary}
        </p>
      )}

      {/* Experience */}
      <p className={`${sectionLabel} mb-3 mt-6`}>Experience</p>
      {cvData.experience.map((exp, i) => (
        <div key={i} className="mb-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">{exp.company}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {exp.start_date} - {exp.end_date}
            </span>
          </div>
          <p className="mb-2 text-xs text-muted-foreground">{exp.title}</p>

          {canEdit ? (
            <div className="space-y-2">
              {exp.bullets.map((bullet, j) => (
                <div key={j} className="flex items-start gap-1.5">
                  <Textarea
                    value={bullet}
                    onChange={(e) =>
                      updateBullets(i, exp.bullets.map((b, k) => (k === j ? e.target.value : b)))
                    }
                    className={fieldClass}
                    aria-label={`${exp.company} bullet ${j + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => updateBullets(i, exp.bullets.filter((_, k) => k !== j))}
                    className="mt-1.5 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label={`Remove ${exp.company} bullet ${j + 1}`}
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => updateBullets(i, [...exp.bullets, ""])}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              >
                <Plus className="size-4" /> Add bullet
              </button>
            </div>
          ) : (
            exp.bullets.map((bullet, j) => {
              const enhanced = tailored && enhancedBullets?.includes(bullet);
              return (
                <p
                  key={j}
                  className={`mb-1 rounded px-2 py-1 text-sm ${
                    enhanced ? "bg-emerald-500/[0.07] text-foreground/90" : "text-muted-foreground"
                  }`}
                >
                  {bullet}
                  {enhanced && (
                    <span className="ml-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Reworded
                    </span>
                  )}
                </p>
              );
            })
          )}
        </div>
      ))}

      {/* Skills */}
      <p className={`${sectionLabel} mb-3 mt-6`}>Skills</p>
      <ul className="flex flex-wrap gap-1.5">
        {cvData.skills.map((skill, i) => {
          const status = getSkillStatus(skill);
          const tone =
            status === "matched"
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : status === "added"
                ? "border border-dashed border-blue-500/50 text-blue-700 dark:text-blue-400"
                : "bg-muted text-muted-foreground";
          return (
            <li key={i} className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs ${tone}`}>
              {skill}
              {canEdit && (
                <button
                  type="button"
                  onClick={() => update({ skills: cvData.skills.filter((_, k) => k !== i) })}
                  className="-mr-1 rounded hover:bg-foreground/10"
                  aria-label={`Remove skill ${skill}`}
                >
                  <X className="size-3" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {canEdit && (
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addSkill();
          }}
        >
          <input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Add a skill you have"
            className="h-8 flex-1 rounded-md border bg-background px-2 text-sm outline-none focus:border-blue-500/60"
            aria-label="New skill"
          />
          <button type="submit" className="rounded-md border px-3 text-sm hover:bg-muted">
            Add
          </button>
        </form>
      )}

      {/* Keyword coverage */}
      {keywords && (
        <div className="mt-6">
          <p className={`${sectionLabel} mb-2`}>Keywords from the job</p>
          <ul className="flex flex-wrap gap-1.5">
            {keywords.found.map((text, i) => (
              <li
                key={`found-${i}`}
                className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-400"
              >
                {text}
              </li>
            ))}
          </ul>
          {keywords.missing.length > 0 && (
            <>
              <p className="mt-4 text-sm text-muted-foreground">
                Not in your CV, so not added. Add them only if they&apos;re true for you.
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {keywords.missing.map((text, i) => (
                  <li
                    key={`missing-${i}`}
                    className="rounded-md border border-dashed px-2 py-0.5 text-xs text-muted-foreground"
                  >
                    {text}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
