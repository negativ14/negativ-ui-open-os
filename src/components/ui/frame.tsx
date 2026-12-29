import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Icon } from "./icon";

/** A bordered card. */
export function Frame({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col overflow-hidden rounded-xl border border-border shadow-xs", className)} {...props} />;
}

/** The strip above or below a card's body: name, an optional icon before it, and something on the right. */
export function FrameLabel({ icon, title, children }: { icon?: ComponentProps<typeof Icon>["icon"]; title: string; children?: ReactNode }) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-2 border-border px-4 text-sm not-first:border-t not-last:border-b">
      {icon && <Icon icon={icon} className="shrink-0 text-muted-foreground max-[23rem]:hidden" />}
      <span className="min-w-0 truncate font-medium">{title}</span>
      {children && <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">{children}</span>}
    </div>
  );
}

/** The body of a card. */
export function FramePanel({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("relative", className)} {...props} />;
}
