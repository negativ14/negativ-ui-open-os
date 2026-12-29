import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

import { cn } from "@/lib/utils";

const iconSizes = {
  xs: "size-3",
  sm: "size-3.5",
  md: "size-4", // 16px, default to match 16px text
  lg: "size-5",
  xl: "size-6",
} as const;

export type IconSize = keyof typeof iconSizes;

/** Any Hugeicons icon from `@hugeicons/core-free-icons`, e.g. `Search01Icon`. */
export type IconGlyph = IconSvgElement;

interface IconProps {
  icon: IconGlyph;
  size?: IconSize;
  /** Heavier for glyphs made of dots, which look faint at the usual stroke. */
  strokeWidth?: number;
  className?: string;
}

/**
 * Wrapper around Hugeicons (stroke, rounded). Icons take the current text
 * colour, so they follow the theme and any hover state on their parent.
 * The stroke is a touch heavier than the default so 16px icons sit evenly
 * beside medium-weight text.
 */
export function Icon({ icon, size = "md", strokeWidth = 1.75, className }: IconProps) {
  return (
    <HugeiconsIcon
      icon={icon}
      strokeWidth={strokeWidth}
      aria-hidden
      focusable={false}
      className={cn("shrink-0", iconSizes[size], className)}
    />
  );
}
