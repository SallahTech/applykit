import { IS_BETA } from "@/lib/site";
import { LogoMark } from "@/components/logo-mark";

export function Logo() {
  return (
    <a href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <LogoMark />
      ApplyKit
      {IS_BETA && (
        <span className="rounded-full border px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Beta
        </span>
      )}
    </a>
  );
}
