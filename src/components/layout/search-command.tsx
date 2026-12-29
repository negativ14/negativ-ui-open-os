"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useEffectEvent, useState, type ComponentType } from "react";

import { Icon } from "@/components/ui/icon";
import { Kbd } from "@/components/ui/kbd";
import { whenIdle } from "@/lib/idle";
import { loadSearchIndex, type SearchEntry } from "@/lib/search";

import type { SearchDialog } from "./search-dialog";

/** Sent by the search buttons to the one headless SearchCommand on the page. */
const OPEN_SEARCH = "negativ-ui:open-search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH));

interface SearchCommandProps {
  /** No button of its own: `openSearch` opens it (the library sidebar). */
  headless?: boolean;
}

type Loaded = { Dialog: ComponentType<React.ComponentProps<typeof SearchDialog>>; index: SearchEntry[] };

/**
 * Listens for ⌘K and holds the search button. The dialog and the list it searches
 * load once the page is idle (or on the first press), so no page waits for them.
 */
export function SearchCommand({ headless = false }: SearchCommandProps) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [openCount, setOpenCount] = useState(0);

  async function load() {
    if (loaded) return;
    try {
      const [{ SearchDialog }, index] = await Promise.all([import("./search-dialog"), loadSearchIndex()]);
      setLoaded((now) => now ?? { Dialog: SearchDialog, index });
    } catch {
      // Offline: the next press tries again.
    }
  }
  const open = () => {
    setOpenCount((count) => count + 1);
    void load();
  };

  const preload = useEffectEvent(() => void load());
  useEffect(() => whenIdle(preload), []);

  const onOpen = useEffectEvent(open);
  useEffect(() => {
    const onRequest = () => onOpen();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      onOpen();
    };
    window.addEventListener("keydown", onKeyDown);
    if (headless) window.addEventListener(OPEN_SEARCH, onRequest);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_SEARCH, onRequest);
    };
  }, [headless]);

  return (
    <>
      {!headless && (
        <button
          type="button"
          onClick={open}
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-border bg-background pr-1.5 pl-2.5 text-base text-muted-foreground shadow-xs transition hover:border-border-hover active:scale-[0.98] active:duration-100"
        >
          <Icon icon={Search01Icon} />
          <span className="flex-1 text-left">Search components…</span>
          <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
        </button>
      )}
      {loaded && <loaded.Dialog index={loaded.index} openCount={openCount} />}
    </>
  );
}
