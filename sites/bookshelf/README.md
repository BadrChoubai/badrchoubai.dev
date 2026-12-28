# Bookshelf Astro app

## Fly API integration

The home shelf uses the Bookshelf API when `API_TOKEN` is configured. `API_URL`
defaults to `https://bookshelf-api-t03qxg.fly.dev` and can be overridden with an
environment variable. During the phased migration, the Markdown collection
still supplies local cover assets and prerendered note pages.

### Local development

Copy `.dev.vars.example` to `.dev.vars` and replace the placeholder token. Then
start the API and Astro development servers:

```sh
npm run dev
```

`.dev.vars` is ignored by Git. Do not commit the token.

### Cloudflare

Set the API token as a Cloudflare secret from this directory:

```sh
npx wrangler secret put API_TOKEN
```

`API_URL` is configured in `wrangler.jsonc`. Keep the token out of `vars`, the
repository, and client-side code.

## Checks

```sh
npm run typecheck
npm run build
```
