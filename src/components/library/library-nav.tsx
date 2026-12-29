"use client";

import { BookOpen01Icon, McpServerIcon } from "@hugeicons/core-free-icons";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { FastLink } from "@/components/ui/fast-link";
import { Icon } from "@/components/ui/icon";
import type { LibraryNavComponent, LibraryNavPage } from "@/config/library-nav";
import { linkSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

import { GrainBall } from "./grain-ball";

export const pageIcons = { introduction: BookOpen01Icon, mcp: McpServerIcon } as const;

/**
 * One row. Hover only darkens the text, no fill. Rows sit 2px apart; the
 * `before` layer covers that gap, so moving down the list never lands between
 * rows and blinks the hover off.
 */
const row =
  "relative flex h-8 min-w-0 items-center rounded-lg text-sm transition-colors duration-100 before:absolute before:inset-x-0 before:-inset-y-px";
const idle = "text-muted-foreground hover:text-foreground";
/** The open page: full-strength text. Components also get the ball. */
const current = "text-foreground";
interface LibraryNavProps {
  pages: readonly LibraryNavPage[];
  components: LibraryNavComponent[];
  className?: string;
}

/**
 * The two doc pages, then every component. Used by the sidebar and, on small screens, the Browse sheet.
 * Next keeps the library alive, hidden, while you are elsewhere. Every return starts with a fresh list.
 */
export function LibraryNav(props: LibraryNavProps) {
  const [visit, setVisit] = useState(0);
  const left = useRef(false);

  // Runs again each time the library comes back into view, before it is painted.
  useLayoutEffect(() => {
    if (left.current) setVisit((count) => count + 1);
    left.current = false;
    return () => {
      left.current = true;
    };
  }, []);

  return <NavTree key={visit} {...props} />;
}

function NavTree({ pages, components, className }: LibraryNavProps) {
  const pathname = usePathname();
  const scroller = useRef<HTMLElement>(null);

  // `going` is the row just clicked: the ball moves at once instead of waiting for the page to load.
  const [state, setState] = useState(() => ({ pathname, going: null as string | null }));
  if (state.pathname !== pathname) setState({ pathname, going: null });
  const here = state.going ?? pathname;

  // A long list opens on the current item. Scrolls the list only, never the page.
  useEffect(() => {
    const nav = scroller.current;
    const item = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !item) return;
    const box = nav.getBoundingClientRect();
    const at = item.getBoundingClientRect();
    if (at.top < box.top || at.bottom > box.bottom) {
      nav.scrollTo({ top: nav.scrollTop + at.top - box.top - box.height / 3, behavior: "instant" });
    }
  }, [pathname]);

  return (
    <nav
      ref={scroller}
      aria-label="Library"
      // After the row's own click, which still needs to see the row as it was.
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const href = (event.target as Element).closest("a")?.getAttribute("href");
        if (href) setState((prev) => ({ ...prev, going: href === prev.pathname ? null : href }));
      }}
      className={cn("overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-none", className)}
    >
      <div className="flex flex-col gap-2 pb-5">
        <ul className="flex flex-col gap-0.5">
          {pages.map((page) => (
            <li key={page.key}>
              <FastLink
                href={page.href}
                {...linkSound}
                aria-current={here === page.href ? "page" : undefined}
                className={cn(row, "gap-2 pr-6 pl-3 font-medium", here === page.href ? current : idle)}
              >
                <Icon icon={pageIcons[page.key]} />
                <span className="min-w-0 truncate">{page.name}</span>
              </FastLink>
            </li>
          ))}
        </ul>
        <p className="flex h-8 items-center px-3 text-sm font-medium text-muted-foreground">Components</p>
        <div className="relative -mt-2">
          <ul className="flex flex-col gap-0.5">
            {components.map((item) => {
              const active = here === item.href;
              return (
                <li key={item.href}>
                  <FastLink
                    href={item.href}
                    {...linkSound}
                    aria-current={active ? "page" : undefined}
                    className={cn(row, "pr-6 pl-3", active ? current : idle)}
                  >
                    {/* Every name keeps the same place; the gutter before it belongs to the ball. */}
                    <span className="min-w-0 truncate pl-3">{item.name}</span>
                  </FastLink>
                </li>
              );
            })}
          </ul>
          <GrainBall index={components.findIndex((item) => item.href === here)} />
        </div>
      </div>
    </nav>
  );
}
