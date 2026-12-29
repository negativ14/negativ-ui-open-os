import { setPlayerEnabled } from "./sound-player";

/** Remembers whether interaction sounds are on, per browser. Sounds are on by default. */
const KEY = "negativ-ui:sound";
const listeners = new Set<() => void>();

export function getSoundOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage blocked: the choice still applies until the page reloads.
  }
  setPlayerEnabled(on);
  listeners.forEach((listener) => listener());
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
