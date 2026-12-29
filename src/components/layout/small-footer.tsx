import { Logo } from "@/components/brand/logo";
import { GithubLogo, XLogo } from "@/components/brand/social-icons";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { externalLinkProps } from "@/lib/links";
import { linkSound } from "@/lib/sound";

const socials = [
  { label: "GitHub", href: siteConfig.links.github, logo: GithubLogo },
  { label: "Twitter / X", href: siteConfig.links.twitter, logo: XLogo },
];

/** One row at the foot of every page. */
export function SmallFooter() {
  return (
    <footer data-cuelume-emphasis="subtle" className="mt-auto">
      <Container className="flex flex-col gap-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo className="text-base" />
          <span>Free and open source</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href={`${siteConfig.links.github}/blob/main/LICENSE`}
            {...externalLinkProps(siteConfig.links.github)}
            {...linkSound}
            className="-my-2.5 py-2.5 transition hover:text-foreground"
          >
            MIT licence
          </a>
          <span aria-hidden className="h-4 w-px bg-border" />
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              {...externalLinkProps(social.href)}
              {...linkSound}
              aria-label={social.label}
              className="relative transition before:absolute before:-inset-x-2 before:-inset-y-3 hover:text-foreground"
            >
              <social.logo className="size-4" />
            </a>
          ))}
        </div>
      </Container>
    </footer>
  );
}
