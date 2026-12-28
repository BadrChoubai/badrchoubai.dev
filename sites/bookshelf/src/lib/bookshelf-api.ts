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

/** Return null when API integration has not been configured. */
export async function listApiBooks(
  environment: ApiEnvironment,
): Promise<ApiBook[] | null> {
  const baseUrl = environment.API_URL?.trim().replace(/\/+$/, "");
  const token = environment.API_TOKEN;
  if (!baseUrl || !token) return null;

  const firstPage = await fetchPage(baseUrl, token, 1);
  const books = [...firstPage.data];
  for (let page = 2; page <= firstPage.meta.total_pages; page++) {
    const nextPage = await fetchPage(baseUrl, token, page);
    books.push(...nextPage.data);
  }
  return books;
}
