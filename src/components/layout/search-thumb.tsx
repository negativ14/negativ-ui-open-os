import { BookOpen01Icon, CubeIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/ui/icon";
import type { SearchEntry } from "@/lib/search";

/** Small square icon tile at the start of each result row. */
export function SearchThumb({ entry }: { entry: SearchEntry }) {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground dark:bg-background">
      <Icon icon={entry.kind === "page" ? BookOpen01Icon : CubeIcon} />
    </span>
  );
}
