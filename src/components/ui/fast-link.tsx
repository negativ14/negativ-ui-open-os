"use client";

import Link from "next/link";
import { type ComponentProps, useEffect, useRef, useState } from "react";

import { isExternal } from "@/lib/links";

/** How long the mouse rests on a link before its page loads: running down a list loads nothing. */
const REST_MS = 50;

type FastLinkProps = Omit<ComponentProps<typeof Link>, "href" | "prefetch"> & {
  href: string;
  /** `false`: never load ahead (checkout, downloads). */
  prefetch?: false;
};

/**
 * The site's link. A plain Link loads something for every link on screen, and each of those is a request to
 * the server. This one loads the whole page, but only when a mouse rests on the link, or a finger or the keyboard
 * reaches it. So the page is ready at the click, and links nobody goes near cost nothing.
 */
export function FastLink({ href, prefetch, onPointerEnter, onPointerLeave, onPointerDown, onTouchStart, onFocus, ...props }: FastLinkProps) {
  const [near, setNear] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const skip = prefetch === false || isExternal(href);

  useEffect(() => () => clearTimeout(rest.current), []);

  const approach = () => {
    clearTimeout(rest.current);
    if (near || skip) return;
    setNear(true);
  };

  return (
    <Link
      href={href}
      prefetch={near}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          clearTimeout(rest.current);
          rest.current = setTimeout(approach, REST_MS);
        }
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        clearTimeout(rest.current);
        onPointerLeave?.(event);
      }}
      onPointerDown={(event) => {
        approach();
        onPointerDown?.(event);
      }}
      onTouchStart={(event) => {
        approach();
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        approach();
        onFocus?.(event);
      }}
      {...props}
    />
  );
}
