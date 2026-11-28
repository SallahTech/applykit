import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { effectiveTailorsUsed } from "@/lib/validation";

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Try to fetch existing profile
  let { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // On-demand creation for pre-migration users
  if (!profile) {
    const { data: newProfile, error: insertError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        full_name: user.user_metadata?.full_name || null,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: "Failed to create profile" }, { status: 500 });
    }
    profile = newProfile;
  }

  return NextResponse.json({
    profile: profile ? { ...profile, cv_tailors_used: effectiveTailorsUsed(profile) } : profile,
  });
}

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.email_reminders !== "boolean") {
    return NextResponse.json({ error: "email_reminders must be true or false" }, { status: 400 });
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .update({ email_reminders: body.email_reminders, updated_at: new Date().toISOString() })
    .eq("id", user.id)
    .select()
    .single();

  if (error || !profile) {
    return NextResponse.json({ error: "Failed to update preferences" }, { status: 500 });
  }
  return NextResponse.json({ profile: { ...profile, cv_tailors_used: effectiveTailorsUsed(profile) } });
}
