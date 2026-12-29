/** One way of doing a setup step, such as one editor's config file. */
export interface SetupOption {
  id: string;
  name: string;
  /** The file or place the code goes. */
  title: string;
  code: string;
}

const json = (value: unknown) => JSON.stringify(value, null, 2);
const server = { command: "npx", args: ["shadcn@latest", "mcp"] };

/** The shadcn MCP server, set up for each editor. */
export const editors: SetupOption[] = [
  { id: "claude", name: "Claude Code", title: ".mcp.json", code: json({ mcpServers: { shadcn: server } }) },
  { id: "cursor", name: "Cursor", title: ".cursor/mcp.json", code: json({ mcpServers: { shadcn: server } }) },
  { id: "vscode", name: "VS Code", title: ".vscode/mcp.json", code: json({ servers: { shadcn: server } }) },
  {
    id: "codex",
    name: "Codex",
    title: "~/.codex/config.toml",
    code: `[mcp_servers.shadcn]\ncommand = "npx"\nargs = ["shadcn@latest", "mcp"]`,
  },
];
