import { Logo } from "@/components/brand/logo";
import { SoundToggle } from "@/components/sound/sound-toggle";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Container } from "@/components/ui/container";

import { HeaderShell } from "./header-shell";
import { MobileNav } from "./mobile-nav";
import { StarButton } from "./star-button";

/** The one navbar shared by every page. */
export function SiteHeader() {
  return (
    <HeaderShell>
      <Container className="relative flex h-topbar items-center gap-3 sm:gap-6">
        <Logo />
        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          {/* Two ghost buttons side by side: their own padding already spaces them, so the gap stays tight. */}
          <div className="flex items-center gap-1">
            {/* Under 360px the row can't hold every control; sound is the one that yields. */}
            <div className="contents max-[359px]:hidden">
              <SoundToggle />
            </div>
            <ThemeToggle />
          </div>
          <StarButton className="max-sm:hidden" />
          <MobileNav />
        </div>
      </Container>
    </HeaderShell>
  );
}
