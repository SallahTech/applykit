"use client";

import { useState, useEffect, useRef } from "react";
import { Menu, LogOut, Settings, MessageSquare } from "lucide-react";
import { FEEDBACK_HREF, IS_BETA } from "@/lib/site";
import { LogoMark } from "@/components/logo-mark";
import Link from "next/link";
import { ThemeToggle } from "@/components/landing/theme-toggle";
import { useAppPath, useIsDemo } from "@/lib/demo/paths";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export function AppNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const supabaseClient = createClient();
  const isDemo = useIsDemo();
  const to = useAppPath();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Get initial session
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    // Listen for changes
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    await supabaseClient.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const userInitial = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.charAt(0).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() ?? "?";

  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-200 ${
        scrolled ? "bg-background/80 backdrop-blur-lg" : "bg-transparent"
      }`}
    >
      <div className="px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href={isDemo ? "/" : "/board"} className="flex items-center gap-2 font-semibold tracking-tight">
          <LogoMark />
          ApplyKit
          {IS_BETA && (
            <span className="rounded-full border px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Beta
            </span>
          )}
        </Link>

        {/* Center nav links (desktop) */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href={to("/board")}
            className={`text-sm transition-colors cursor-pointer ${
              pathname === to("/board")
                ? "text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Board
          </Link>

          <Link
            href={to("/cv-manager")}
            className={`text-sm transition-colors cursor-pointer ${
              pathname === to("/cv-manager")
                ? "text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            CV Manager
          </Link>

          <Link
            href={to("/settings")}
            className={`text-sm transition-colors cursor-pointer ${
              pathname === to("/settings")
                ? "text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Settings
          </Link>
        </div>

        {/* Right buttons (desktop) */}
        <div className="hidden md:flex items-center gap-3">
          {isDemo ? (
            <>
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                Demo · nothing is saved
              </span>
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
                Exit demo
              </Link>
              <ThemeToggle />
              <Link href={to("/tailor")}>
                <Button size="sm" variant="outline">+ New Application</Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">Sign up free</Button>
              </Link>
            </>
          ) : user ? (
            <>
              <ThemeToggle />
              <Link href={to("/tailor")}>
                <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
                  + New Application
                </Button>
              </Link>
              <div className="ml-2 pl-2 border-l border-border relative" ref={avatarRef}>
                <button
                  onClick={() => setAvatarOpen((prev) => !prev)}
                  className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-background"
                >
                  {userInitial}
                </button>
                {avatarOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-card shadow-xl shadow-black/20 py-1 z-50">
                    <div className="px-3 py-2.5">
                      <p className="text-sm font-medium text-foreground">
                        {user?.user_metadata?.full_name || "User"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user?.email}
                      </p>
                    </div>
                    <div className="h-px bg-border my-1" />
                    <a href={FEEDBACK_HREF} onClick={() => setAvatarOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
                      <MessageSquare className="w-4 h-4" />
                      Send feedback
                    </a>
                    <Link href={to("/settings")} onClick={() => setAvatarOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                    <div className="h-px bg-border my-1" />
                    <button
                      onClick={() => { setAvatarOpen(false); handleSignOut(); }}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-muted/50 transition-colors w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link href="/sign-in">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                Sign In
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-muted transition-colors"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="bg-card border-border p-6"
            >
              <nav className="flex flex-col gap-4 mt-8">
                <Link
                  href={to("/board")}
                  onClick={() => setOpen(false)}
                  className={`text-sm transition-colors cursor-pointer py-2 ${
                    pathname === to("/board")
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Board
                </Link>

                <Link
                  href={to("/cv-manager")}
                  onClick={() => setOpen(false)}
                  className={`text-sm transition-colors cursor-pointer py-2 ${
                    pathname === to("/cv-manager")
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  CV Manager
                </Link>

                <Link
                  href={to("/settings")}
                  onClick={() => setOpen(false)}
                  className={`text-sm transition-colors cursor-pointer py-2 ${
                    pathname === to("/settings")
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Settings
                </Link>
              </nav>

              <div className="border-t border-border my-4" />

              <div className="flex flex-col gap-3">
                <Link href={to("/tailor")} onClick={() => setOpen(false)}>
                  <Button className="w-full bg-blue-600 text-white hover:bg-blue-700 border-0">
                    + New Application
                  </Button>
                </Link>
              </div>

              {isDemo ? (
                <div className="border-t border-border my-2 pt-2 flex flex-col gap-2">
                  <p className="px-3 text-xs text-amber-700 dark:text-amber-400">Demo · nothing is saved</p>
                  <Link href="/sign-up" onClick={() => setOpen(false)}>
                    <Button className="w-full bg-blue-600 text-white hover:bg-blue-700 border-0">Sign up free</Button>
                  </Link>
                  <Link href="/" onClick={() => setOpen(false)}>
                    <Button variant="ghost" className="w-full text-muted-foreground justify-center">Exit demo</Button>
                  </Link>
                </div>
              ) : user ? (
                <>
                  <div className="border-t border-border my-2 pt-2">
                    <a
                      href={FEEDBACK_HREF}
                      className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Send feedback
                    </a>
                    <button
                      onClick={() => { handleSignOut(); setOpen(false); }}
                      className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-muted/50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <Link href="/sign-in" onClick={() => setOpen(false)}>
                  <Button variant="ghost" className="w-full text-muted-foreground justify-center">
                    Sign In
                  </Button>
                </Link>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
