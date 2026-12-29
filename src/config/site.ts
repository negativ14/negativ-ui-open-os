export const siteConfig = {
  name: "Negativ UI",
  title: "Negativ UI · free React components",
  description: "Free, unusual React components from Negativ UI, made with WebGL, canvas and physics. Added with the shadcn CLI.",
  url: (process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, ""),
  links: {
    github: "https://github.com/negativ14/negativ-ui-open-os",
    twitter: "https://x.com/rohitmehta_twt",
  },
} as const;
