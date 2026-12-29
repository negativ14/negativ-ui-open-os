"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

/**
 * One icon for both themes: a circle, half filled. It reads as "light / dark"
 * at a glance and never swaps, so there's no hydration flash.
 * Same 16px size and 1.75 stroke as the rest of the icon set.
 */
function ContrastIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" className="size-4 shrink-0">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
    </svg>
  );
}

const noopSubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // The server can't know the theme, so the label stays generic until hydration is done.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const label = !hydrated ? "Toggle theme" : resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Tooltip label={label}>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        data-cuelume-toggle=""
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <ContrastIcon />
      </Button>
    </Tooltip>
  );
}
