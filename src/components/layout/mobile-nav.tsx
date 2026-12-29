"use client";

import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { libraryPages } from "@/config/library-nav";
import { cn } from "@/lib/utils";

import { NavLink } from "./nav-link";
import { StarButton } from "./star-button";

/** Menu button + dropdown panel for small screens. Closes on navigation, Escape and an outside press. */
export function MobileNav() {
  const pathname = usePathname();
  const [state, setState] = useState({ open: false, pathname });

  if (state.pathname !== pathname) {
    setState({ open: false, pathname });
  }

  const open = state.open;
  const toggle = () => setState((prev) => ({ ...prev, open: !prev.open }));
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setState((prev) => ({ ...prev, open: false }));
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      // The panel goes inert, so focus returns to the menu button rather than falling to <body>.
      rootRef.current?.querySelector("button")?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="md:hidden">
      <Button variant="ghost" size="icon" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={toggle}>
        <Icon icon={open ? Cancel01Icon : Menu01Icon} />
      </Button>
      <nav
        inert={!open}
        className={cn(
          // A short move on the gentle ease-out (no long tail), whole-pixel 8px, kept on its own layer
          // so the links never redraw or creep when it lands. A CSS transition, so a quick re-toggle reverses mid-way.
          "absolute inset-x-0 top-full flex flex-col gap-1 border-b border-border bg-background px-4 py-3 transition-[opacity,translate] duration-220 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] will-change-[opacity,translate]",
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0 motion-reduce:translate-y-0",
        )}
      >
        {libraryPages.map((page) => (
          <NavLink key={page.key} item={{ title: page.name, href: page.href }} className="text-base" />
        ))}
        {/* Phones hide the navbar's star button, so the menu carries it. */}
        <StarButton className="mt-2 sm:hidden" />
      </nav>
    </div>
  );
}
