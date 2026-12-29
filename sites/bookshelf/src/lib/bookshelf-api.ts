import { z } from "astro/zod";
import {
  bookshelfApiBaseUrl,
  getBookshelfAccessToken,
} from "./bookshelf-server";

const apiBookSchema = z.object({
  // Only temporary legacy API_TOKEN responses include an ID. Restricted M2M
  // responses never do; it is used solely to find legacy private covers.
  id: z.string().optional(),
  title: z.string(),
  author: z.string(),
  genre: z.string(),
  cover_url: z.string().nullable(),
  color: z.string(),
  // Only temporary legacy responses include status. Astro uses it to exclude
  // non-read books; restricted M2M responses are already limited to read books.
  status: z.enum(["want_to_read", "reading", "read"]).optional(),
});

const apiExportSchema = z.object({
  data: z.array(apiBookSchema),
});

export type ApiBook = z.infer<typeof apiBookSchema>;

const API_CACHE_TTL_MS = 60_000;
const cache = new Map<string, { books: ApiBook[]; expiresAt: number }>();
const pendingRequests = new Map<string, Promise<ApiBook[]>>();

/** Fetch all read books from one consistent, unpaginated API snapshot. */
async function fetchExport(baseUrl: string, token: string): Promise<ApiBook[]> {
  const response = await fetch(`${baseUrl}/api/v1/export/books`, {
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
  return apiExportSchema.parse(await response.json()).data;
}

/**
 * Fetch books from the API. Authentication is required.
 * Successful responses are cached briefly and concurrent renders share requests.
 */
export async function listApiBooks(): Promise<ApiBook[]> {
  const baseUrl = bookshelfApiBaseUrl();
  const token = await getBookshelfAccessToken();
  if (!token) {
    throw new Error("Bookshelf API authentication is not configured");
  }

  const cacheKey = JSON.stringify([baseUrl, token]);
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.books;
  if (cached) cache.delete(cacheKey);

  const pending = pendingRequests.get(cacheKey);
  if (pending) return pending;

  const request = fetchExport(baseUrl, token)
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
