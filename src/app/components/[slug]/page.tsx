import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";

import { CommandSnippet } from "@/components/docs/command-snippet";
import { BlockSection, Snippet } from "@/components/docs/panel";
import { SmallFooter } from "@/components/layout/small-footer";
import { Breadcrumb } from "@/components/library/breadcrumb";
import { BreadcrumbPager } from "@/components/library/breadcrumb-pager";
import { Container } from "@/components/ui/container";
import { Frame, FramePanel } from "@/components/ui/frame";
import { components, type ComponentSlug } from "@/config/components";
import { libraryComponents } from "@/config/library-nav";
import { siteConfig } from "@/config/site";
import WaterChartDemo from "@/demos/water-chart-demo";

const demos: Record<ComponentSlug, ComponentType> = {
  "water-chart": WaterChartDemo,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return components.map(({ slug }) => ({ slug }));
}

const find = (slug: string) => components.find((component) => component.slug === slug);

export async function generateMetadata({ params }: PageProps<"/components/[slug]">): Promise<Metadata> {
  const component = find((await params).slug);
  return component ? { title: component.name, description: component.description } : {};
}

export default async function ComponentPage({ params }: PageProps<"/components/[slug]">) {
  const component = find((await params).slug);
  if (!component) notFound();

  const Demo = demos[component.slug];
  // Read at build time, so the code on the page is the file the CLI installs.
  const source = await readFile(path.join(process.cwd(), "src/registry", `${component.slug}.tsx`), "utf8");

  return (
    <>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container className="pb-16">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
            <Breadcrumb
              trail={[{ name: "Components", href: "/" }]}
              current={component.name}
              aside={<BreadcrumbPager slug={component.slug} items={libraryComponents} />}
            />
            <header className="flex min-w-0 flex-col gap-1">
              <h1 className="text-[28px]/9 font-medium text-balance">{component.name}</h1>
              <p className="text-base text-pretty text-muted-foreground">{component.description}</p>
            </header>
            <Frame>
              <FramePanel className="flex min-h-80 items-center justify-center p-6">
                <Demo />
              </FramePanel>
            </Frame>
            <BlockSection title="Install">
              <CommandSnippet command={`shadcn@latest add ${siteConfig.url}/r/${component.slug}.json`} />
            </BlockSection>
            <BlockSection title="Use it">
              <Snippet title="example.tsx" code={component.usage} />
            </BlockSection>
            <BlockSection title="Props">
              <Frame>
                <FramePanel>
                  <dl className="divide-y divide-border">
                    {component.props.map((prop) => (
                      <div key={prop.name} className="flex flex-col gap-1 px-4 py-3 text-sm">
                        <dt className="flex min-w-0 flex-wrap items-baseline gap-x-3 font-mono">
                          <span className="font-medium">{prop.name}</span>
                          <span className="wrap-anywhere text-muted-foreground">{prop.type}</span>
                        </dt>
                        <dd className="text-pretty text-muted-foreground">{prop.note}</dd>
                      </div>
                    ))}
                  </dl>
                </FramePanel>
              </Frame>
            </BlockSection>
            <BlockSection title="Code">
              <Snippet title={`${component.slug}.tsx`} code={source.trimEnd()} tall />
            </BlockSection>
          </div>
        </Container>
      </main>
      <SmallFooter />
    </>
  );
}
