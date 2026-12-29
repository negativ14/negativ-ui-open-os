import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { SearchCommand } from "@/components/layout/search-command";
import { SiteShell } from "@/components/layout/site-shell";
import { LibraryBar } from "@/components/library/library-bar";
import { LibraryScroll } from "@/components/library/library-scroll";
import { LibrarySidebar } from "@/components/library/library-sidebar";
import { PageTransition } from "@/components/sound/page-transition";
import { SoundProvider } from "@/components/sound/sound-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Scrollbar } from "@/components/ui/scrollbar";
import { libraryComponents, libraryPages } from "@/config/library-nav";
import { siteConfig } from "@/config/site";
import { sidebarScript } from "@/lib/sidebar-script";

import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// Only code uses it, so it loads when a page shows some.
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml", sizes: "any" }, apple: { url: "/apple-icon.png", sizes: "180x180" } },
  openGraph: { siteName: siteConfig.name, type: "website", locale: "en_US" },
  twitter: { card: "summary", creator: "@rohitmehta_twt" },
};

/** The browser bar takes the colour of the page's top. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh">
        <script dangerouslySetInnerHTML={{ __html: sidebarScript }} />
        <ThemeProvider>
          <SiteShell>
            <div className="relative -mt-px flex w-full flex-1 flex-col">
              <div className="bleed-column relative mx-auto flex w-full max-w-page flex-1 lg:h-[calc(100dvh-var(--spacing-topbar))] lg:flex-none">
                <LibrarySidebar pages={libraryPages} components={libraryComponents} />
                <LibraryScroll>
                  <LibraryBar pages={libraryPages} components={libraryComponents} />
                  <div className="@container flex min-h-[calc(100dvh-var(--spacing-topbar))] flex-1 shrink-0 flex-col pr-(--bleed)">
                    <PageTransition>{children}</PageTransition>
                  </div>
                </LibraryScroll>
                <SearchCommand headless />
              </div>
            </div>
          </SiteShell>
        </ThemeProvider>
        <Scrollbar />
        <SoundProvider />
      </body>
    </html>
  );
}
