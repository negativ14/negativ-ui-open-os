"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Where the ball's centre sits, measured from the list's left edge. */
const CENTRE = 15;
const RADIUS = 3;
/** The canvas starts left of the ball and is wide enough for the grains' sideways swing. */
const LEFT = 4;
const WIDTH = 28;

/** The filings the ball breaks into: a place inside the disc and how late each one leaves. */
const GRAINS = Array.from({ length: 22 }, (_, i) => {
  const angle = i * 2.4;
  const reach = Math.sqrt((i + 0.5) / 22) * RADIUS;
  return { dx: Math.cos(angle) * reach, dy: Math.sin(angle) * reach, late: ((i * 37) % 22) / 22 };
});

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * The ball beside the open component. When another one is picked it breaks into grains, which stream
 * over and gather into a ball again. From or to a page with no ball, it only fades.
 * `index` is the row in the list this sits over, or -1.
 */
export function GrainBall({ index }: { index: number }) {
  const ball = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const previous = useRef(index);
  const frame = useRef(0);
  /** Where each grain is now, so a quick second click carries on from there. */
  const flying = useRef<{ x: number; y: number }[] | null>(null);
  // A page with no ball keeps it where it was while it fades out.
  const [row, setRow] = useState(Math.max(0, index));
  if (index >= 0 && index !== row) setRow(index);

  useLayoutEffect(() => {
    const from = previous.current;
    if (from === index) return;
    previous.current = index;

    const dot = ball.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!dot || !surface || !context) return;

    cancelAnimationFrame(frame.current);
    const interrupted = flying.current;
    flying.current = null;
    dot.style.opacity = "";
    dot.style.transition = "";
    context.clearRect(0, 0, surface.width, surface.height);

    const rows = surface.parentElement?.querySelectorAll<HTMLElement>("li");
    const start = rows?.[from];
    const end = rows?.[index];
    if (!start || !end || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const height = surface.parentElement!.offsetHeight;
    const scale = window.devicePixelRatio || 1;
    surface.width = WIDTH * scale;
    surface.height = height * scale;
    surface.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.fillStyle = getComputedStyle(dot).getPropertyValue("--color-blue-500");

    const x = CENTRE - LEFT;
    const startY = start.offsetTop + start.offsetHeight / 2;
    const endY = end.offsetTop + end.offsetHeight / 2;
    const origins = GRAINS.map((g, i) => interrupted?.[i] ?? { x: x + g.dx, y: startY + g.dy });
    const duration = Math.min(420, 300 + Math.abs(index - from) * 20);
    const began = performance.now();

    const disc = (cx: number, cy: number, radius: number) => {
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();
    };

    dot.style.transition = "none";
    dot.style.opacity = "0";

    const draw = (now: number) => {
      const p = clamp((now - began) / duration);
      context.clearRect(0, 0, WIDTH, height);

      // The old ball shrinks away as the grains come out of it.
      if (!interrupted && p < 0.2) {
        context.globalAlpha = 1;
        disc(x, startY, RADIUS * (1 - p / 0.2));
      }

      context.globalAlpha = interrupted ? 1 : clamp(p / 0.08);
      flying.current = GRAINS.map((g, i) => {
        const t = inOut(clamp((p - g.late * 0.3) / 0.65));
        const swing = Math.sin(t * Math.PI) * (g.late * 11 - 3);
        const origin = origins[i];
        const at = {
          x: origin.x + (x + g.dx - origin.x) * t + swing,
          y: origin.y + (endY + g.dy - origin.y) * t,
        };
        disc(at.x, at.y, 0.95);
        return at;
      });

      // The real ball takes over as the last grains arrive.
      const landed = clamp((p - 0.82) / 0.18);
      dot.style.opacity = String(landed);

      if (p < 1) {
        frame.current = requestAnimationFrame(draw);
        return;
      }
      context.clearRect(0, 0, WIDTH, height);
      flying.current = null;
      dot.style.opacity = "";
      // Restore the fade only after the full-strength ball has been painted.
      frame.current = requestAnimationFrame(() => {
        dot.style.transition = "";
      });
    };
    draw(began);
  }, [index]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute top-0 h-0"
        style={{ left: LEFT, width: WIDTH }}
      />
      <span
        ref={ball}
        aria-hidden
        className={cn(
          "nav-ball pointer-events-none absolute left-3 size-1.5 transition-opacity duration-100",
          index < 0 ? "opacity-0" : "opacity-100",
        )}
        // Rows are 2rem tall with 2px between them.
        style={{ top: `calc(${row} * (2rem + 2px) + 1rem - ${RADIUS}px)` }}
      />
    </>
  );
}
