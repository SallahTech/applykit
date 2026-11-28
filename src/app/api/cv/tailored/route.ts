import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Tailored versions from every base CV the user has uploaded, so replacing
  // the base CV doesn't hide earlier tailored versions.
  const { data: baseCVs } = await supabase
    .from("base_cvs")
    .select("id")
    .eq("user_id", user.id);

  const ids = (baseCVs || []).map((b) => b.id);
  if (ids.length === 0) {
    return NextResponse.json({ tailored_cvs: [] });
  }

  const { data: tailoredCVs, error } = await supabase
    .from("tailored_cvs")
    .select("*")
    .in("base_cv_id", ids)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ tailored_cvs: tailoredCVs || [] });
}
