"use client";

import { Cancel01Icon, Search01Icon, SidebarLeftIcon } from "@hugeicons/core-free-icons";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { openSearch } from "@/components/layout/search-command";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import type { LibraryNavComponent, LibraryNavPage } from "@/config/library-nav";
import { buttonSound } from "@/lib/sound";

import { LibraryNav } from "./library-nav";

/** Below lg the sidebar becomes a sheet, opened from this slim bar under the navbar. */
export function LibraryBar({ pages, components }: { pages: readonly LibraryNavPage[]; components: LibraryNavComponent[] }) {
  const pathname = usePathname();
  const [state, setState] = useState({ open: false, pathname });
  // Picking a page closes the sheet.
  if (state.pathname !== pathname) setState({ open: false, pathname });
  const setOpen = (open: boolean) => setState((prev) => ({ ...prev, open }));

  return (
    <div className="sticky top-topbar z-20 flex h-12 items-center justify-between border-b border-border bg-background px-3 sm:px-5 lg:hidden">
      <Dialog open={state.open} onOpenChange={setOpen}>
        <DialogTrigger {...buttonSound} className={buttonVariants({ variant: "ghost", size: "sm", className: "px-2.5 text-sm" })}>
          <Icon icon={SidebarLeftIcon} />
          Browse
        </DialogTrigger>
        <DialogBackdrop className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogContent className="fixed inset-y-0 left-0 z-50 m-0 flex h-dvh max-h-none w-72 max-w-[85vw] flex-col rounded-none border-r border-border bg-background p-0 text-foreground shadow-md transition-[translate,opacity] duration-280 ease-out-cubic data-ending-style:-translate-x-full data-starting-style:-translate-x-full motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:opacity-0">
          <div className="flex h-topbar shrink-0 items-center justify-between border-b border-border pr-3 pl-6">
            <DialogTitle className="text-base font-medium">Library</DialogTitle>
            <DialogClose aria-label="Close" {...buttonSound} className={buttonVariants({ variant: "ghost", size: "icon" })}>
              <Icon icon={Cancel01Icon} />
            </DialogClose>
          </div>
          <LibraryNav pages={pages} components={components} className="min-h-0 flex-1 px-3 pt-3" />
        </DialogContent>
      </Dialog>
      <button type="button" onClick={openSearch} aria-label="Search" className={buttonVariants({ variant: "ghost", size: "icon" })}>
        <Icon icon={Search01Icon} />
      </button>
    </div>
  );
}
