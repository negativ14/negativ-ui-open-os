/**
 * Interaction sounds (cuelume). Each kind of control has its own sound, so the
 * ear can tell them apart; the same kind always sounds the same.
 *
 * - Buttons: a clean, bright tick (the `press` theme's select: one 4.8 kHz
 *   click over a tiny high knock, no note), and a faint tick as it lifts, in
 *   step with the press-in and release motion. Played through `tap` so it
 *   ticks the same every time, without the pitch steps of a select group.
 * - Navbar links: a dry machined click, like a camera shutter (`mech` tap).
 * - Cards and content links: a small glass tap (default tap).
 * - Filter pills: a wooden detent (default select), set on FilterPills.
 * - Theme toggle: a switch snapping over (default toggle).
 * - Command menu: opens and closes (default open / close), typing (type).
 */
export const buttonSound = {
  "data-cuelume-tap": "select",
  "data-cuelume-theme": "press",
  "data-cuelume-emphasis": "normal",
} as const;

export const navSound = { "data-cuelume-tap": "", "data-cuelume-theme": "mech" } as const;

export const linkSound = { "data-cuelume-tap": "" } as const;

/** True when a props object already names its own cue (not just emphasis or theme). */
export function hasCue(props: object) {
  return Object.keys(props).some(
    (key) => key.startsWith("data-cuelume-") && key !== "data-cuelume-emphasis" && key !== "data-cuelume-theme",
  );
}
