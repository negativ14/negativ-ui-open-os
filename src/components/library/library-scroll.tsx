"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";

import { Scrollbar } from "@/components/ui/scrollbar";

/**
 * One visit to one page. The browser gives every history entry its own key, so a
 * page opened from a link has nothing saved and starts at the top, while Back,
 * Forward and reload find their spot. Browsers without the Navigation API get
 * null, and always start at the top.
 */
function entryKey() {
  const entry = (window as { navigation?: { currentEntry?: { key: string } | null } }).navigation?.currentEntry;
  return entry ? `library-scroll:${entry.key}:${location.pathname}` : null;
}

function read(key: string | null) {
  if (!key) return 0;
  try {
    return Number(sessionStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function write(key: string | null, top: number) {
  if (!key) return;
  try {
    sessionStorage.setItem(key, String(Math.round(top)));
  } catch {
    // Storage blocked: Back opens the page at its top.
  }
}

const pageKeys = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);

/**
 * The library's page column. From lg up it scrolls by itself, so the bounce at
 * its ends moves only the page, never the navbar or the sidebar. Below lg the
 * window scrolls as usual. The browser and Next only look after the window's
 * scroll, so this does the same for the column: top on a new page, the old spot
 * on Back, Forward and reload, and the keyboard and wheel wherever the pointer is.
 */
export function LibraryScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current!;
    const key = entryKey();
    const target = read(key);

    // A page still loading is too short to reach the spot: try again as it grows, until the visitor scrolls.
    const place = () => {
      el.scrollTop = target;
      if (Math.abs(el.scrollTop - target) <= 1) settle();
    };
    const growth = new ResizeObserver(place);
    let settled = false;
    const settle = () => {
      settled = true;
      growth.disconnect();
    };
    place();
    if (!settled && el.lastElementChild) growth.observe(el.lastElementChild);

    // Once the address has moved on, the column's jumps belong to the next page (its placeholder is shorter).
    const save = () => {
      if (settled && entryKey() === key) write(key, el.scrollTop);
    };
    el.addEventListener("scroll", save, { passive: true });
    el.addEventListener("wheel", settle, { passive: true });
    window.addEventListener("pointerdown", settle);
    window.addEventListener("keydown", settle);
    return () => {
      settle();
      el.removeEventListener("scroll", save);
      el.removeEventListener("wheel", settle);
      window.removeEventListener("pointerdown", settle);
      window.removeEventListener("keydown", settle);
    };
  }, [pathname]);

  useEffect(() => {
    const el = ref.current!;
    const scrolls = () => getComputedStyle(el).overflowY === "auto";

    // Nothing focused: the keys would go to the window, which has nowhere to scroll.
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target !== document.body || !pageKeys.has(event.key) || !scrolls()) return;
      event.preventDefault();
      const page = el.clientHeight * 0.875;
      const back = event.key === "PageUp" || event.key === "ArrowUp" || (event.key === " " && event.shiftKey);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Held keys repeat faster than a glide finishes, so repeats step straight there.
      const behavior = still || event.repeat ? "instant" : "smooth";
      if (event.key === "Home") el.scrollTo({ top: 0, behavior });
      else if (event.key === "End") el.scrollTo({ top: el.scrollHeight, behavior });
      else el.scrollBy({ top: (event.key.startsWith("Arrow") ? 40 : page) * (back ? -1 : 1), behavior });
    };
    // Over the navbar or the scrollbar, or beside the column on a wide screen, the wheel still scrolls the page.
    const onWheel = (event: WheelEvent) => {
      const target = event.target as Element;
      // On the column itself the browser already scrolls it.
      if (event.ctrlKey || target === el || !(target.contains(el) || target.closest("header, [data-scrollbar]")) || !scrolls()) return;
      el.scrollBy({ top: event.deltaY * (event.deltaMode === 1 ? 16 : 1), behavior: "instant" });
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div className="relative -mr-(--bleed) flex min-w-0 flex-1 flex-col bg-background">
      <div ref={ref} className="scrollbar-none flex min-h-0 flex-1 flex-col lg:overflow-x-clip lg:overflow-y-auto lg:overscroll-y-contain">
        {children}
      </div>
      <Scrollbar target={ref} className="max-lg:hidden" />
    </div>
  );
}
