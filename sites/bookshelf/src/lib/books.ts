import type { CollectionEntry } from "astro:content";
import type { ApiBook } from "./bookshelf-api";

export type BookData = Omit<CollectionEntry<"books">["data"], "genre"> & {
  genre: string;
  coverUrl?: string;
};

export type ShelfBook = BookData & { id?: string };

export function collectionBooks(
  entries: CollectionEntry<"books">[],
): ShelfBook[] {
  return entries.map(({ id, data }) => ({
    ...data,
    id,
  }));
}

const API_COVER_PREFIX = "/api/v1/covers/";

function shelfCoverUrl(apiBook: ApiBook): string | undefined {
  if (apiBook.cover_url) {
    if (!apiBook.cover_url.startsWith(API_COVER_PREFIX)) {
      return apiBook.cover_url;
    }
    const name = apiBook.cover_url.slice(API_COVER_PREFIX.length);
    if (
      !name ||
      name.includes("/") ||
      name.includes("\\") ||
      name.includes("?") ||
      name.includes("#")
    ) {
      throw new Error("Bookshelf API returned an invalid cover path");
    }
    return `/api/covers/${encodeURIComponent(name)}`;
  }

  // Temporary legacy responses do not generate a restricted cover path. M2M
  // responses never include this optional ID.
  if (apiBook.id) {
    return `/api/covers/${encodeURIComponent(apiBook.id)}`;
  }
  return undefined;
}

export function apiBooksToShelfBooks(apiBooks: ApiBook[]): ShelfBook[] {
  // M2M responses omit both ID and status and are limited to read books by the
  // API. Every other response must have an explicit read status; unexpected or
  // missing statuses fail closed.
  const readBooks = apiBooks.filter(
    (apiBook) =>
      apiBook.status === "read" ||
      (apiBook.id === undefined && apiBook.status === undefined),
  );
  return readBooks.map((apiBook) => {
    return {
      title: apiBook.title,
      author: apiBook.author,
      genre: apiBook.genre,
      coverUrl: shelfCoverUrl(apiBook),
      color: apiBook.color,
    };
  });
}
