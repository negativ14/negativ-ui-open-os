# Negativ UI

Free, open-source React components that are made to be cool: shaders, WebGL, canvas and physics, each built around something from the real world. Added to your project with the shadcn CLI. No account, no token.

Components: Water chart.

## Add a component

```bash
npx shadcn@latest add <site-url>/r/water-chart.json
```

Or add the registry to `components.json` once:

```json
{ "registries": { "@negativ-ui": "<site-url>/r/{name}.json" } }
```

```bash
npx shadcn@latest add @negativ-ui/water-chart
```

## Run it locally

Needs Node 20.9 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

`pnpm build` writes the registry to `public/r` and builds the site. Set `SITE_URL` to the address the site is served from.

## Add a new component

1. Write it in `src/registry/<name>.tsx`. Import only packages and `@/lib/utils`.
2. Add a demo in `src/demos/<name>-demo.tsx` and list it in `src/app/components/[slug]/page.tsx`.
3. Add its details to `src/config/components.ts` and an entry to `registry.json`.
4. Give every value of the component a [DialKit](https://dialkit.dev) dial in `src/demos/<name>-tuner.tsx`, loaded by the demo in development only. The component itself never imports `dialkit`.

## Licence

[MIT](./LICENSE)
