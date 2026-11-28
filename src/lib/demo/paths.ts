"use client";

import { useCallback } from "react";
import { usePathname } from "next/navigation";

/** True on /demo pages, where the app runs on sample data without an account. */
export function useIsDemo(): boolean {
  const pathname = usePathname();
  return pathname === "/demo" || pathname.startsWith("/demo/");
}

/** Maps an app route ("/board") to its demo twin ("/demo/board") when in the demo. */
export function useAppPath(): (path: string) => string {
  const isDemo = useIsDemo();
  return useCallback((path: string) => (isDemo ? `/demo${path}` : path), [isDemo]);
}
