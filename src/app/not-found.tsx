import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center outline-none">
      <h1 className="text-[28px]/9 font-medium">Page not found</h1>
      <p className="text-muted-foreground">That address does not lead anywhere.</p>
      <ButtonLink href="/" variant="outline" size="sm">
        Back to the start
      </ButtonLink>
    </main>
  );
}
