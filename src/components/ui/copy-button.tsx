"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { Button } from "./button";
import { Icon } from "./icon";

type CopyButtonProps = Omit<ComponentProps<typeof Button>, "children" | "onClick"> & {
  /** What lands on the clipboard. */
  text: string;
  /** Shown next to the icon. Without it the button is icon-only and needs an `aria-label`. */
  label?: string;
};

/** Puts text on the clipboard and says how it went for two seconds. `message` is for a `role="status"` element. */
export function useCopy(text: string) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    const next = await navigator.clipboard.writeText(text).then(
      () => "copied" as const,
      () => "failed" as const,
    );
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  const message =
    state === "copied" ? "Copied" : state === "failed" ? "Copying is blocked in this browser. Select the text instead." : "";
  return { copied: state === "copied", copy, message };
}

/** Copies text. The icon and label cross-fade in one grid cell, so the button never changes width. */
export function CopyButton({
  text,
  label,
  variant = "outline",
  size = label ? "sm" : "icon",
  className,
  ...props
}: CopyButtonProps) {
  const { copied, copy, message } = useCopy(text);
  const face = `${size === "slim" ? "gap-1.5" : "gap-2"} col-start-1 row-start-1 flex items-center justify-center transition-opacity duration-150`;
  return (
    <Button variant={variant} size={size} className={cn(label && (size === "slim" ? "pl-2" : "pl-2.5"), className)} onClick={copy} {...props}>
      <span className="grid">
        <span className={cn(face, copied && "opacity-0")}>
          <Icon icon={Copy01Icon} />
          {label}
        </span>
        <span aria-hidden className={cn(face, !copied && "opacity-0")}>
          <Icon icon={Tick02Icon} />
          {label && "Copied"}
        </span>
      </span>
      <span role="status" className="sr-only">
        {message}
      </span>
    </Button>
  );
}
