import { z } from "astro/zod";

const apiBookSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  author_sort: z.string().nullable(),
  genre: z.string(),
  cover_url: z.string().nullable(),
  color: z.string(),
  link: z.string().nullable(),
  status: z.enum(["want_to_read", "reading", "read"]),
});

const apiListSchema = z.object({
  data: z.array(apiBookSchema),
  meta: z.object({
    total_pages: z.number().int().nonnegative(),
  }),
});

export type ApiBook = z.infer<typeof apiBookSchema>;

export interface ApiEnvironment {
  API_URL?: string;
  API_TOKEN?: string;
}

type ApiList = z.infer<typeof apiListSchema>;

const API_CACHE_TTL_MS = 60_000;
const cache = new Map<string, { books: ApiBook[]; expiresAt: number }>();
const pendingRequests = new Map<string, Promise<ApiBook[]>>();

async function fetchPage(
  baseUrl: string,
  token: string,
  page: number,
): Promise<ApiList> {
  const query = new URLSearchParams({
    page: String(page),
    limit: "100",
    sort: "title",
    order: "asc",
  });
  const response = await fetch(`${baseUrl}/api/v1/books?${query}`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(
      `Bookshelf API request failed: ${response.status} ${response.statusText}`,
    );
  }
  return apiListSchema.parse(await response.json());
}

/** Fetch every page, fetching the remaining pages concurrently. */
async function fetchAllBooks(
  baseUrl: string,
  token: string,
): Promise<ApiBook[]> {
  const firstPage = await fetchPage(baseUrl, token, 1);
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.meta.total_pages - 1) },
      (_, index) => fetchPage(baseUrl, token, index + 2),
    ),
  );
  return [firstPage, ...remainingPages].flatMap((page) => page.data);
}

/**
 * Return null when API integration has not been configured. Successful
 * responses are cached briefly and concurrent renders share one request.
 */
export async function listApiBooks(
  environment: ApiEnvironment,
): Promise<ApiBook[] | null> {
  const baseUrl = environment.API_URL?.trim().replace(/\/+$/, "");
  const token = environment.API_TOKEN;
  if (!baseUrl || !token) return null;

  const cacheKey = JSON.stringify([baseUrl, token]);
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.books;
  if (cached) cache.delete(cacheKey);

  const pending = pendingRequests.get(cacheKey);
  if (pending) return pending;

  const request = fetchAllBooks(baseUrl, token)
    .then((books) => {
      cache.set(cacheKey, {
        books,
        expiresAt: Date.now() + API_CACHE_TTL_MS,
      });
      return books;
    })
    .finally(() => {
      pendingRequests.delete(cacheKey);
    });
  pendingRequests.set(cacheKey, request);
  return request;
}
