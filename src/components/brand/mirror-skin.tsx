"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";

import { SQUIRCLE } from "./logo-mark";

/**
 * The mascot's face: a mirror ball of small tiles in the primary button's dark
 * blue (the footer wordmark's palette), with a white light on its top left.
 * Each tile sits at its own angle, and tiles glitter one after another.
 */

/** How strongly tiles shrink toward the edges (0 = flat grid). */
const CURVE = 1.15;
const GAP = 0.7;
/** Where the white light lands, and how far it spreads, in the 100×100 face. */
const LIGHT = { x: 14, y: 12, radius: 37 };
/** The eyes' area: tiles here never glitter, so the white eyes stay readable. */
const EYES = { left: 20, right: 80, top: 18, bottom: 62 };

/** Same tiles on every render and every machine. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** The button blue (#2563eb) sits in the middle: deep shadow below it, white light above. */
const RAMP = ["#15369b", "#1d4ed8", "#2563eb", "#5b93f7", "#bcd6ff", "#ffffff"];
function shade(t: number) {
  const v = Math.min(Math.max(t, 0), 0.999) * (RAMP.length - 1);
  const i = Math.floor(v);
  const mix = (a: string, b: string, k: number) =>
    "#" +
    [1, 3, 5]
      .map((p) => {
        const c = Math.round(
          parseInt(a.slice(p, p + 2), 16) * (1 - k) +
            parseInt(b.slice(p, p + 2), 16) * k,
        );
        return c.toString(16).padStart(2, "0");
      })
      .join("");
  return mix(RAMP[i], RAMP[i + 1], v - i);
}

type Tile = {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  sweep: number;
  glint: number | null;
};

/** Built once per tile count: 13 a side for the large mark, fewer for small ones so tiles stay visible. */
const tileCache = new Map<number, Tile[]>();
function tilesFor(TILES_PER_SIDE: number): Tile[] {
  const cached = tileCache.get(TILES_PER_SIDE);
  if (cached) return cached;
  const rand = seeded(2026);
  // Rounded, because Math.sin differs in its last digit between the server and the browser.
  const round = (n: number) => Math.round(n * 100) / 100;
  const edge = (i: number) =>
    round(50 + 50 * (Math.sin((-1 + (2 * i) / TILES_PER_SIDE) * CURVE) / Math.sin(CURVE)));
  const tiles: Tile[] = [];
  for (let row = 0; row < TILES_PER_SIDE; row++) {
    for (let col = 0; col < TILES_PER_SIDE; col++) {
      const x0 = edge(col);
      const x1 = edge(col + 1);
      const y0 = edge(row);
      const y1 = edge(row + 1);
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const light = Math.max(0, 1 - Math.hypot(cx - LIGHT.x, cy - LIGHT.y) / LIGHT.radius);
      // Mirrors don't shade smoothly: each tile is a little off-angle, so brightness jumps tile to tile.
      const t = 0.38 - ((cx + cy) / 200) * 0.2 + light * 0.72 + (rand() - 0.5) * 0.26;
      const onEyes = cx > EYES.left && cx < EYES.right && cy > EYES.top && cy < EYES.bottom;
      const glitters = rand() < 0.3;
      const start = rand() * 5;
      tiles.push({
        x: round(x0 + GAP / 2),
        y: round(y0 + GAP / 2),
        w: round(x1 - x0 - GAP),
        h: round(y1 - y0 - GAP),
        fill: shade(t),
        sweep: (col + row) / (2 * TILES_PER_SIDE),
        // About one tile in three glitters now and then, each on its own clock.
        glint: glitters && !onEyes ? start : null,
      });
    }
  }
  tileCache.set(TILES_PER_SIDE, tiles);
  return tiles;
}

const noSubscribe = () => () => {};
const prefersReduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function MirrorSkin({ tiles = 13 }: { tiles?: number }) {
  const TILES = tilesFor(tiles);
  const base = useId().replace(/[^a-zA-Z0-9]/g, "");
  const clip = `clip-${base}`;
  const sphere = `sphere-${base}`;
  const hot = `hot-${base}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const still = useSyncExternalStore(noSubscribe, prefersReduced, () => true);

  // Easter egg: hovering the mark sends a flash of light across the tiles, top left to bottom right.
  useEffect(() => {
    const svg = svgRef.current;
    const host = svg?.closest("a") ?? svg?.parentElement;
    if (!svg || !host || still) return;
    const flashes = Array.from(
      svg.querySelectorAll<SVGRectElement>("[data-sweep]"),
    );
    const onEnter = () => {
      for (const el of flashes) {
        el.animate([{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0 }], {
          duration: 420,
          delay: Number(el.dataset.sweep) * 700,
          easing: "ease-out",
        });
      }
    };
    host.addEventListener("pointerenter", onEnter);
    return () => host.removeEventListener("pointerenter", onEnter);
  }, [still]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 100 100"
      className="absolute inset-0 size-full overflow-visible"
      aria-hidden
    >
      <defs>
        <clipPath id={clip}>
          <path d={SQUIRCLE} />
        </clipPath>
        {/* Darkens toward the rim, so the flat squircle reads as a ball. */}
        <radialGradient id={sphere} cx="0.42" cy="0.4" r="0.68">
          <stop offset="0.55" stopColor="#0b1f66" stopOpacity="0" />
          <stop offset="1" stopColor="#0b1f66" stopOpacity="0.4" />
        </radialGradient>
        <radialGradient id={hot} cx="0.14" cy="0.12" r="0.28">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {/* Grout between the mirrors. */}
        <rect width="100" height="100" fill="#0f2a7a" />
        {TILES.map((tile, i) => (
          <rect
            key={i}
            x={tile.x}
            y={tile.y}
            width={tile.w}
            height={tile.h}
            rx="0.5"
            fill={tile.fill}
          />
        ))}
        <rect width="100" height="100" fill={`url(#${sphere})`} />
        <rect width="100" height="100" fill={`url(#${hot})`} />
        {/* Twinkles and the hover sweep: white tiles, invisible until lit, so they stay out of the server's HTML. */}
        {(still ? [] : TILES).map((tile, i) => (
          <rect
            key={`g${i}`}
            data-sweep={tile.sweep}
            x={tile.x}
            y={tile.y}
            width={tile.w}
            height={tile.h}
            rx="0.5"
            fill="#fff"
            opacity="0"
          >
            {tile.glint !== null ? (
              <animate
                attributeName="opacity"
                values="0;0;0.9;0"
                keyTimes="0;0.8;0.86;1"
                dur="5s"
                begin={`${tile.glint.toFixed(2)}s`}
                repeatCount="indefinite"
              />
            ) : null}
          </rect>
        ))}
      </g>
      <path
        d={SQUIRCLE}
        fill="none"
        stroke="#1e40af"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
