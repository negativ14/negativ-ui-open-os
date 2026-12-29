"use client";

import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";

import { frameBar } from "@/components/docs/panel";
import { CopyButton } from "@/components/ui/copy-button";
import { Frame, FramePanel } from "@/components/ui/frame";
import { ToolLogo } from "@/components/ui/tool-logo";
import type { SetupOption } from "@/lib/mcp-setup";
import { cn } from "@/lib/utils";

/** One step, done a different way per editor or system. Every way stays in the HTML, so an AI reading the page sees them all. */
export function OptionTabs({ label, options }: { label: string; options: SetupOption[] }) {
  return (
    <Tabs defaultValue={options[0].id}>
      <Frame className="min-w-0">
        <TabsList aria-label={label} className={cn(frameBar, "h-auto min-h-11 flex-wrap justify-start gap-0 px-1.5 max-sm:py-1")}>
          {options.map((option) => (
            <TabsTab
              key={option.id}
              value={option.id}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground data-selected:text-foreground"
            >
              <ToolLogo id={option.id} />
              {option.name}
            </TabsTab>
          ))}
        </TabsList>
        {options.map((option) => (
          <TabsPanel key={option.id} value={option.id} keepMounted className="min-w-0 rounded-[inherit]">
            <FramePanel>
              <div className="flex h-11 items-center justify-between gap-3 pr-1 pl-4 text-sm text-muted-foreground">
                <span className="truncate font-mono">{option.title}</span>
                <CopyButton text={option.code} variant="ghost" aria-label={`Copy for ${option.name}`} />
              </div>
              <pre tabIndex={0} className="overflow-x-auto px-4 pb-4 focus-visible:-outline-offset-2 font-mono text-sm leading-6">
                <code>{option.code}</code>
              </pre>
            </FramePanel>
          </TabsPanel>
        ))}
      </Frame>
    </Tabs>
  );
}
