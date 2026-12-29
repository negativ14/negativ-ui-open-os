import type { StaticImageData } from "next/image";

import bun from "@/assets/logos/bun.svg";
import claude from "@/assets/logos/claude.svg";
import codex from "@/assets/logos/codex.svg";
import cursor from "@/assets/logos/cursor.svg";
import npm from "@/assets/logos/npm.svg";
import pnpmDark from "@/assets/logos/pnpm-dark.svg";
import pnpm from "@/assets/logos/pnpm.svg";
import vscode from "@/assets/logos/vscode.svg";
import yarn from "@/assets/logos/yarn.svg";
import { cn } from "@/lib/utils";

/** Each tool's own colour logo. `dark` swaps the file, `mono` turns a black one white. */
const logos: Record<string, { file: StaticImageData; dark?: StaticImageData; mono?: boolean }> = {
  npm: { file: npm },
  pnpm: { file: pnpm, dark: pnpmDark },
  yarn: { file: yarn },
  bun: { file: bun },
  claude: { file: claude },
  codex: { file: codex },
  cursor: { file: cursor, mono: true },
  vscode: { file: vscode },
};

/** The logo beside a tool's name. Nothing for a tool without one. */
export function ToolLogo({ id }: { id: string }) {
  const logo = logos[id];
  if (!logo) return null;
  const image = (file: StaticImageData, theme?: string) => (
    // eslint-disable-next-line @next/next/no-img-element -- a tiny SVG has nothing to optimise
    <img src={file.src} alt="" width={16} height={16} decoding="async" className={cn("size-4 shrink-0", theme)} />
  );
  return (
    <>
      {image(logo.file, logo.dark ? "dark:hidden" : logo.mono ? "dark:invert" : undefined)}
      {logo.dark && image(logo.dark, "hidden dark:block")}
    </>
  );
}
