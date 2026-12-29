import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface TooltipProps {
  /** Short label. The trigger should carry the same text as its aria-label. */
  label: string;
  side?: "top" | "bottom";
  /** "end" lines the label up with the trigger's right edge, for triggers near the page's edge. */
  align?: "center" | "end";
  className?: string;
  children: ReactNode;
}

/**
 * CSS-only tooltip: shows after a short pause on hover, or straight away on
 * keyboard focus. The text is aria-hidden because the trigger's aria-label
 * already says the same thing to screen readers.
 */
export function Tooltip({ label, side = "bottom", align = "center", className, children }: TooltipProps) {
  return (
    <span className={cn("group/tip relative inline-flex", className)}>
      {children}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute z-50 rounded-lg border border-border bg-popover px-2.5 py-1 text-base whitespace-nowrap text-foreground opacity-0 shadow-md",
          // Phones have no hover, and a hidden label by the edge would let the page scroll sideways.
          "max-sm:hidden",
          "transition-opacity group-hover/tip:opacity-100 group-hover/tip:delay-300 group-has-[:focus-visible]/tip:opacity-100",
          align === "center" ? "left-1/2 -translate-x-1/2" : "right-0",
          side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
        )}
      >
        {label}
      </span>
    </span>
  );
}
