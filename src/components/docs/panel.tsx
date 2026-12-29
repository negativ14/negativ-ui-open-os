import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { Frame, FramePanel } from "@/components/ui/frame";
import { cn } from "@/lib/utils";

/** The strip at the top of a card, divided from the body by a line. */
export const frameBar = "flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 text-sm text-muted-foreground";

/** A short snippet with a title and a copy button. */
/** `wrap` is for sentences, such as a prompt: they break into lines instead of scrolling sideways. */
export function Snippet({ title, code, wrap = false, tall = false, className }: { title: string; code: string; wrap?: boolean; tall?: boolean; className?: string }) {
  return (
    <Frame className={cn("min-w-0", className)}>
      <div className={cn(frameBar, "pr-1")}>
        <span className="truncate font-mono">{title}</span>
        <CopyButton text={code} variant="ghost" aria-label={`Copy ${title}`} />
      </div>
      <FramePanel className="flex-1">
        <pre tabIndex={0} className={cn("p-4 focus-visible:-outline-offset-2 font-mono text-sm leading-6", wrap ? "wrap-anywhere whitespace-pre-wrap" : "overflow-x-auto", tall && "max-h-96 overflow-auto")}>
          <code>{code}</code>
        </pre>
      </FramePanel>
    </Frame>
  );
}

/** One titled part of a page. */
export function BlockSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-lg font-medium">{title}</h2>
      {children}
    </section>
  );
}
