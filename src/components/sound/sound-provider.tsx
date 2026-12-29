"use client";

import { useEffect } from "react";

import { whenIdle } from "@/lib/idle";
import { loadPlayer } from "@/lib/sound-player";
import { getSoundOn } from "@/lib/sound-preference";

/**
 * Applies the saved sound setting, then wires every data-cuelume-* attribute in the
 * document. The engine loads when the page is idle, or on the first press if that comes sooner.
 */
export function SoundProvider() {
  useEffect(() => {
    let done = false;
    let unbind: (() => void) | undefined;

    const start = () => {
      window.removeEventListener("pointerdown", start);
      loadPlayer()
        .then(({ bind, setEnabled }) => {
          if (done || unbind) return;
          setEnabled(getSoundOn());
          unbind = bind();
        })
        .catch(() => {});
    };
    window.addEventListener("pointerdown", start);
    const cancel = whenIdle(start);

    return () => {
      done = true;
      cancel();
      window.removeEventListener("pointerdown", start);
      unbind?.();
    };
  }, []);
  return null;
}
