export const SIDEBAR_KEY = "negativ-ui:sidebar";

/** Runs in <body> before anything is painted, so a folded sidebar never flashes open. See sidebar-state.ts. */
export const sidebarScript = `try{if(localStorage.getItem("${SIDEBAR_KEY}")==="rail")document.documentElement.dataset.sidebar="rail"}catch{}`;
