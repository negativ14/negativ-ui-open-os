"use client";

import { useSyncExternalStore } from "react";

import { packageManagers } from "./cli";

/** A choice kept in the browser, so it is made once and holds on every component page and in other tabs. */
function choice<T extends string>(key: string, ids: readonly T[], initial: T) {
  const listeners = new Set<() => void>();
  let kept: T | undefined; // when storage is blocked, until the page reloads

  const read = () => {
    try {
      const saved = localStorage.getItem(key) as T | null;
      if (saved && ids.includes(saved)) return saved;
    } catch {}
    return kept ?? initial;
  };
  const subscribe = (onChange: () => void) => {
    listeners.add(onChange);
    window.addEventListener("storage", onChange);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onChange);
    };
  };
  const set = (next: T) => {
    kept = next;
    try {
      localStorage.setItem(key, next);
    } catch {}
    listeners.forEach((listener) => listener());
  };
  return () => [useSyncExternalStore(subscribe, read, () => initial), set] as const;
}

export type PackageManagerId = (typeof packageManagers)[number]["id"];

export const usePackageManager = choice<PackageManagerId>(
  "negativ-ui:package-manager",
  packageManagers.map((pm) => pm.id),
  "npm",
);
