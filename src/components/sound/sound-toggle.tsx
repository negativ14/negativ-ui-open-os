"use client";

import { VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";
import { getSoundOn, setSoundOn, subscribeSound } from "@/lib/sound-preference";

/** Speaker button beside the theme toggle: turns every interaction sound on or off. */
export function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, getSoundOn, () => true);
  const label = on ? "Turn sounds off" : "Turn sounds on";

  return (
    <Tooltip label={label}>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        aria-pressed={!on}
        data-cuelume-toggle=""
        onClick={() => setSoundOn(!on)}
      >
        <Icon icon={on ? VolumeHighIcon : VolumeOffIcon} />
      </Button>
    </Tooltip>
  );
}
