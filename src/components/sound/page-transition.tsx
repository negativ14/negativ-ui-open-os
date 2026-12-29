"use client";

import { usePathname } from "next/navigation";
import { Component, createRef, type ReactNode } from "react";

/** The old page lifts off quickly… */
const OUT = { duration: 45, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" } as const;
/** …and the new one is laid down more slowly, starting as the old one is nearly gone. */
const IN = { duration: 110, delay: 20, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", fill: "backwards" } as const;
const LIFT = 3;
const DROP = 4;

/** A still copy of the page being left, and where it was on screen. */
type Sheet = { copy: HTMLElement; top: number; left: number; width: number; height: number };

interface Props {
  path: string;
  children: ReactNode;
}

/**
 * A class, because only `getSnapshotBeforeUpdate` can look at the old page after the new one is
 * rendered but before it replaces the old one on screen.
 */
class PeelTransition extends Component<Props> {
  private page = createRef<HTMLDivElement>();
  private cover: HTMLElement | null = null;

  getSnapshotBeforeUpdate(before: Props): Sheet | null {
    const page = this.page.current;
    if (before.path === this.props.path || !page) return null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const box = page.getBoundingClientRect();
    return { copy: page.cloneNode(true) as HTMLElement, top: box.top, left: box.left, width: box.width, height: box.height };
  }

  componentDidUpdate(_: Props, __: unknown, sheet: Sheet | null) {
    if (!sheet) return;
    this.cover?.remove();

    // Starts under the navbar, so a scrolled page never slides over it.
    const under = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const cover = document.createElement("div");
    cover.inert = true;
    cover.dataset.peel = "";
    cover.setAttribute("aria-hidden", "true");
    cover.style.cssText = `position:fixed;top:${under}px;bottom:0;left:${sheet.left}px;width:${sheet.width}px;overflow:hidden;pointer-events:none;z-index:1`;

    // The page's layout follows its column's width, so the copy gets a column of the same width.
    const column = document.createElement("div");
    column.className = "@container flex flex-col";
    column.style.cssText = `position:absolute;top:${sheet.top - under}px;left:0;width:${sheet.width}px;height:${sheet.height}px`;
    column.append(sheet.copy);
    cover.append(column);
    document.body.append(cover);
    this.cover = cover;

    column.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: `translateY(-${LIFT}px)` },
      ],
      OUT,
    ).onfinish = () => cover.remove();

    this.page.current?.animate(
      [
        { opacity: 0, transform: `translateY(${DROP}px)` },
        { opacity: 1, transform: "translateY(0)" },
      ],
      IN,
    );
  }

  componentWillUnmount() {
    this.cover?.remove();
  }

  render() {
    return (
      // Kept on its own layer, so text isn't redrawn when the move ends.
      <div ref={this.page} className="flex flex-1 flex-col will-change-transform">
        {this.props.children}
      </div>
    );
  }
}

/**
 * Changes page like peeling off a sheet: the old one fades as it lifts, the new one fades up into
 * place. Every move is whole pixels and ends at zero, so nothing settles. Skips the first load and
 * reduced motion, and never remounts the page.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <PeelTransition path={usePathname()}>{children}</PeelTransition>;
}
