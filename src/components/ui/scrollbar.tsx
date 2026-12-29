"use client";

import { type RefObject, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

const MIN_THUMB = 40;
const IDLE_MS = 900;

/**
 * The site's own scrollbar: a slim thumb over the right edge, no track. It shows
 * while you scroll or point at the edge, then fades, and takes no room, so
 * nothing lines up differently when a page is long. Drag it, or click the edge to jump.
 * Follows `target`, or the window without one. Mouse and trackpad only: touch
 * keeps its native bar. The default bar it replaces is hidden in globals.css.
 */
export function Scrollbar({ target, className }: { target?: RefObject<HTMLElement | null>; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = track.current!;
    const grip = thumb.current!;
    const el = target?.current ?? document.documentElement;
    const events: HTMLElement | Window = target?.current ?? window;

    const measure = () => {
      const room = bar.clientHeight;
      const range = el.scrollHeight - el.clientHeight;
      const size = Math.max(MIN_THUMB, Math.round((room * el.clientHeight) / el.scrollHeight));
      return { range, size, travel: room - size };
    };
    const draw = () => {
      // Reads through `visibility`, not `display`: a hidden bar still has a height to measure.
      const { range, size, travel } = measure();
      const needed = range > 1 && travel > 0;
      bar.style.visibility = needed ? "" : "hidden";
      if (!needed) return;
      const progress = Math.min(1, Math.max(0, el.scrollTop / range));
      grip.style.height = `${size}px`;
      grip.style.translate = `0 ${Math.round(progress * travel)}px`;
    };

    let idle = 0;
    const onScroll = () => {
      draw();
      bar.dataset.active = "";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => delete bar.dataset.active, IDLE_MS);
    };

    // Where on the thumb it is held. Null while nothing is dragged.
    let held: number | null = null;
    const moveTo = (y: number) => {
      const { range, travel } = measure();
      const top = y - bar.getBoundingClientRect().top - (held ?? 0);
      if (travel > 0) el.scrollTo({ top: (top / travel) * range, behavior: "instant" });
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      // No text selection while dragging, and the focus stays where it was.
      event.preventDefault();
      const box = grip.getBoundingClientRect();
      const onGrip = event.clientY >= box.top && event.clientY <= box.bottom;
      held = onGrip ? event.clientY - box.top : box.height / 2;
      bar.setPointerCapture(event.pointerId);
      bar.dataset.dragging = "";
      if (!onGrip) moveTo(event.clientY);
    };
    const onMove = (event: PointerEvent) => {
      if (held !== null) moveTo(event.clientY);
    };
    const onUp = () => {
      held = null;
      delete bar.dataset.dragging;
    };

    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(el);
    resize.observe(bar);
    for (const child of target ? el.children : [document.body]) resize.observe(child);
    events.addEventListener("scroll", onScroll, { passive: true });
    bar.addEventListener("pointerdown", onDown);
    bar.addEventListener("pointermove", onMove);
    bar.addEventListener("lostpointercapture", onUp);
    return () => {
      onUp();
      window.clearTimeout(idle);
      delete bar.dataset.active;
      resize.disconnect();
      events.removeEventListener("scroll", onScroll);
      bar.removeEventListener("pointerdown", onDown);
      bar.removeEventListener("pointermove", onMove);
      bar.removeEventListener("lostpointercapture", onUp);
    };
  }, [target]);

  return (
    <div
      ref={track}
      aria-hidden
      data-scrollbar
      style={{ visibility: "hidden" }}
      className={cn(
        "group/bar inset-y-1 right-0 hidden w-3 touch-none opacity-0 transition-opacity duration-200 select-none hover:opacity-100 data-active:opacity-100 data-dragging:opacity-100 pointer-fine:block",
        target ? "absolute z-10" : "fixed z-40",
        className,
      )}
    >
      <span
        ref={thumb}
        className="absolute top-0 right-[3px] w-1 rounded-full bg-border transition-colors group-hover/bar:bg-border-strong group-data-dragging/bar:bg-border-strong"
      />
    </div>
  );
}
