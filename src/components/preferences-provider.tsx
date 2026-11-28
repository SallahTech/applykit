"use client";

import { createContext, useContext, useEffect, useState } from "react";

type BoardView = "kanban" | "list";

interface PreferencesContextType {
  boardView: BoardView;
  setBoardView: (view: BoardView) => void;
  /** Days after applying to schedule a follow-up. */
  followUpDays: number;
  setFollowUpDays: (days: number) => void;
}

const PreferencesContext = createContext<PreferencesContextType>({
  boardView: "kanban",
  setBoardView: () => {},
  followUpDays: 7,
  setFollowUpDays: () => {},
});

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [boardView, setBoardView] = useState<BoardView>("kanban");
  const [followUpDays, setFollowUpDays] = useState(7);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("applykit-board-view") as BoardView | null;
      if (stored) setBoardView(stored);
      const days = Number(localStorage.getItem("applykit-follow-up-days"));
      if ([3, 7, 14].includes(days)) setFollowUpDays(days);
    } catch {}
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("applykit-board-view", boardView);
      localStorage.setItem("applykit-follow-up-days", String(followUpDays));
    } catch {}
  }, [boardView, followUpDays, mounted]);

  return (
    <PreferencesContext.Provider value={{ boardView, setBoardView, followUpDays, setFollowUpDays }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
