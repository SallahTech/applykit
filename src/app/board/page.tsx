"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { KanbanSquare, List } from "lucide-react";
import { AppNavbar } from "@/components/app-navbar";
import { KanbanBoard } from "@/components/board/kanban-board";
import { BoardListView } from "@/components/board/board-list-view";
import { usePreferences } from "@/components/preferences-provider";
import type { Application, Profile } from "@/lib/supabase/db-types";
import { followUpState } from "@/lib/dates";

export default function BoardPage() {
  const { boardView, setBoardView } = usePreferences();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [apps, setApps] = useState<Application[] | null>(null);
  const handleApps = useCallback((next: Application[]) => setApps(next), []);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/profile");
        if (res.ok) {
          const { profile } = await res.json();
          setProfile(profile);
        }
      } catch {}
    }
    fetchProfile();
  }, []);

  // One line that answers "what should I do today?"
  const summary = useMemo(() => {
    if (!apps) return null;
    const active = apps.filter((a) => !["rejected", "accepted"].includes(a.status));
    const interviewing = active.filter((a) => a.status === "phone-screen" || a.status === "interview").length;
    const offers = active.filter((a) => a.status === "offer").length;
    const due = active.filter((a) => {
      const f = followUpState(a.follow_up_date);
      return f && f.tone !== "upcoming";
    }).length;
    return { active: active.length, interviewing, offers, due };
  }, [apps]);

  return (
    <>
      <AppNavbar />
      <main className="h-dvh flex flex-col overflow-hidden bg-background">
        {/* Board Header */}
        <div className="shrink-0 bg-card border-b border-border px-4 sm:px-6 py-3 pt-[4.5rem]">
          <div className="flex justify-between items-center gap-4">
            <div className="flex items-baseline gap-3 min-w-0">
              <h1 className="text-xl font-bold text-foreground">Application Board</h1>
              {summary && (
                <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground tabular-nums">
                  <span>
                    {summary.active} active
                    {profile?.plan === "free" && ` of ${profile.applications_limit}`}
                  </span>
                  {summary.interviewing > 0 && <span>· {summary.interviewing} interviewing</span>}
                  {summary.offers > 0 && <span>· {summary.offers} {summary.offers === 1 ? "offer" : "offers"}</span>}
                  <span className={summary.due > 0 ? "font-medium text-amber-700 dark:text-amber-400" : ""}>
                    · {summary.due === 0 ? "no follow-ups due" : `${summary.due} follow-up${summary.due === 1 ? "" : "s"} due`}
                  </span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex bg-muted/60 rounded-lg p-0.5">
                <button
                  onClick={() => setBoardView("kanban")}
                  className={`p-1.5 rounded-md transition-colors ${boardView === "kanban" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  aria-label="Kanban view"
                  aria-pressed={boardView === "kanban"}
                >
                  <KanbanSquare className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setBoardView("list")}
                  className={`p-1.5 rounded-md transition-colors ${boardView === "list" ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  aria-label="List view"
                  aria-pressed={boardView === "list"}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Board */}
        <div className={`flex-1 min-h-0 ${boardView === "kanban" ? "" : "overflow-y-auto"}`}>
          {boardView === "kanban" ? (
            <KanbanBoard onApplicationsChange={handleApps} />
          ) : (
            <BoardListView onApplicationsChange={handleApps} />
          )}
        </div>
      </main>
    </>
  );
}
