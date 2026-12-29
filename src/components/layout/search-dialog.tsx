"use client";

import { ArrowDown02Icon, ArrowUp02Icon, CornerDownLeftIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

import { Icon, type IconGlyph } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { siteConfig } from "@/config/site";
import { externalLinkProps } from "@/lib/links";
import { readRecent, rememberRecent, searchLibrary, type SearchEntry } from "@/lib/search";
import { play } from "@/lib/sound-player";
import { cn } from "@/lib/utils";

import { SearchThumb } from "./search-thumb";

/** Next does not export this enum's values. "full": the whole page, not only the shared frame. */
type PrefetchKind = NonNullable<Parameters<ReturnType<typeof useRouter>["prefetch"]>[1]>["kind"];

interface SearchDialogProps {
  index: SearchEntry[];
  /** Goes up by one each time something asks for the search. */
  openCount: number;
}

/** A key cap with a real icon instead of a text glyph, so it sits centred and matches the icon stroke. */
function KeyIcon({ icon, label, className }: { icon: IconGlyph; label: string; className?: string }) {
  return (
    <Kbd aria-label={label} className={cn("size-6 justify-center px-0", className)}>
      <Icon icon={icon} size="sm" />
    </Kbd>
  );
}

/** Underlines the part of a name that matches the query. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const start = q ? text.toLowerCase().indexOf(q) : -1;
  if (start < 0) return text;
  return (
    <>
      {text.slice(0, start)}
      <mark className="bg-transparent text-foreground underline decoration-foreground/40 decoration-2 underline-offset-4">
        {text.slice(start, start + q.length)}
      </mark>
      {text.slice(start + q.length)}
    </>
  );
}

/**
 * ⌘K search over the whole library, on the native <dialog>. Loaded by `SearchCommand`.
 * Results on top, keyboard hints at the bottom.
 */
export function SearchDialog({ index: entries, openCount }: SearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const listId = useId();

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<SearchEntry[]>([]);

  // With no query: recently opened first, then everything grouped by kind.
  const results = searchLibrary(entries, query);
  const recentShown = recent;
  const recentIds = new Set(recentShown.map((entry) => entry.id));
  const sections = query.trim()
    ? results.length
      ? [{ label: "Results", entries: results }]
      : []
    : [
        ...(recentShown.length ? [{ label: "Recent", entries: recentShown }] : []),
        ...(["page", "component"] as const)
          .map((kind) => ({
            label: { page: "Get started", component: "Components" }[kind],
            entries: results.filter((entry) => entry.kind === kind && !recentIds.has(entry.id)),
          }))
          .filter((section) => section.entries.length > 0),
      ];
  const flat = sections.flatMap((section) => section.entries);
  const activeIndex = Math.min(active, flat.length - 1);
  const current = flat[activeIndex];

  // The highlighted result is most likely the next page: have it ready before Enter. Waits for a short stop,
  // so typing or running down the list does not fetch every row on the way.
  const likely = query.trim() || active > 0 ? current?.href : undefined;
  useEffect(() => {
    if (!likely) return;
    const timer = setTimeout(() => {
      router.prefetch(likely, { kind: "full" as PrefetchKind });
    }, 80);
    return () => clearTimeout(timer);
  }, [likely, router]);

  /**
   * Sound: open and close are subtle because a palette opens many times a day.
   * Picking a result plays what happens next instead of the close.
   */
  const silentClose = useRef(false);

  const openDialog = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setActive(0);
    setRecent(readRecent(entries));
    dialog.showModal();
    play("open", { emphasis: "subtle" });
  };
  const closeDialog = () => dialogRef.current?.close();

  const select = (entry: SearchEntry) => {
    rememberRecent(entry.id);
    silentClose.current = true;
    closeDialog();
    play("tap");
    router.push(entry.href);
  };

  const onDialogClose = () => {
    setQuery("");
    if (!silentClose.current) play("close", { emphasis: "subtle" });
    silentClose.current = false;
  };

  const moveTo = (index: number) => {
    setActive(index);
    // The list scrolls itself (not smoothly) so the highlighted row stays in view.
    requestAnimationFrame(() =>
      listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" }),
    );
  };

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const count = flat.length;
    if (event.key === "ArrowDown" && count) {
      event.preventDefault();
      moveTo((activeIndex + 1) % count);
    } else if (event.key === "ArrowUp" && count) {
      event.preventDefault();
      moveTo((activeIndex - 1 + count) % count);
    } else if (event.key === "Enter" && current) {
      event.preventDefault();
      select(current);
    }
  };

  // Runs in the same tick as the press that asked, so phones still raise the keyboard.
  const open = useEffectEvent(openDialog);
  useLayoutEffect(() => {
    if (openCount > 0) open();
  }, [openCount]);

  let rowIndex = -1;

  return (
      <dialog
        ref={dialogRef}
        onClose={onDialogClose}
        onClick={(event) => event.target === dialogRef.current && closeDialog()}
        className="m-auto mt-[12vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-xl border border-border bg-popover p-0 text-foreground shadow-md backdrop:bg-black/40 motion-dialog"
      >
        {/* Search field */}
        <div className="flex items-center gap-2 px-4">
          <Icon icon={Search01Icon} className="text-muted-foreground" />
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={current ? `${listId}-${current.id}` : undefined}
            data-cuelume-type=""
            data-cuelume-emphasis="subtle"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Search components…"
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          <Kbd>Esc</Kbd>
        </div>
        {/* Results */}
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Results"
          className="max-h-96 overflow-y-auto scrollbar-slim border-t border-border px-2 pb-2"
        >
          {flat.length === 0 && (
            <div className="flex flex-col items-center gap-1 px-4 py-10 text-center text-base">
              <span>No matches for &ldquo;{query}&rdquo;.</span>
              <span className="text-muted-foreground">
                Want it added?{" "}
                <a
                  href={`${siteConfig.links.github}/issues`}
                  {...externalLinkProps(siteConfig.links.github)}
                  data-cuelume-tap=""
                  className="text-foreground underline decoration-border-strong underline-offset-4 transition hover:decoration-foreground"
                >
                  Open an issue on GitHub
                </a>
              </span>
            </div>
          )}
          {sections.map((section) => (
            <Fragment key={section.label}>
              <div role="presentation" className="px-2.5 pt-3 pb-1 text-base text-muted-foreground">
                {section.label}
              </div>
              {section.entries.map((entry) => {
                rowIndex += 1;
                const index = rowIndex;
                const isActive = index === activeIndex;
                return (
                  <button
                    key={`${section.label}-${entry.id}`}
                    id={isActive ? `${listId}-${entry.id}` : undefined}
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={isActive}
                    data-active={isActive}
                    onMouseMove={() => index !== activeIndex && setActive(index)}
                    onClick={() => select(entry)}
                    // Row highlight and ↵ hint switch instantly, never fade: fading one row out while the next fades in
                    // triggers a one-frame Chrome compositor glitch that flashes the colour on the wrong row,
                    // and a fade would trail behind fast arrowing anyway.
                    className={cn(
                      "flex h-11 w-full items-center gap-3 rounded-lg px-2.5 text-left",
                      isActive && "bg-muted dark:bg-border",
                    )}
                  >
                    <SearchThumb entry={entry} />
                    <span className="min-w-0 flex-1 truncate text-base font-medium">
                      <Highlight text={entry.name} query={query} />
                    </span>
                    <span className="shrink-0 text-base text-muted-foreground">
                      {entry.detail}
                    </span>
                    <KeyIcon icon={CornerDownLeftIcon} label="Enter" className={isActive ? "opacity-100" : "opacity-0"} />
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>

        {/* Keyboard hints */}
        <div className="flex items-center gap-4 border-t border-border bg-muted/40 px-4 py-2.5 text-base text-muted-foreground dark:bg-background/40">
          <span className="flex items-center gap-1.5">
            <KeyIcon icon={ArrowUp02Icon} label="Up" />
            <KeyIcon icon={ArrowDown02Icon} label="Down" />
            Move
          </span>
          <span className="flex items-center gap-1.5">
            <KeyIcon icon={CornerDownLeftIcon} label="Enter" />
            Open
          </span>
          <span className="ml-auto tabular-nums">
            {flat.length} {flat.length === 1 ? "result" : "results"}
          </span>
        </div>
      </dialog>
  );
}
