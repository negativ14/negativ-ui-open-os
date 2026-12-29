import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { FastLink } from "@/components/ui/fast-link";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";
import { linkSound } from "@/lib/sound";

type Item = { slug: string; name: string; href: string };

/**
 * "1 of 10" with previous and next arrows, at the right of the breadcrumb: step through the library
 * without going back to the list. Left out on phones, where the breadcrumb needs the whole line.
 */
export function BreadcrumbPager({ slug, items }: { slug: string; items: Item[] }) {
  const total = items.length;
  const index = items.findIndex((item) => item.slug === slug);
  if (index < 0 || total < 2) return null;

  const steps = [
    { label: "Previous", item: items[(index - 1 + total) % total], icon: ArrowLeft01Icon },
    { label: "Next", item: items[(index + 1) % total], icon: ArrowRight01Icon },
  ];

  return (
    <nav aria-label="Previous and next" className="hidden items-center gap-3 sm:flex">
      <span className="tabular-nums">
        {index + 1} of {total}
      </span>
      {/* The arrows are 28px tall; the negative margin keeps the strip at one text line. */}
      <span className="-my-0.5 -mr-1.5 flex">
        {steps.map(({ label, item, icon }) => (
          <Tooltip key={label} label={item.name} align="end">
            <FastLink
              href={item.href}
              aria-label={`${label}: ${item.name}`}
              {...linkSound}
              className="flex size-7 items-center justify-center rounded-md transition-colors hover:bg-muted hover:text-foreground"
            >
              <Icon icon={icon} />
            </FastLink>
          </Tooltip>
        ))}
      </span>
    </nav>
  );
}
