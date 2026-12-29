import { ArrowRight01Icon, Moon02Icon, SourceCodeIcon, WaveIcon } from "@hugeicons/core-free-icons";

import { DocsPage } from "@/components/docs/docs-page";
import { BlockSection } from "@/components/docs/panel";
import { FastLink } from "@/components/ui/fast-link";
import { Icon } from "@/components/ui/icon";
import { components, componentHref } from "@/config/components";
import { siteConfig } from "@/config/site";
import { linkSound } from "@/lib/sound";

const start = [
  ...components.map((component) => ({ name: component.name, text: component.description, href: componentHref(component.slug) })),
  { name: "Set up MCP", text: "Let your AI find and add components for you.", href: "/mcp" },
];

const points = [
  { icon: WaveIcon, title: "Real physics", text: "Water, magnets, sand: each component starts from something in the real world." },
  { icon: Moon02Icon, title: "Light and dark", text: "Both themes are built in. Nothing to configure." },
  { icon: SourceCodeIcon, title: "Your code", text: "The file is copied into your project. Change anything you like." },
];

export default function IntroductionPage() {
  return (
    <DocsPage title="Introduction" lead={siteConfig.description} href="/">
      <BlockSection title="Start here">
        <ul className="grid gap-3 sm:grid-cols-2">
          {start.map((item) => (
            <li key={item.href} className="flex">
              <FastLink
                href={item.href}
                {...linkSound}
                className="group flex w-full items-start justify-between gap-3 rounded-xl border border-border p-4 shadow-xs transition-colors hover:border-border-hover"
              >
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-base font-medium">{item.name}</span>
                  <span className="text-sm text-pretty text-muted-foreground">{item.text}</span>
                </span>
                <Icon icon={ArrowRight01Icon} className="mt-1 shrink-0 text-muted-foreground" />
              </FastLink>
            </li>
          ))}
        </ul>
      </BlockSection>
      <BlockSection title="What you get">
        <ul className="grid gap-6 sm:grid-cols-3">
          {points.map((point) => (
            <li key={point.title} className="flex flex-col gap-1.5">
              <Icon icon={point.icon} className="mb-1 size-5 text-muted-foreground" />
              <h3 className="text-base font-medium">{point.title}</h3>
              <p className="text-sm text-pretty text-muted-foreground">{point.text}</p>
            </li>
          ))}
        </ul>
      </BlockSection>
    </DocsPage>
  );
}
