"use client";

import { CubeIcon, Search01Icon, SidebarLeftIcon } from "@hugeicons/core-free-icons";
import { usePathname } from "next/navigation";
import { type ReactNode, useRef } from "react";

import { openSearch } from "@/components/layout/search-command";
import { FastLink } from "@/components/ui/fast-link";
import { Icon } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import type { LibraryNavComponent, LibraryNavPage } from "@/config/library-nav";
import { toggleSidebar, useSidebarOpen } from "@/lib/sidebar-state";
import { buttonSound, linkSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

import { LibraryNav, pageIcons } from "./library-nav";

/** The outline the search field and the sidebar toggle share. */
const navTile = "border border-border shadow-xs hover:border-border-hover";

const iconButton =
  "relative flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-[scale,color] hover:text-foreground active:scale-[0.98] active:duration-100";

/** A name beside a rail icon, on hover or keyboard focus. The icon carries the same text as its aria-label. */
function RailTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group/tip relative flex">
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-full z-50 ml-2 -translate-y-1/2 rounded-lg border border-border bg-popover px-2.5 py-1 text-sm whitespace-nowrap text-foreground opacity-0 shadow-md transition-opacity group-hover/tip:opacity-100 group-hover/tip:delay-300 group-has-[:focus-visible]/tip:opacity-100"
      >
        {label}
      </span>
    </span>
  );
}

/**
 * The library's sidebar, below the navbar from lg up. It folds to a rail of
 * icons. The width slides on one ease-out and the page follows it. The full
 * list and the rail are two layers in the same place: one fades out to the left
 * as the other comes in, piece by piece (`side-open`, `side-rail` in globals.css).
 */
export function LibrarySidebar({ pages, components }: { pages: readonly LibraryNavPage[]; components: LibraryNavComponent[] }) {
  const pathname = usePathname();
  const open = useSidebarOpen();
  const openToggle = useRef<HTMLButtonElement>(null);
  const railToggle = useRef<HTMLButtonElement>(null);

  const toggle = (own: typeof openToggle, other: typeof openToggle, className?: string) => (
    <button
      ref={own}
      type="button"
      onClick={() => {
        toggleSidebar();
        // This button is on its way out: hand its focus to the one taking its place.
        other.current?.focus({ preventScroll: true });
      }}
      aria-label={open ? "Close sidebar" : "Open sidebar"}
      aria-expanded={open}
      {...buttonSound}
      className={cn(iconButton, className)}
    >
      <Icon icon={SidebarLeftIcon} />
    </button>
  );

  return (
    <aside
      aria-label="Library"
      className="hidden w-64 shrink-0 border-r border-border bg-background transition-[width] duration-280 ease-out-cubic rail:w-14 motion-reduce:transition-none lg:block"
    >
      <div className="sticky top-topbar h-[calc(100dvh-var(--spacing-topbar))]">
        {/* Clips the list, which keeps its full width, so its rows never squeeze. The rail stays outside: its tooltips stick out. */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="side-open flex h-full w-[255px] flex-col">
            {/* Same height and corners as the rows below, on the same left and right edges. */}
            <div className="flex items-center gap-1.5 px-3 pt-3 pb-4">
              <button
                type="button"
                onClick={openSearch}
                className={cn(navTile, "flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg pr-1.5 pl-3 text-sm text-muted-foreground transition-[scale,color,border-color] hover:text-foreground active:scale-[0.98] active:duration-100")}
              >
                <Icon icon={Search01Icon} />
                <span className="flex-1 text-left">Search</span>
                <Kbd className="h-5 bg-transparent px-1.5 text-xs">⌘K</Kbd>
              </button>
              {toggle(openToggle, railToggle, navTile)}
            </div>
            <LibraryNav pages={pages} components={components} className="min-h-0 flex-1 px-3" />
          </div>
        </div>

        <div className="side-rail absolute inset-y-0 left-0 flex w-[55px] flex-col items-center gap-1 pt-3 pb-2.5">
          <RailTip label="Open sidebar">{toggle(railToggle, openToggle)}</RailTip>
          <RailTip label="Search">
            <button type="button" onClick={openSearch} aria-label="Search" className={iconButton}>
              <Icon icon={Search01Icon} />
            </button>
          </RailTip>
          <span aria-hidden className="my-1 h-px w-6 bg-border" />
          {pages.map((page) => (
            <RailTip key={page.key} label={page.name}>
              <FastLink
                href={page.href}
                aria-label={page.name}
                aria-current={pathname === page.href ? "page" : undefined}
                {...linkSound}
                className={cn(iconButton, pathname === page.href && "text-foreground")}
              >
                <Icon icon={pageIcons[page.key]} />
              </FastLink>
            </RailTip>
          ))}
          <span aria-hidden className="my-1 h-px w-6 bg-border" />
          <RailTip label="Components">
            <FastLink
              href={components[0].href}
              aria-label="Components"
              {...linkSound}
              className={cn(iconButton, pathname.startsWith("/components/") && "text-foreground")}
            >
              <Icon icon={CubeIcon} />
            </FastLink>
          </RailTip>
        </div>
      </div>
    </aside>
  );
}
