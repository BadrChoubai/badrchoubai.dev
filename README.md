# badrchoubai.dev

My sites and the components they share, as npm workspaces.

```
packages/ui/              shared Header, Footer, styles (@badrchoubai/ui)
sites/www/                badrchoubai.dev
sites/bookshelf/          bookshelf.badrchoubai.dev
sites/pretty-printer/     pretty-printer.badrchoubai.dev
```

## Develop

```sh
npm install                          # once, from the repo root
npm run dev                          # every site, side by side
npm run dev:www                      # just www         → localhost:4321
npm run dev:bookshelf                # just bookshelf   → localhost:4322
npm run dev:pretty-printer           # just pretty-printer → localhost:4323
npm run build                        # every site
```

`packages/ui` has no dev server of its own: the sites import its source
directly, so edits there hot-reload in whichever site is running.

The site-wide menu lives in `packages/ui/src/links.ts`.

## Check

```sh
npm run format                       # Prettier: rewrite every file
npm run format:check                 # Prettier: report, don't write
npm run lint                         # ESLint: code problems, not style
npm run typecheck                    # astro check in every site
npm audit --omit=dev                 # production dependency advisories
```

All sites use Astro 7.5 or newer. The root `overrides` block is deliberately
narrow:

- SVGO's `css-select`, `css-what`, and `domutils` subtree uses the patched
  versions from [svg/svgo#2357](https://github.com/svg/svgo/pull/2357) until
  SVGO releases that update.
- Vite is temporarily pinned to 8.4.5 to avoid the Cloudflare development
  scanner regression in [withastro/astro#19189](https://github.com/withastro/astro/issues/19189),
  fixed by the open [PR #19190](https://github.com/withastro/astro/pull/19190).

Remove each override after its upstream fix is released, then rerun the audit
and every site build. Do not broaden these overrides to unrelated packages.

A pre-commit hook runs ESLint and Prettier on staged files (set up by
`npm install`). Prettier owns formatting; `.editorconfig` matches it for
editors that don't run Prettier on save.

## Deploy

Each site is its own Cloudflare Worker, connected to this repo through
Workers Builds:

| Worker         | Root directory       | Build watch paths                         |
| -------------- | -------------------- | ----------------------------------------- |
| www            | sites/www            | `sites/www/*`, `packages/ui/*`            |
| bookshelf      | sites/bookshelf      | `sites/bookshelf/*`, `packages/ui/*`      |
| pretty-printer | sites/pretty-printer | `sites/pretty-printer/*`, `packages/ui/*` |

`www` and `bookshelf` use `cf build` and `cf deploy` with
`cloudflare.config.ts`. `pretty-printer` remains a static site and uses
`astro build` and `wrangler deploy` with `wrangler.jsonc`. From each site
directory, `npm run build` and `npm run deploy` wrap those commands.
