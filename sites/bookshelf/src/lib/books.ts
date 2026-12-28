import type { CollectionEntry } from "astro:content";
import { genres } from "../genres";
import type { ApiBook } from "./bookshelf-api";

export type BookStatus = ApiBook["status"];

export type BookData = CollectionEntry<"books">["data"] & {
  notes?: string;
  status?: BookStatus;
  coverUrl?: string;
};

export type ShelfBook = BookData & { id: string };

export function collectionBooks(
  entries: CollectionEntry<"books">[],
): ShelfBook[] {
  return entries.map(({ id, data, body }) => ({
    ...data,
    id,
    notes: body?.trim() ? `/books/${id}/` : undefined,
  }));
}

function isGenre(value: string): value is (typeof genres)[number] {
  return (genres as readonly string[]).includes(value);
}

export function apiBooksToShelfBooks(
  apiBooks: ApiBook[],
  entries: CollectionEntry<"books">[],
): ShelfBook[] {
  const localById = new Map(entries.map((entry) => [entry.id, entry]));

  return apiBooks.map((apiBook) => {
    if (!isGenre(apiBook.genre)) {
      throw new Error(`Unknown genre ${apiBook.genre} for book ${apiBook.id}`);
    }
    const local = localById.get(apiBook.id);

    return {
      id: apiBook.id,
      title: apiBook.title,
      author: apiBook.author,
      authorSort: apiBook.author_sort ?? local?.data.authorSort ?? undefined,
      genre: apiBook.genre,
      // Cover objects are keyed by API book ID. The proxy and colored fallback
      // handle any future book whose object has not been uploaded yet.
      coverUrl: `/api/covers/${encodeURIComponent(apiBook.id)}.jpg`,
      color: apiBook.color,
      link: apiBook.link ?? local?.data.link ?? undefined,
      // Note pages remain Markdown-backed during this phase. Do not link to
      // a page for API-only notes until raw Markdown rendering is migrated.
      notes: local?.body?.trim() ? `/books/${apiBook.id}/` : undefined,
      status: apiBook.status,
    };
  });
}
