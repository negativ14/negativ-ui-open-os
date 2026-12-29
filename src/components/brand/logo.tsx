
import { FastLink } from "@/components/ui/fast-link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { LogoMark } from "./logo-mark";
import { MirrorSkin } from "./mirror-skin";
import { navSound } from "@/lib/sound";

export { LogoMark };

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <FastLink
      {...navSound}
      href={href}
      className={cn(
        // Padding cancelled by the margin: a taller tap target that takes no extra room.
        "-my-3 inline-flex shrink-0 items-center gap-2 py-3 text-[20px] leading-none font-medium whitespace-nowrap text-foreground",
        className,
      )}
    >
      {/* Centred on the capitals (not the "g" descender), which is where the eye reads the line. */}
      <LogoMark skin={<MirrorSkin tiles={8} />} />
      <span>{siteConfig.name}</span>
    </FastLink>
  );
}
