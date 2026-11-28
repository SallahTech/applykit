"use client";

import { useEffect, useState } from "react";
import { KanbanSquare, List } from "lucide-react";
import { AppNavbar } from "@/components/app-navbar";
import { KanbanBoard } from "@/components/board/kanban-board";
import { BoardListView } from "@/components/board/board-list-view";
import { usePreferences } from "@/components/preferences-provider";
import type { Profile } from "@/lib/supabase/db-types";

export default function BoardPage() {
  const { boardView, setBoardView } = usePreferences();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeCount, setActiveCount] = useState(0);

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
    async function fetchApplications() {
      try {
        const res = await fetch("/api/applications");
        if (res.ok) {
          const { applications } = await res.json();
          const active = applications.filter((a: any) => !["rejected", "accepted"].includes(a.status));
          setActiveCount(active.length);
        }
      } catch {}
    }
    fetchProfile();
    fetchApplications();
  }, []);

  return (
    <>
      <AppNavbar />
      <main className="h-dvh flex flex-col overflow-hidden bg-background">
        {/* Board Header */}
        <div className="shrink-0 bg-card border-b border-border px-4 sm:px-6 py-3 pt-[4.5rem]">
          <div className="flex justify-between items-center gap-4">
            <div className="flex items-baseline gap-3 min-w-0">
              <h1 className="text-xl font-bold text-foreground">Application Board</h1>
              {profile && profile.plan === "free" && (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {activeCount} of {profile.applications_limit} active applications on the free plan
                </span>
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
          {boardView === "kanban" ? <KanbanBoard /> : <BoardListView />}
        </div>
      </main>
    </>
  );
}
