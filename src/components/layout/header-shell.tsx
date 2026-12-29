import type { ReactNode } from "react";

/** The navbar's surface, in the page's own colour, with a line under it from one end of the window to the other. */
export function HeaderShell({ children }: { children: ReactNode }) {
  return (
    <header data-cuelume-emphasis="subtle" className="sticky top-0 z-30 border-b border-border bg-background">
      {children}
    </header>
  );
}
