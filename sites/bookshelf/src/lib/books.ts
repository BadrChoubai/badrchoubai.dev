import type { ApiBook } from "./bookshelf-api";

export type BookStatus = ApiBook["status"];

export type BookData = {
  title: string;
  author: string;
  authorSort?: string;
  genre: string;
  status: BookStatus;
  color: string;
  link?: string;
  coverUrl?: string;
};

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

export function apiBooksToShelfBooks(apiBooks: ApiBook[]): BookData[] {
  // The export contains the complete library and a status for every book. Keep
  // every book in the genre shelves and use status only to populate the panels.
  return apiBooks.map((apiBook) => {
    return {
      title: apiBook.title,
      author: apiBook.author,
      genre: apiBook.genre,
      status: apiBook.status,
      coverUrl: shelfCoverUrl(apiBook),
      color: apiBook.color,
    };
  });
}

export function selectStatusPanels(books: BookData[]) {
  return {
    readingNow: books.filter((book) => book.status === "reading"),
    wantToRead: books.filter((book) => book.status === "want_to_read"),
  };
}
