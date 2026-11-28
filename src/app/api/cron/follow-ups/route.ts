import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildReminderEmail, type DueApplication } from "@/lib/reminders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Daily follow-up digest. Vercel Cron calls this once a day (see vercel.json)
 * with "Authorization: Bearer $CRON_SECRET". Each user with follow-ups due
 * today or overdue, on an active application, gets one email via Resend.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) {
    return NextResponse.json({ error: "RESEND_API_KEY and RESEND_FROM must be set" }, { status: 500 });
  }
  const appUrl = (process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin).replace(/\/$/, "");

  const admin = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: due, error } = await admin
    .from("applications")
    .select("user_id, company_name, job_title, follow_up_date")
    .lte("follow_up_date", today)
    .not("status", "in", '("rejected","accepted")');

  if (error) {
    console.error("Follow-up cron: query failed", error.message);
    return NextResponse.json({ error: "Query failed" }, { status: 500 });
  }

  const byUser = new Map<string, DueApplication[]>();
  for (const row of due ?? []) {
    if (!row.follow_up_date) continue;
    const list = byUser.get(row.user_id) ?? [];
    list.push(row as DueApplication);
    byUser.set(row.user_id, list);
  }
  if (byUser.size === 0) return NextResponse.json({ sent: 0, skipped: 0, failed: 0 });

  const { data: profiles } = await admin
    .from("profiles")
    .select("id, full_name, email_reminders")
    .in("id", [...byUser.keys()]);
  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));

  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const [userId, items] of byUser) {
    const profile = profileById.get(userId);
    if (profile && profile.email_reminders === false) {
      skipped++;
      continue;
    }
    const { data: userData } = await admin.auth.admin.getUserById(userId);
    const email = userData?.user?.email;
    if (!email) {
      skipped++;
      continue;
    }

    const message = buildReminderEmail(profile?.full_name ?? null, items, appUrl);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: email, ...message }),
    });
    if (res.ok) {
      sent++;
    } else {
      failed++;
      console.error("Follow-up cron: Resend error", res.status, await res.text().catch(() => ""));
    }
  }

  return NextResponse.json({ sent, skipped, failed });
}
