import { componentHref, components } from "@/config/components";

export const libraryPages = [
  { key: "introduction", name: "Introduction", href: "/" },
  { key: "mcp", name: "MCP", href: "/mcp" },
] as const;

export const libraryComponents = components.map((component) => ({
  slug: component.slug,
  name: component.name,
  href: componentHref(component.slug),
}));

export type LibraryNavPage = (typeof libraryPages)[number];
export type LibraryNavComponent = (typeof libraryComponents)[number];
