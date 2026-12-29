"use client";

import { FastLink } from "@/components/ui/fast-link";
import { usePathname } from "next/navigation";

import { navSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/navigation";

/** Navbar link that highlights itself on its own route (and sub-routes). */
export function NavLink({ item, className }: { item: NavItem; className?: string }) {
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <FastLink
      href={item.href}
      {...navSound}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "rounded-lg px-3 py-1.5 text-base font-medium transition active:scale-[0.98] active:duration-100",
        isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      {item.title}
    </FastLink>
  );
}
