/**
 * Runs `task` once the page has loaded and the browser has nothing better to
 * do. Returns the cleanup, so it fits straight into an effect.
 */
export function whenIdle(task: () => void) {
  let id = 0;
  const idle = typeof window.requestIdleCallback === "function";
  const queue = () => {
    id = idle ? window.requestIdleCallback(task, { timeout: 4000 }) : window.setTimeout(task, 600);
  };
  if (document.readyState === "complete") queue();
  else window.addEventListener("load", queue, { once: true });
  return () => {
    window.removeEventListener("load", queue);
    if (idle) window.cancelIdleCallback(id);
    else window.clearTimeout(id);
  };
}
