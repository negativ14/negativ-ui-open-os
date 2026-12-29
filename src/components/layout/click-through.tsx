"use client";

import { useEffect } from "react";

/**
 * While a menu or popover is open, UI SDK uses up the next click outside it just to close it. Right inside an
 * app, wrong here: a menu left open in a block's demo would eat the click on the sidebar, and the site would
 * seem stuck. So a click on one of the site's own links or buttons still closes the menu, and then also counts.
 * Clicks inside the block itself keep the normal behavior; its state buttons above it count as the site's.
 */
export function ClickThrough() {
  useEffect(() => {
    let reached: Event | null = null;
    // A used-up click is stopped at the window and never gets here.
    const onReach = (event: MouseEvent) => {
      reached = event;
    };
    const onClick = (event: MouseEvent) => {
      if (!event.detail || event.button !== 0) return;
      const target = event.target instanceof Element ? event.target.closest("a[href], button") : null;
      // A menu's own button already closes its menu: a second click would open it again.
      if (!target || target.closest("[data-demo-area], [aria-haspopup]")) return;
      setTimeout(() => {
        if (reached === event || !event.defaultPrevented || !target.isConnected) return;
        const { ctrlKey, metaKey, shiftKey, altKey } = event;
        // No `detail`: UI SDK lets clicks that did not come from a pointer pass.
        target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, ctrlKey, metaKey, shiftKey, altKey }));
      });
    };
    window.addEventListener("click", onClick, true);
    document.addEventListener("click", onReach, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      document.removeEventListener("click", onReach, true);
    };
  }, []);

  return null;
}
