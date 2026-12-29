import type { Metadata } from "next";

import { CommandSnippet } from "@/components/docs/command-snippet";
import { DocsPage } from "@/components/docs/docs-page";
import { OptionTabs } from "@/components/docs/option-tabs";
import { BlockSection, Snippet } from "@/components/docs/panel";
import { Code, Step, Steps } from "@/components/docs/steps";
import { siteConfig } from "@/config/site";
import { editors } from "@/lib/mcp-setup";

const description = "Connect the shadcn MCP server and your AI can find and add Negativ UI components.";

export const metadata: Metadata = { title: "MCP", description };

const registry = `${siteConfig.url}/r/{name}.json`;

const config = JSON.stringify({ registries: { "@negativ-ui": registry } }, null, 2);

const prompt = `Set up the Negativ UI component registry in this project. Add "@negativ-ui": "${registry}" under "registries" in components.json (create it with "npx shadcn@latest init" if it is missing), then run "npx shadcn@latest mcp init" for this editor. Then list the components in @negativ-ui.`;

const asks = [
  "Show me the components in the @negativ-ui registry",
  "Add the @negativ-ui tabs to my settings page",
  "Build a sign up form with the @negativ-ui button and switch",
];

export default function McpPage() {
  return (
    <DocsPage title="MCP" lead={description} href="/mcp">
      <BlockSection title="Let your AI set it up">
        <Snippet title="Prompt" code={prompt} wrap />
      </BlockSection>
      <Steps>
        <Step n={1} title="Add the registry">
          <p className="text-muted-foreground">
            In your project&apos;s <Code>components.json</Code>. It is free: there is no account and no token.
          </p>
          <Snippet title="components.json" code={config} />
        </Step>
        <Step n={2} title="Connect your editor">
          <p className="text-muted-foreground">Add the shadcn MCP server, then restart the editor.</p>
          <OptionTabs label="Editor" options={editors} />
          <p className="text-muted-foreground">Or let the CLI write the file for you:</p>
          <CommandSnippet command="shadcn@latest mcp init" />
        </Step>
        <Step n={3} title="Ask for a component">
          <p className="text-muted-foreground">Say what you want in your own words.</p>
          {asks.map((ask) => (
            <Snippet key={ask} title="Ask your AI" code={ask} wrap />
          ))}
        </Step>
      </Steps>
    </DocsPage>
  );
}
