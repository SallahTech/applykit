import { Logo } from "./logo";
import { FEEDBACK_HREF } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="text-foreground"><Logo /></div>
        <nav aria-label="Footer" className="flex gap-6">
          <a href="#example" className="hover:text-foreground">Example</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <a href={FEEDBACK_HREF} className="hover:text-foreground">Feedback</a>
          <a href="/privacy" className="hover:text-foreground">Privacy</a>
          <a href="/sign-in" className="hover:text-foreground">Sign in</a>
        </nav>
        <p>Built by Baboucarr (SallahTech) · © {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
