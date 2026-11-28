import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/validation";

type ReorderUpdate = { id: string; status: ApplicationStatus; board_position: number };

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const rawUpdates: unknown = payload?.updates;

  if (!Array.isArray(rawUpdates) || rawUpdates.length === 0 || rawUpdates.length > 500) {
    return NextResponse.json({ error: "Updates array is required" }, { status: 400 });
  }

  const valid = rawUpdates.every(
    (u) =>
      u &&
      typeof u.id === "string" &&
      APPLICATION_STATUSES.includes(u.status) &&
      Number.isInteger(u.board_position) &&
      u.board_position >= 0
  );
  if (!valid) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }
  const updates = rawUpdates as ReorderUpdate[];

  // Verify all IDs belong to the user
  const ids = updates.map((u) => u.id);
  const { data: existingApps, error: verifyError } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", user.id)
    .in("id", ids);

  if (verifyError || !existingApps || existingApps.length !== ids.length) {
    return NextResponse.json({ error: "Some applications not found or unauthorized" }, { status: 403 });
  }

  // Plan limit check: if any update moves from inactive to active
  const inactiveStatuses = ["rejected", "accepted"];
  const { data: currentApps } = await supabase
    .from("applications")
    .select("id, status")
    .in("id", ids);

  if (currentApps) {
    const movingToActive = updates.some((update) => {
      const current = currentApps.find((a) => a.id === update.id);
      if (!current) return false;
      return inactiveStatuses.includes(current.status) && !inactiveStatuses.includes(update.status);
    });

    if (movingToActive) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("applications_limit, plan")
        .eq("id", user.id)
        .single();

      if (profile && profile.plan === "free") {
        const { count } = await supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .not("status", "in", '("rejected","accepted")');

        if (count !== null && count >= profile.applications_limit) {
          return NextResponse.json(
            { error: "Application limit reached. Upgrade to Pro for unlimited applications." },
            { status: 403 }
          );
        }
      }
    }
  }

  // Apply updates
  for (const update of updates) {
    const { error: updateError } = await supabase
      .from("applications")
      .update({
        status: update.status,
        board_position: update.board_position,
        updated_at: new Date().toISOString(),
      })
      .eq("id", update.id)
      .eq("user_id", user.id);
    if (updateError) {
      const limit = updateError.message.includes("APPLICATION_LIMIT");
      return NextResponse.json(
        {
          error: limit
            ? "Application limit reached. Upgrade to Pro for unlimited applications."
            : "Failed to save the new order",
        },
        { status: limit ? 403 : 500 }
      );
    }
  }

  return NextResponse.json({ success: true });
}
