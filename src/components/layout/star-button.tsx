import { GithubLogo } from "@/components/brand/social-icons";
import { ButtonLink } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function StarButton({ className }: { className?: string }) {
  return (
    <ButtonLink href={siteConfig.links.github} size="sm" className={cn("text-sm", className)}>
      <GithubLogo className="size-4" />
      Star our repo
    </ButtonLink>
  );
}
