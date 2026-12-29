import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Our own width token (globals.css), so `max-w-3xl` replaces `max-w-page` instead of fighting it.
const twMerge = extendTailwindMerge({ extend: { theme: { container: ["page"] } } });

/** Merge Tailwind classes, resolving conflicts (last one wins). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
