"use client";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function AccountSection() {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-6">Account</h2>

      <Button
        variant="outline"
        className="border-border text-muted-foreground hover:bg-muted"
        onClick={handleSignOut}
      >
        Sign Out
      </Button>

      <div className="mt-8 rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2">
          Danger Zone
        </h3>
        <p className="text-xs text-muted-foreground mb-4">
          Deleting your account removes your CVs, applications and tailored
          versions. Self-service deletion isn&apos;t available yet.
        </p>
        <Button
          variant="outline"
          className="border-red-500/30 text-red-600 dark:text-red-400"
          disabled
        >
          Delete account
        </Button>
      </div>
    </div>
  );
}
