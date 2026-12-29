import type { ReactNode } from "react";

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="flex flex-col gap-10">{children}</ol>;
}

export function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col gap-3">
      <h2 className="flex items-start gap-2.5 text-lg font-medium">
        <span aria-hidden className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-sm text-muted-foreground tabular-nums">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </li>
  );
}

/** A file name or command inside a sentence. */
export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">{children}</code>;
}
