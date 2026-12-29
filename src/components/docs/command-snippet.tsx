"use client";

import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";

import { frameBar } from "@/components/docs/panel";
import { CopyButton } from "@/components/ui/copy-button";
import { Frame, FramePanel } from "@/components/ui/frame";
import { ToolLogo } from "@/components/ui/tool-logo";
import { usePackageManager } from "@/lib/choices";
import { packageManagers } from "@/lib/cli";
import { cn } from "@/lib/utils";

/** A terminal command in the visitor's own package manager. The choice is shared with every component page. */
export function CommandSnippet({ command }: { command: string }) {
  const [manager, setManager] = usePackageManager();
  const code = `${packageManagers.find((pm) => pm.id === manager)?.run} ${command}`;
  return (
    <Frame className="min-w-0">
      <div className={cn(frameBar, "pr-1")}>
        <SegmentedControl
          aria-label="Package manager"
          value={manager}
          onValueChange={(value) => {
            const next = packageManagers.find((pm) => pm.id === value);
            if (next) setManager(next.id);
          }}
          className="-ml-2.5 flex h-full"
        >
          {packageManagers.map((pm) => (
            <SegmentedControlItem
              key={pm.id}
              value={pm.id}
              className="flex h-full items-center gap-1.5 rounded-lg px-2.5 font-mono text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground data-checked:text-foreground"
            >
              <ToolLogo id={pm.id} />
              {pm.id}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <CopyButton text={code} variant="ghost" aria-label="Copy command" />
      </div>
      <FramePanel>
        <pre tabIndex={0} className="overflow-x-auto p-4 focus-visible:-outline-offset-2 font-mono text-sm leading-6">
          <code>{code}</code>
        </pre>
      </FramePanel>
    </Frame>
  );
}
