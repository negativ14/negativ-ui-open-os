"use client";

import { useSyncExternalStore } from "react";

import { SIDEBAR_KEY } from "./sidebar-script";

/**
 * Whether the library sidebar is open or folded to its icon rail. The choice is
 * an attribute on <html>, set before the first paint, so the page never shows
 * one state and then jumps to the other. CSS reads it through the `rail:` variant.
 */
const EVENT = "negativ-ui:sidebar";

const isOpen = () => document.documentElement.dataset.sidebar !== "rail";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function useSidebarOpen() {
  return useSyncExternalStore(subscribe, isOpen, () => true);
}

export function toggleSidebar() {
  const next = isOpen() ? "rail" : "open";
  document.documentElement.dataset.sidebar = next;
  try {
    localStorage.setItem(SIDEBAR_KEY, next);
  } catch {
    // Storage blocked: the choice lasts until the page reloads.
  }
  window.dispatchEvent(new Event(EVENT));
}
