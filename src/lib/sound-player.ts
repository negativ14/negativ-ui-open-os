import type { PlayOptions, SoundName } from "cuelume";

type Player = typeof import("cuelume");

let player: Player | null = null;
let loading: Promise<Player> | null = null;

/** The sound engine, loaded after the page: nothing can be heard before the first press anyway. */
export function loadPlayer() {
  loading ??= import("cuelume").then((module) => (player = module));
  return loading;
}

export function play(name: SoundName, options?: PlayOptions) {
  if (player) player.play(name, options);
  else void loadPlayer().then((module) => module.play(name, options));
}

/** Until the engine is there, the saved preference is enough: SoundProvider applies it. */
export function setPlayerEnabled(on: boolean) {
  player?.setEnabled(on);
}
