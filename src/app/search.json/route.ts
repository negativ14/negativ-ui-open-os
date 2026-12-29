import { componentHref, components } from "@/config/components";
import { libraryPages } from "@/config/library-nav";
import type { SearchEntry } from "@/lib/search";

export const dynamic = "force-static";

export function GET() {
  const entries: SearchEntry[] = [
    ...libraryPages.map((page) => ({
      id: `page:${page.key}`,
      kind: "page" as const,
      slug: page.key,
      name: page.name,
      href: page.href,
      keywords: page.key === "mcp" ? "ai assistant claude cursor codex registry setup" : "start intro getting started",
      detail: "Docs",
    })),
    ...components.map((component) => ({
      id: `component:${component.slug}`,
      kind: "component" as const,
      slug: component.slug,
      name: component.name,
      href: componentHref(component.slug),
      keywords: component.description,
      detail: "Component",
    })),
  ];
  return Response.json(entries);
}
