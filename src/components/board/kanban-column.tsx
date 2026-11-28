"use client";

import { useState } from "react";
import { ChevronsLeftRight, ChevronsRightLeft } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { KanbanCard } from "@/components/board/kanban-card";
import type { BoardColumn } from "@/types";
import type { Application } from "@/lib/supabase/db-types";

interface KanbanColumnProps {
  column: BoardColumn;
  cards: Application[];
  accentColor: string;
  columnName: string;
  onRename: (newName: string) => void;
  isOver?: boolean;
  onAddClick: () => void;
  onDeleteCard: (id: string) => void;
  onCardClick: (card: Application) => void;
  /** End-state columns (Rejected, Accepted) start folded to a slim bar. */
  collapsible?: boolean;
}

export function KanbanColumn({
  column,
  cards,
  accentColor,
  columnName,
  onRename,
  isOver,
  onAddClick,
  onDeleteCard,
  onCardClick,
  collapsible = false,
}: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id: column.id });
  const [collapsed, setCollapsed] = useState(collapsible);
  const dotColor = accentColor === "transparent" ? "var(--muted-foreground)" : accentColor;

  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");

  function handleSave() {
    if (editValue.trim() === "") {
      setEditing(false);
      return;
    }
    onRename(editValue.trim());
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setEditing(false);
    }
  }

  if (collapsed) {
    return (
      <button
        ref={setNodeRef}
        type="button"
        onClick={() => setCollapsed(false)}
        aria-label={`Show ${columnName} column, ${cards.length} applications`}
        title={`Show ${columnName}`}
        className={[
          "group flex h-full w-11 shrink-0 flex-col items-center gap-3 rounded-xl border-2 py-3 transition-colors",
          isOver ? "border-blue-500/40 bg-blue-500/5" : "border-transparent bg-muted/40 hover:bg-muted/70",
        ].join(" ")}
      >
        <span aria-hidden="true" className="size-2 rounded-full" style={{ background: dotColor }} />
        <span className="text-xs tabular-nums text-muted-foreground">{cards.length}</span>
        <span className="text-sm font-medium text-foreground [writing-mode:vertical-rl]">{columnName}</span>
        <ChevronsLeftRight className="mt-auto size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      ref={setNodeRef}
      aria-label={`Column: ${columnName}, ${cards.length} applications`}
      className={[
        "bg-muted/40 rounded-xl flex-1 min-w-[220px] max-w-[360px] h-full p-2 flex flex-col transition-colors",
        isOver
          ? "border-2 border-blue-500/40 bg-blue-500/5"
          : "border-2 border-transparent",
      ].join(" ")}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-2 pt-1 mb-3">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full"
          style={{ background: dotColor }}
        />
        {editing ? (
          <input
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            autoFocus
            maxLength={30}
            className="bg-transparent border border-border rounded px-1.5 py-0.5 text-sm font-semibold text-foreground outline-none focus:border-blue-500 w-full"
            aria-label="Rename column"
          />
        ) : (
          <span
            onDoubleClick={() => {
              setEditing(true);
              setEditValue(columnName);
            }}
            className="text-sm font-medium text-foreground cursor-pointer truncate"
            title="Double-click to rename"
          >
            {columnName}
          </span>
        )}
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
          {cards.length}
        </span>
        {collapsible && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={`Fold ${columnName} column`}
            title="Fold column"
          >
            <ChevronsRightLeft className="size-3.5" />
          </button>
        )}
      </div>

      {/* Card area */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-2 px-1 pb-1">
        <SortableContext
          items={cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              accentColor={accentColor}
              isRejected={column.id === "rejected"}
              onDelete={() => onDeleteCard(card.id)}
              onClick={() => onCardClick(card)}
            />
          ))}
        </SortableContext>
        <button
          onClick={onAddClick}
          className={
            cards.length === 0
              ? "w-full rounded-lg border border-dashed border-border py-6 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              : "w-full rounded-lg px-2 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          }
          aria-label={`Add application to ${columnName}`}
        >
          + Add
        </button>
      </div>
    </div>
  );
}
