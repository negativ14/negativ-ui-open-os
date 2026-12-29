import { Fragment, type ReactNode } from "react";

import { FastLink } from "@/components/ui/fast-link";
import { linkSound } from "@/lib/sound";

/**
 * "Blocks / Buttons / Press button". The last part is the current page and is not a link.
 * The first row of the page. Pages leave 40px between it and their content. `aside` sits at the right end.
 */
export function Breadcrumb({
  trail,
  current,
  aside,
}: {
  trail: { name: string; href: string }[];
  current: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 pt-6 text-sm font-medium text-muted-foreground">
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-x-2">
        {trail.map((item) => (
          <Fragment key={item.href}>
            <FastLink href={item.href} {...linkSound} className="transition hover:text-foreground">
              {item.name}
            </FastLink>
            <span aria-hidden>/</span>
          </Fragment>
        ))}
        <span aria-current="page" className="text-foreground">
          {current}
        </span>
      </nav>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
