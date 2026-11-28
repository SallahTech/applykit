"use client";

import { toast } from "sonner";
import {
  demoTailorResult,
  makeDemoApplications,
  makeDemoBaseCV,
  makeDemoProfile,
  makeDemoTailored,
} from "@/lib/demo/fixtures";
import type { Application, TailoredCVRecord } from "@/lib/supabase/db-types";

/**
 * Runs the real app screens on sample data. While mounted, calls to /api/* are
 * answered from an in-memory store instead of the server, so nothing a visitor
 * does reaches the database, OpenAI or anyone's account. Everything resets on
 * reload.
 */

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function createDemoApi() {
  let apps: Application[] = makeDemoApplications();
  const tailored: TailoredCVRecord[] = makeDemoTailored();
  const profile = makeDemoProfile();
  const baseCV = makeDemoBaseCV();
  let nextId = 100;
  let warned = false;

  const noteNotSaved = () => {
    if (warned) return;
    warned = true;
    toast("This is a demo, so changes aren't saved.", { description: "Sign up to keep your own board." });
  };

  return async function handle(method: string, path: string, body: unknown): Promise<Response> {
    await wait(method === "GET" ? 150 : 250);
    const input = (body ?? {}) as Record<string, unknown>;

    if (path === "/api/applications" && method === "GET") {
      return json({ applications: [...apps].sort((a, b) => a.board_position - b.board_position) });
    }
    if (path === "/api/applications" && method === "POST") {
      noteNotSaved();
      const now = new Date().toISOString();
      const created: Application = {
        ...makeDemoApplications()[0],
        ...(input as Partial<Application>),
        id: `demo-app-${nextId++}`,
        status: (input.status as Application["status"]) || "saved",
        match_score: typeof input.match_score === "number" ? input.match_score : null,
        board_position: apps.length,
        created_at: now,
        updated_at: now,
      };
      apps = [...apps, created];
      return json({ application: created }, 201);
    }
    if (path === "/api/applications/reorder" && method === "PATCH") {
      noteNotSaved();
      const updates = (input.updates as Array<Pick<Application, "id" | "status" | "board_position">>) || [];
      apps = apps.map((a) => {
        const u = updates.find((x) => x.id === a.id);
        return u ? { ...a, status: u.status, board_position: u.board_position } : a;
      });
      return json({ success: true });
    }
    const appMatch = path.match(/^\/api\/applications\/([^/]+)$/);
    if (appMatch && method === "PATCH") {
      noteNotSaved();
      const existing = apps.find((a) => a.id === appMatch[1]);
      if (!existing) return json({ error: "Application not found" }, 404);
      const updated = { ...existing, ...(input as Partial<Application>), updated_at: new Date().toISOString() };
      apps = apps.map((a) => (a.id === existing.id ? updated : a));
      return json({ application: updated });
    }
    if (appMatch && method === "DELETE") {
      noteNotSaved();
      apps = apps.filter((a) => a.id !== appMatch[1]);
      return json({ success: true });
    }

    if (path === "/api/profile" && method === "PATCH") {
      noteNotSaved();
      Object.assign(profile, { email_reminders: Boolean(input.email_reminders) });
      return json({ profile });
    }
    if (path === "/api/profile") return json({ profile });
    if (path === "/api/cv" && method === "GET") return json({ cv: baseCV });
    if (path === "/api/cv/tailored") return json({ tailored_cvs: tailored });
    if (path === "/api/cv/upload") {
      return json({ error: "Uploading is turned off in the demo. Sign up to use your own CV." }, 403);
    }
    if (path === "/api/extract") {
      return json({ error: "Link extraction is turned off in the demo. Use the Paste tab with the sample job." }, 400);
    }
    if (path === "/api/tailor") {
      await wait(1800);
      return json(demoTailorResult);
    }
    if (path === "/api/account") {
      return json({ error: "Account deletion is turned off in the demo." }, 403);
    }

    return json({ error: "Not available in the demo" }, 404);
  };
}

// Installed once per page load. It only answers while the browser is on a
// /demo page and passes everything else straight through, so leaving the demo
// (or React re-running effects in development) never mixes demo and real data.
let installed = false;

function installDemoFetch() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const realFetch = window.fetch.bind(window);
  const handle = createDemoApi();
  window.fetch = async (resource: RequestInfo | URL, init?: RequestInit) => {
    const onDemoPage = /^\/demo(\/|$)/.test(window.location.pathname);
    const url = new URL(
      typeof resource === "string" ? resource : resource instanceof URL ? resource.href : resource.url,
      window.location.origin
    );
    if (!onDemoPage || url.origin !== window.location.origin || !url.pathname.startsWith("/api/")) {
      return realFetch(resource, init);
    }
    const method = (init?.method || (resource instanceof Request ? resource.method : "GET")).toUpperCase();
    let body: unknown = null;
    if (typeof init?.body === "string") {
      try {
        body = JSON.parse(init.body);
      } catch {
        body = null;
      }
    }
    return handle(method, url.pathname, body);
  };
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  // During render, not in an effect: child components fetch in their own
  // effects, which run before a parent's effects.
  installDemoFetch();
  return <>{children}</>;
}
