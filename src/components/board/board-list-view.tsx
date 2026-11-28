"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAppPath } from "@/lib/demo/paths";
import { Bell, Loader2 } from "lucide-react";
import { BOARD_COLUMNS, COLUMN_ACCENTS } from "@/lib/mock-data";
import { activityLabel, followUpState } from "@/lib/dates";
import { CardDetailModal } from "@/components/board/card-detail-modal";
import type { Application } from "@/lib/supabase/db-types";

const followUpTone = {
  overdue: "bg-red-500/10 text-red-700 dark:text-red-400",
  today: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  upcoming: "bg-muted text-muted-foreground",
};

function matchTone(score: number) {
  if (score >= 80) return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  if (score >= 60) return "bg-amber-500/10 text-amber-700 dark:text-amber-400";
  return "bg-red-500/10 text-red-700 dark:text-red-400";
}

export function BoardListView({ onApplicationsChange }: { onApplicationsChange?: (apps: Application[]) => void } = {}) {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Application | null>(null);
  const to = useAppPath();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/applications");
        if (!res.ok) throw new Error();
        const { applications } = await res.json();
        if (!cancelled) setApps(applications);
      } catch {
        if (!cancelled) setError("Failed to load applications");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loading) onApplicationsChange?.(apps);
  }, [apps, loading, onApplicationsChange]);

  const groups = useMemo(
    () =>
      BOARD_COLUMNS.map((col) => ({
        ...col,
        items: apps.filter((a) => a.status === col.id),
      })).filter((g) => g.items.length > 0),
    [apps]
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-blue-600 dark:text-blue-400" />
      </div>
    );
  }

  if (error) {
    return <p className="py-20 text-center text-muted-foreground">{error}</p>;
  }

  if (groups.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="font-medium">No applications yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Add a job to start tracking it.</p>
        <Link
          href={to("/tailor")}
          className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          New application
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      {groups.map((group) => {
        const accent = COLUMN_ACCENTS[group.id];
        return (
          <section key={group.id} className="mb-8" aria-labelledby={`list-${group.id}`}>
            <h2 id={`list-${group.id}`} className="mb-2 flex items-center gap-2 px-1 text-sm font-medium">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ background: accent === "transparent" ? "var(--muted-foreground)" : accent }}
              />
              {group.name}
              <span className="text-xs tabular-nums text-muted-foreground">{group.items.length}</span>
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border bg-card">
              {group.items.map((app) => {
                const followUp = followUpState(app.follow_up_date);
                const meta = [app.location, app.salary_range].filter(Boolean).join(" · ");
                const score = app.match_score ?? 0;
                return (
                  <li key={app.id}>
                    <button
                      type="button"
                      onClick={() => setDetail(app)}
                      className={`grid w-full grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 px-4 py-3 text-left transition-colors hover:bg-muted/50 sm:grid-cols-[auto_1fr_auto_auto] ${
                        group.id === "rejected" ? "opacity-60" : ""
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-8 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground"
                      >
                        {app.company_name.trim().charAt(0).toUpperCase() || "?"}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          {app.company_name}
                          <span className="font-normal text-muted-foreground"> · {app.job_title}</span>
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {[meta, activityLabel(app)].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <span className="col-start-2 flex items-center gap-2 sm:col-start-auto">
                        {followUp && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${followUpTone[followUp.tone]}`}
                          >
                            <Bell className="size-3" aria-hidden="true" />
                            {followUp.label}
                          </span>
                        )}
                      </span>
                      <span className="hidden w-12 text-right sm:block">
                        {score > 0 && (
                          <span className={`rounded px-1.5 py-0.5 text-xs font-medium tabular-nums ${matchTone(score)}`}>
                            {score}%
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {detail && (
        <CardDetailModal
          key={detail.id}
          open={!!detail}
          onOpenChange={(open) => {
            if (!open) setDetail(null);
          }}
          application={detail}
          onUpdated={(updated) => {
            setApps((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
            setDetail(null);
          }}
        />
      )}
    </div>
  );
}
