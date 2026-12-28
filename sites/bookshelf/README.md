# Bookshelf Astro app

## Architecture

The home shelf uses the Bookshelf API when `API_TOKEN` is configured. `API_URL`
defaults to `https://bookshelf-api-t03qxg.fly.dev` and can be overridden with an
environment variable. The Markdown collection supplies note bodies and book
metadata; API metadata is canonical when the API is configured.

API-backed books use the same-origin `/api/covers/{id}.jpg` route. That
server-only route fetches the API's authenticated Tigris endpoint and streams
the image; the bearer token is never sent to the browser or exposed in an image
URL. Covers are stored as `covers/{id}.jpg` objects in the private bucket, and
missing images use a colored fallback. Local cover assets and Markdown
`cover:` references have been removed.

```text
Browser -> /api/covers/<book-id>.jpg (this Astro app)
  -> Fly API (server-side Bearer token)
  -> private Tigris bucket
```

### Project layout

- `src/content/books/`: Markdown book metadata and note bodies.
- `src/lib/books.ts`: API-to-shelf metadata mapping and cover URLs.
- `src/pages/api/covers/[name].ts`: authenticated server-side cover proxy.
- `src/components/BookCover.astro`: cover rendering and colored fallback.

### Local development

Copy `.dev.vars.example` to `.dev.vars` and replace the placeholder token.
Start the API separately from the sibling `bookshelf-api` directory, then start
Astro here. Make sure `API_URL` in `.dev.vars` matches the API's `ADDR` setting.

```sh
npm run dev
```

`.dev.vars` is ignored by Git. Do not commit the token.

### Cloudflare

Set the API token as a Cloudflare secret from this directory:

```sh
npx wrangler secret put API_TOKEN
```

Build and deploy the site with:

```sh
npm run deploy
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
