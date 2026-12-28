# Bookshelf Astro app

## Fly API integration

The home shelf uses the Bookshelf API when `API_TOKEN` is configured. `API_URL`
defaults to `https://bookshelf-api-t03qxg.fly.dev` and can be overridden with an
environment variable. The Markdown collection supplies note bodies and
identifies books with uploaded Tigris covers.

When the API token is configured, shelf and note covers use the same-origin
`/api/covers/{id}.jpg` route. That server-only route fetches the API's
authenticated Tigris endpoint and streams the image; the bearer token is never
sent to the browser or exposed in an image URL. The Tigris bucket remains
private. Local cover assets and Markdown `cover:` references have been removed;
an colored fallback is used if an image is unavailable.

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

## Legacy cover utilities

`scripts/fetch-covers.mjs` and `scripts/cover-colors.mjs` still target local
cover files and Markdown `cover:` fields. They are not part of the Tigris
workflow; do not run them until they are replaced with a Tigris-based process.

## Checks

```sh
npm run typecheck
npm run build
```
