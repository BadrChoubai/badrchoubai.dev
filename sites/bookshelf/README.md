# Bookshelf Astro app

## Fly API integration

The home shelf uses the Bookshelf API when `API_TOKEN` is configured. `API_URL`
defaults to `https://bookshelf-api-t03qxg.fly.dev` and can be overridden with an
environment variable. During the phased migration, the Markdown collection
still supplies local cover assets and prerendered note pages.

When the API token is configured, shelf and note covers use the same-origin
`/api/covers/{id}.jpg` route. That server-only route fetches the API's
authenticated Tigris endpoint and streams the image; the bearer token is never
sent to the browser or exposed in an image URL. The Tigris bucket remains
private, and local images remain in place during migration.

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
