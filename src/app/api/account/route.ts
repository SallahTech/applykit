import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Permanently deletes the signed-in user's account: their uploaded CV files,
 * then the auth user. Database rows (profile, CVs, tailored CVs, applications)
 * are removed by ON DELETE CASCADE.
 */
export async function DELETE(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (body?.confirm !== "DELETE") {
    return NextResponse.json({ error: 'Type DELETE to confirm' }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return NextResponse.json({ error: "Account deletion isn't configured on this server" }, { status: 500 });
  }

  // 1. Uploaded CV files live in the "cvs" bucket under the user's id.
  const folder = user.id;
  for (;;) {
    const { data: files, error } = await admin.storage.from("cvs").list(folder, { limit: 100 });
    if (error) {
      console.error("Account deletion: listing files failed", error.message);
      return NextResponse.json({ error: "Couldn't delete your files. Nothing was removed." }, { status: 500 });
    }
    if (!files || files.length === 0) break;
    const { error: removeError } = await admin.storage
      .from("cvs")
      .remove(files.map((f) => `${folder}/${f.name}`));
    if (removeError) {
      console.error("Account deletion: removing files failed", removeError.message);
      return NextResponse.json({ error: "Couldn't delete your files. Please try again." }, { status: 500 });
    }
  }

  // 2. Delete the auth user; the database cascades the rest.
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("Account deletion: deleting user failed", deleteError.message);
    return NextResponse.json({ error: "Couldn't delete your account. Please try again." }, { status: 500 });
  }

  await supabase.auth.signOut();
  return NextResponse.json({ success: true });
}
