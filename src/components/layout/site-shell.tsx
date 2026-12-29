import type { ReactNode } from "react";

import { ClickThrough } from "@/components/layout/click-through";
import { SiteHeader } from "@/components/layout/site-header";

/** The navbar and everything under it. Shared by the site layout and the 404 for addresses outside it. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="fixed top-2 left-2 z-100 -translate-y-20 rounded-lg border border-border bg-popover px-3 py-2 text-base font-medium shadow-md focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <ClickThrough />
      <SiteHeader />
      {children}
    </div>
  );
}
