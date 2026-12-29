import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 items-center rounded-sm border border-border px-1.5 font-sans text-sm text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
