export const packageManagers = [
  { id: "pnpm", run: "pnpm dlx" },
  { id: "npm", run: "npx" },
  { id: "yarn", run: "yarn dlx" },
  { id: "bun", run: "bunx --bun" },
] as const;

export const addCommand = (name: string, run: string = packageManagers[1].run) => `${run} shadcn@latest add ${name}`;
