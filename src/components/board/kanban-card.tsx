"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Bell, Trash2 } from "lucide-react";
import { activityLabel, followUpState } from "@/lib/dates";
import type { Application } from "@/lib/supabase/db-types";

interface KanbanCardProps {
  card: Application;
  accentColor: string;
  isRejected?: boolean;
  onDelete?: () => void;
  onClick?: () => void;
}

export function KanbanCard({ card, accentColor, isRejected, onDelete, onClick }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  void accentColor; // status is shown by the column dot; kept in props for the drag overlay

  const matchScore = card.match_score ?? 0;
  const matchTone =
    matchScore >= 80
      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      : matchScore >= 60
        ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
        : "bg-red-500/10 text-red-700 dark:text-red-400";
  const followUp = followUpState(card.follow_up_date);
  const meta = [card.location, card.salary_range].filter(Boolean).join(" · ");

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => { if (!isDragging && onClick) onClick(); }}
      aria-label={`${card.company_name}, ${card.job_title}${matchScore > 0 ? `, ${matchScore}% match` : ""}`}
      className={[
        "group relative rounded-lg bg-card border border-border p-3 cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md hover:shadow-black/5 dark:hover:border-foreground/20",
        isDragging ? "opacity-50" : "",
        isRejected ? "opacity-60" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-all"
          aria-label="Delete application"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
      <div className="flex items-start gap-2.5 pr-5">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground"
        >
          {card.company_name.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">{card.company_name}</p>
          <p className="text-xs text-muted-foreground">{card.job_title}</p>
        </div>
      </div>

      {meta && <p className="mt-2 truncate text-xs text-muted-foreground">{meta}</p>}

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{activityLabel(card)}</span>
        {matchScore > 0 && (
          <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${matchTone}`}>
            {matchScore}%
          </span>
        )}
      </div>

      {followUp && (
        <p
          className={`mt-2 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${
            followUp.tone === "overdue"
              ? "bg-red-500/10 text-red-700 dark:text-red-400"
              : followUp.tone === "today"
                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                : "bg-muted text-muted-foreground"
          }`}
        >
          <Bell className="size-3.5" aria-hidden="true" />
          {followUp.label}
        </p>
      )}
    </div>
  );
}
