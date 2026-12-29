/** One searchable thing: a docs page or a component. Only what a row shows. */
export interface SearchEntry {
  id: string;
  kind: "page" | "component";
  slug: string;
  name: string;
  href: string;
  keywords: string;
  /** Right side of the row. */
  detail: string;
}

let loading: Promise<SearchEntry[]> | null = null;

/** The list lives in one small static file, fetched once per visit, so it isn't in every page's code. */
export function loadSearchIndex() {
  loading ??= fetch("/search.json")
    .then((res) => (res.ok ? (res.json() as Promise<SearchEntry[]>) : Promise.reject(new Error(`search.json: ${res.status}`))))
    .catch((error) => {
      loading = null;
      throw error;
    });
  return loading;
}

/** Matches name, detail and keywords. Names that start with the query rank first. */
export function searchLibrary(index: SearchEntry[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return index;

  const rank = (entry: SearchEntry) => {
    const name = entry.name.toLowerCase();
    if (name.startsWith(q)) return 0;
    if (name.includes(q)) return 1;
    return 2;
  };

  return index
    .filter((entry) => `${entry.name} ${entry.detail} ${entry.keywords}`.toLowerCase().includes(q))
    .sort((a, b) => rank(a) - rank(b));
}

/* Recently opened results, per browser. Wrapped in try/catch: storage can be blocked. */
const RECENT_KEY = "negativ-ui:recent-search";

export function readRecent(index: SearchEntry[]): SearchEntry[] {
  try {
    const ids: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return ids
      .map((id) => index.find((entry) => entry.id === id))
      .filter((entry): entry is SearchEntry => !!entry)
      .slice(0, 3);
  } catch {
    return [];
  }
}

export function rememberRecent(id: string) {
  try {
    const ids: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...ids.filter((other) => other !== id)].slice(0, 6)));
  } catch {
    // Storage blocked: recents just won't show.
  }
}
