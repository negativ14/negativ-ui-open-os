import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";

import { FastLink } from "@/components/ui/fast-link";
import { GithubLogo, XLogo } from "@/components/brand/social-icons";
import { buttonSound, hasCue } from "@/lib/sound";
import { externalLinkProps } from "@/lib/links";
import { cn } from "@/lib/utils";

import { Icon } from "./icon";

const variants = {
  primary: "border-blue-800 bg-accent text-accent-foreground shadow-xs hover:brightness-94",
  outline: "border-border bg-background text-foreground shadow-xs hover:border-border-hover hover:bg-muted/60",
  ghost: "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
} as const;

/**
 * Text-side padding, plus the tighter icon-side padding used when a button
 * starts or ends with an icon. Icon side = (height - 16px icon) / 2, so the
 * icon sits the same distance from the edge as from the top and bottom.
 *
 * `sm` (the default) is every button on the site. `lg` is for the home page hero
 * and nowhere else. `slim` is for the copy buttons beside a block's name.
 */
const sizes = {
  slim: { base: "h-8 gap-1.5 rounded-lg px-2.5 text-base", leading: "pl-2", trailing: "pr-2" },
  sm: { base: "h-9 gap-2 rounded-lg px-3.5 text-base", leading: "pl-2.5", trailing: "pr-2.5" },
  lg: { base: "h-12 gap-2 rounded-xl px-6 text-base", leading: "pl-4", trailing: "pr-4" },
  icon: { base: "size-9 rounded-lg", leading: "", trailing: "" },
} as const;

export interface ButtonStyleProps {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

interface ButtonVariantOptions extends ButtonStyleProps {
  className?: string;
  /** Children, used to detect a leading/trailing icon for optical padding. */
  children?: ReactNode;
}

const iconTypes: unknown[] = [Icon, GithubLogo, XLogo];

function iconEdges(children: ReactNode) {
  const items = Children.toArray(children).filter((child) => !(typeof child === "string" && !child.trim()));
  if (items.length < 2) return { leading: false, trailing: false };

  const isIcon = (child: unknown) => isValidElement(child) && iconTypes.includes(child.type);
  return { leading: isIcon(items[0]), trailing: isIcon(items[items.length - 1]) };
}

export function buttonVariants({ variant = "primary", size = "sm", className, children }: ButtonVariantOptions = {}) {
  const { leading, trailing } = iconEdges(children);

  return cn(
    "inline-flex shrink-0 items-center justify-center border font-medium whitespace-nowrap tabular-nums select-none",
    "transition-[background-color,border-color,color,scale,filter] will-change-[scale] active:scale-[0.98] active:duration-100",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size].base,
    leading && sizes[size].leading,
    trailing && sizes[size].trailing,
    className,
  );
}

/** Sound: every button and button link clicks like a switch, unless the caller names its own cue. */
function soundProps(props: object) {
  return hasCue(props) ? {} : buttonSound;
}

type ButtonProps = ComponentProps<"button"> & ButtonStyleProps;

export function Button({ variant, size, className, type = "button", children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, className, children })}
      {...soundProps(props)}
      {...props}
    >
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof FastLink> & ButtonStyleProps;

export function ButtonLink({ variant, size, className, children, ...props }: ButtonLinkProps) {
  return (
    <FastLink
      className={buttonVariants({ variant, size, className, children })}
      {...soundProps(props)}
      {...externalLinkProps(props.href)}
      {...props}
    >
      {children}
    </FastLink>
  );
}
