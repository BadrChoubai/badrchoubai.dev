# Bookshelf Astro app

## Architecture

The home shelf uses the Bookshelf API with either a complete Auth0
machine-to-machine (M2M) configuration or the temporary legacy `API_TOKEN`.
Authentication is required; missing configuration fails instead of using local
content. M2M takes precedence. If any M2M setting is present, all four are
required; partial configuration fails instead of silently using the legacy token.
`API_URL` defaults to `https://bookshelf-api-t03qxg.fly.dev` and can be overridden
with an environment variable.

API-backed cards include every book regardless of reading status and render only
`title`, `author`, `genre`, `cover_url`, and `color`. The export also includes
`status`, used solely to populate the Reading Now and Want to Read panels above
the complete genre library. Non-read books intentionally appear in both a panel
and their genre shelf. Astro fetches `/api/v1/export/books` once per cache window;
the API reads every book in one SQLite read transaction, avoiding inconsistent
concurrent offset pages. The API enforces the field allowlist for M2M, and Astro
maps every exported book without filtering by reading status. Cards do not render
external links or custom author-sort metadata. Genre shelves are generated from
the returned books, so new genres do not break the page. While a search filter is
active, the status panels and genre navigation are hidden and matching genre cards
are cloned once into All Books, preventing duplicate results.
Note-page routes, generated pages, note links, badges, and search filters have
been removed everywhere. Book metadata is loaded exclusively from the API. Extra
fields in a temporary legacy response are ignored by the Astro mapping.

Extensionless API cover paths are translated to the same-origin
`/api/covers/{cover-name}` route. That server-only route fetches the API's
authenticated Tigris endpoint, which resolves `.jpg`, `.jpeg`, `.png`, or `.webp`
objects and streams the image with its actual content type. Neither the M2M
client secret nor its access token is sent to the browser or exposed in an image
URL. Missing images use a colored fallback.

```text
Browser -> /api/covers/<cover-name> (this Astro app)
  -> Fly API (server-side M2M access token or legacy API_TOKEN)
  -> private Tigris bucket
```

### Project layout

- `src/lib/bookshelf-server.ts`: server-only configuration and M2M token cache.
- `src/lib/bookshelf-api.ts`: single-request export client and response schema.
- `src/lib/books.ts`: restricted API-to-shelf mapping, status panels, and cover URLs.
- `src/pages/api/covers/[name].ts`: authenticated server-side cover proxy.
- `src/components/BookCover.astro`: cover rendering and colored fallback.

## Auth0 M2M setup

Use a separate Auth0 Machine-to-Machine application for Astro; do not reuse the
interactive Vue SPA client.

1. In the Bookshelf API's Auth0 API settings, define the `read:books` and
   `read:covers` permissions.
2. Create a Machine-to-Machine application and authorize it for the Bookshelf API
   audience. Its client grant must include only `read:books` and `read:covers`.
3. Add the M2M client ID to the API's comma-separated
   `AUTH0_ALLOWED_M2M_CLIENT_IDS` setting and restart the API.
4. Configure these four Astro server-side values:

   ```sh
   BOOKSHELF_AUTH0_DOMAIN=your-tenant.us.auth0.com
   BOOKSHELF_API_CLIENT_ID=your-m2m-client-id
   BOOKSHELF_API_CLIENT_SECRET=your-m2m-client-secret
   BOOKSHELF_API_AUDIENCE=https://badrchoubai.dev/bookshelf-api
   ```

The Astro server uses the official `auth0` Node SDK's
`AuthenticationClient.oauth.clientCredentialsGrant()` method, requests only the
two read scopes, and caches tokens until shortly before expiry. The client
secret and access tokens must remain server-side.

### Local development

Copy `.dev.vars.example` to `.dev.vars`. For M2M, uncomment and fill all four
M2M settings and remove or comment out `API_TOKEN`. For the temporary legacy
fallback, leave every M2M setting absent and set only `API_TOKEN`.

Start the API separately from the sibling `bookshelf-api` directory, then start
Astro here. `API_URL` defaults to the deployed Fly API in `cloudflare.config.ts`.
To use a local API instead, prefix either command with
`API_URL=http://127.0.0.1:8082` and adjust the port to the API's `ADDR` setting.
Default development uses the M2M bindings; legacy mode swaps them for
`API_TOKEN` and requires that token:

```sh
npm run dev                         # M2M
npm run dev -- --mode legacy        # temporary API_TOKEN fallback
```

`.dev.vars` is ignored by Git. Do not commit credentials or access tokens.

### Cloudflare

Set the four M2M values as Worker secrets. The command prompts for the value so
it does not need to be placed in shell history:

```sh
npx cf workers secrets update BOOKSHELF_API_CLIENT_SECRET
# Repeat for BOOKSHELF_AUTH0_DOMAIN, BOOKSHELF_API_CLIENT_ID, and
# BOOKSHELF_API_AUDIENCE.
```

`API_URL` and the secret binding names are declared in `cloudflare.config.ts`;
secret values remain in Cloudflare's secret storage and are never committed.

For the temporary legacy fallback only, when no M2M settings are present:

```sh
npx cf workers secrets update API_TOKEN
```

Build and deploy the site with:

```sh
npm run deploy
```

Keep every credential out of `vars`, the repository, and client-side code.

## Legacy cover utilities

`scripts/fetch-covers.mjs` and `scripts/cover-colors.mjs` are retained for
reference, but their Markdown inputs have been removed. They are not part of the
Tigris workflow; do not run them.

## Checks

```sh
npm test
npm run typecheck
npm run build
```
