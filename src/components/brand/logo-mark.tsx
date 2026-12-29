"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** How far the eyes travel toward the cursor, as a fraction of the mark's width. */
const GAZE_RANGE = 0.1;
/** Eyes sit high on the face, so they travel less vertically to stay inside it. */
const GAZE_VERTICAL = 0.45;
/** How far the whole mark leans toward a nearby cursor, as a fraction of its width. */
const MAGNET_RANGE = 0.12;
/** Distance (in mark widths) at which the magnetic pull starts. */
const MAGNET_RADIUS = 2.5;

/**
 * The face: a true superellipse (|x|^4 + |y|^4 = 1) in a 100×100 box.
 * Drawn as SVG instead of CSS corner-shape so it's the same squircle in every browser.
 */
export const SQUIRCLE = (() => {
  const n = 4;
  const steps = 96;
  const points = Array.from({ length: steps }, (_, i) => {
    const t = (i / steps) * 2 * Math.PI;
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    const x = 50 + 50 * Math.sign(cos) * Math.abs(cos) ** (2 / n);
    const y = 50 + 50 * Math.sign(sin) * Math.abs(sin) ** (2 / n);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
})();

/**
 * The Negativ UI mark: a squircle face with two eyes.
 * The eyes blink at random intervals and follow the cursor; the mark leans
 * toward the cursor when it comes close. The face is the brand blue with a
 * darker 1px ring and white eyes, in both themes; `skin` covers it with tiles.
 * Both effects are off when the visitor prefers reduced motion.
 */
export function LogoMark({
  className,
  skin,
}: {
  className?: string;
  /** Covers the face's fill, e.g. with mirror tiles (drawn under the eyes, in the 100×100 squircle space). */
  skin?: ReactNode;
}) {
  const markRef = useRef<HTMLSpanElement>(null);
  const eyesRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mark = markRef.current;
    const eyes = eyesRef.current;
    if (!mark || !eyes) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    // Blink: close for 120ms at a random 2.5–6s interval, occasionally twice.
    const blink = (then: () => void) => {
      eyes.dataset.blink = "";
      later(() => {
        delete eyes.dataset.blink;
        then();
      }, 120);
    };
    const scheduleBlink = () =>
      later(() => {
        if (Math.random() < 0.2) blink(() => later(() => blink(scheduleBlink), 160));
        else blink(scheduleBlink);
      }, 2500 + Math.random() * 3500);
    scheduleBlink();

    // Gaze + magnetic lean, batched to one update per frame.
    let frame = 0;
    const onPointerMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = mark.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const distance = Math.hypot(dx, dy) || 1;

        const gaze = rect.width * GAZE_RANGE * Math.min(distance / (rect.width * 4), 1);
        eyes.style.transform = `translate(${(dx / distance) * gaze}px, ${(dy / distance) * gaze * GAZE_VERTICAL}px)`;

        const radius = rect.width * MAGNET_RADIUS;
        const pull = distance < radius ? rect.width * MAGNET_RANGE * (1 - distance / radius) : 0;
        mark.style.transform = `translate(${(dx / distance) * pull}px, ${(dy / distance) * pull}px)`;
      });
    };
    const recenter = () => {
      eyes.style.transform = "";
      mark.style.transform = "";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", recenter);
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", recenter);
    };
  }, []);

  return (
    <span
      ref={markRef}
      aria-hidden
      className={cn("relative inline-flex size-5 shrink-0 transition-transform duration-300", className)}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
        <path d={SQUIRCLE} fill="var(--accent)" stroke="var(--color-blue-800)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {skin}
      {/* Eyes are centered 40% from the top, a little above the middle, so the face reads friendly, not long. */}
      <span
        ref={eyesRef}
        className="group/eyes absolute inset-x-0 top-[24%] flex h-[32%] justify-center gap-[16%] transition-transform duration-300"
      >
        <span className="h-full w-[14%] rounded-full bg-white [corner-shape:round] transition-[scale] duration-75 group-data-blink/eyes:scale-y-[0.12]" />
        <span className="h-full w-[14%] rounded-full bg-white [corner-shape:round] transition-[scale] duration-75 group-data-blink/eyes:scale-y-[0.12]" />
      </span>
    </span>
  );
}
