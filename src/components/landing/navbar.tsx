"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const navLinks = [
  { label: "Example", href: "#example" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Demo", href: "/demo" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        setIsSignedIn(!!session?.user);
      } catch {}
    }
    checkAuth();
  }, []);

  const primary = isSignedIn
    ? { href: "/board", label: "Open your board" }
    : { href: "/sign-up", label: "Get started" };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <Logo />

        <ul className="hidden items-center gap-6 text-sm md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="text-muted-foreground transition-colors hover:text-foreground">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {!isSignedIn && (
            <Link href="/sign-in" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
              Sign in
            </Link>
          )}
          <Link
            href={primary.href}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            {primary.label}
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="p-6">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <ul className="mt-8 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} onClick={() => setOpen(false)} className="block py-2 text-muted-foreground hover:text-foreground">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col gap-2 border-t pt-6">
                {!isSignedIn && (
                  <Link href="/sign-in" onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-center text-sm font-medium">
                    Sign in
                  </Link>
                )}
                <Link
                  href={primary.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white"
                >
                  {primary.label}
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
