"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTheme } from "@/components/theme-provider";
import { useIsDemo } from "@/lib/demo/paths";
import { usePreferences } from "@/components/preferences-provider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PreferencesSection() {
  const { theme, setTheme } = useTheme();
  const { boardView, setBoardView, followUpDays, setFollowUpDays } = usePreferences();
  const isDemo = useIsDemo();
  const [emailReminders, setEmailReminders] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setEmailReminders(d?.profile?.email_reminders ?? true))
      .catch(() => setEmailReminders(true));
  }, []);

  async function toggleEmailReminders(next: boolean) {
    const previous = emailReminders;
    setEmailReminders(next);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email_reminders: next }),
    }).catch(() => null);
    if (!res?.ok) {
      setEmailReminders(previous);
      toast.error("Couldn't update email reminders. Please try again.");
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-6">Preferences</h2>

      {/* Follow-up Reminders */}
      <h3 className="text-sm font-medium text-foreground mb-4">
        Follow-up Reminders
      </h3>

      {/* Default reminder interval */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <p className="text-sm text-foreground/80">Default reminder interval</p>
          <p className="text-xs text-muted-foreground">
            Sets the follow-up date when you save an application as applied
          </p>
        </div>
        <Select value={String(followUpDays)} onValueChange={(v) => setFollowUpDays(Number(v))}>
          <SelectTrigger className="w-[140px] bg-muted/40 border-border text-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">3 days</SelectItem>
            <SelectItem value="7">7 days</SelectItem>
            <SelectItem value="14">14 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Email notifications */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-foreground/80">Email notifications</p>
          <p className="text-xs text-muted-foreground">
            One email on days when a follow-up is due
          </p>
        </div>
        <Switch
          checked={emailReminders ?? false}
          disabled={emailReminders === null || isDemo}
          onCheckedChange={toggleEmailReminders}
          aria-label="Email follow-up reminders"
        />
      </div>

      {/* Theme */}
      <div className="h-px bg-border my-6" />
      <h3 className="text-sm font-medium text-foreground mb-4">Theme</h3>
      <div
        className="flex bg-muted/60 rounded-xl p-1 w-fit"
        role="radiogroup"
        aria-label="Theme selection"
      >
        {[
          { value: "dark", label: "Dark", icon: Moon },
          { value: "light", label: "Light", icon: Sun },
          { value: "system", label: "System", icon: Monitor },
        ].map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            role="radio"
            aria-checked={theme === value}
            onClick={() => setTheme(value as "dark" | "light" | "system")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center gap-2 ${
              theme === value
                ? "bg-accent text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Display */}
      <div className="h-px bg-border my-6" />
      <h3 className="text-sm font-medium text-foreground mb-4">Display</h3>

      {/* Default board view */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-foreground/80">Default board view</p>
          <p className="text-xs text-muted-foreground">
            Choose your preferred board layout
          </p>
        </div>
        <div className="flex bg-muted/60 rounded-xl p-1 w-fit">
          <button
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              boardView === "kanban"
                ? "bg-accent text-foreground"
                : "text-muted-foreground"
            }`}
            onClick={() => setBoardView("kanban")}
          >
            Kanban
          </button>
          <button
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              boardView === "list"
                ? "bg-accent text-foreground"
                : "text-muted-foreground"
            }`}
            onClick={() => setBoardView("list")}
          >
            List
          </button>
        </div>
      </div>
    </div>
  );
}
