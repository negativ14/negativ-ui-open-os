import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { SmallFooter } from "@/components/layout/small-footer";
import { Breadcrumb } from "@/components/library/breadcrumb";

/** The frame every docs page shares: breadcrumb, title, one line, content. Introduction, at `/`, is the first page. */
export function DocsPage({ title, lead, href, children }: { title: string; lead: string; href: string; children: ReactNode }) {
  return (
    <>
      <main id="main" tabIndex={-1} className="outline-none flex-1">
        <Container className="pb-16">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
            <Breadcrumb trail={href === "/" ? [] : [{ name: "Docs", href: "/" }]} current={title} />
            <header className="flex min-w-0 flex-col gap-1">
              <h1 className="text-[28px]/9 font-medium text-balance">{title}</h1>
              <p className="text-base text-pretty text-muted-foreground">{lead}</p>
            </header>
            {children}
          </div>
        </Container>
      </main>
      <SmallFooter />
    </>
  );
}
