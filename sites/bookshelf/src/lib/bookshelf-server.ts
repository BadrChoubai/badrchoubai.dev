import { getSecret } from "astro:env/server";
import { AuthenticationClient } from "auth0/legacy";

const DEFAULT_API_URL = "https://bookshelf-api-t03qxg.fly.dev";
const READ_SCOPES = "read:books read:covers";
const TOKEN_EXPIRY_SKEW_MS = 60_000;

interface M2MConfig {
  domain: string;
  clientId: string;
  clientSecret: string;
  audience: string;
  cacheKey: string;
}

interface CachedToken {
  key: string;
  value: string;
  expiresAt: number;
}

let cachedToken: CachedToken | undefined;
let pendingToken: { key: string; request: Promise<string> } | undefined;

function optionalSecret(name: string): string | undefined {
  // Astro 7's dev-time getSecret() snapshot can predate Cloudflare's binding
  // initialization. Fall back only when getSecret() has no value; production
  // continues to use the adapter-provided runtime binding first.
  const value =
    getSecret(name) ??
    (typeof process === "undefined" ? undefined : process.env[name]);
  return value?.trim() || undefined;
}

export function bookshelfApiBaseUrl(): string {
  const configured = optionalSecret("API_URL") ?? DEFAULT_API_URL;
  return configured.replace(/\/+$/, "");
}

function m2mConfig(): M2MConfig | null {
  const domain = optionalSecret("BOOKSHELF_AUTH0_DOMAIN");
  const clientId = optionalSecret("BOOKSHELF_API_CLIENT_ID");
  const clientSecret = optionalSecret("BOOKSHELF_API_CLIENT_SECRET");
  const audience = optionalSecret("BOOKSHELF_API_AUDIENCE");

  if (!domain && !clientId && !clientSecret && !audience) return null;
  if (!domain || !clientId || !clientSecret || !audience) {
    throw new Error("Incomplete Bookshelf M2M configuration");
  }

  return {
    domain,
    clientId,
    clientSecret,
    audience,
    cacheKey: JSON.stringify([domain, clientId, audience]),
  };
}

async function requestM2MToken(config: M2MConfig): Promise<string> {
  const auth = new AuthenticationClient({
    domain: config.domain,
    clientId: config.clientId,
    clientSecret: config.clientSecret,
  });
  // The SDK forwards additional grant body fields to Auth0. Keeping this in a
  // variable also preserves its ClientCredentialsGrantRequest parameter type.
  const grantRequest = { audience: config.audience, scope: READ_SCOPES };
  const response = await auth.oauth.clientCredentialsGrant(grantRequest);
  const {
    access_token: accessToken,
    expires_in: expiresIn,
    token_type: tokenType,
  } = response.data;

  if (
    !accessToken ||
    tokenType !== "Bearer" ||
    !Number.isFinite(expiresIn) ||
    expiresIn <= 0
  ) {
    throw new Error("Auth0 returned an invalid client-credentials response");
  }

  cachedToken = {
    key: config.cacheKey,
    value: accessToken,
    expiresAt:
      Date.now() + Math.max(0, expiresIn * 1000 - TOKEN_EXPIRY_SKEW_MS),
  };
  return accessToken;
}

/**
 * Return a server-only bearer token. A complete M2M configuration takes
 * precedence over the temporary legacy API_TOKEN fallback. Partial M2M
 * configuration fails closed instead of silently using that fallback.
 */
export async function getBookshelfAccessToken(): Promise<string | null> {
  const config = m2mConfig();
  if (!config) return optionalSecret("API_TOKEN") ?? null;

  if (
    cachedToken?.key === config.cacheKey &&
    cachedToken.expiresAt > Date.now()
  ) {
    return cachedToken.value;
  }
  if (pendingToken?.key === config.cacheKey) return pendingToken.request;

  const request = requestM2MToken(config);
  pendingToken = { key: config.cacheKey, request };
  try {
    return await request;
  } finally {
    if (pendingToken?.request === request) pendingToken = undefined;
  }
}
