import assert from "node:assert/strict";
import test from "node:test";

import { apiBooksToShelfBooks, selectStatusPanels } from "../src/lib/books.ts";

function apiBook(overrides = {}) {
  return {
    title: "Example Book",
    author: "Example Author",
    genre: "Fiction",
    status: "read",
    cover_url: null,
    color: "#5b90c1",
    ...overrides,
  };
}

test("maps every reading status in the complete library export", () => {
  const books = apiBooksToShelfBooks([
    apiBook({ id: "finished", title: "Finished", status: "read" }),
    apiBook({ id: "current", title: "Current", status: "reading" }),
    apiBook({ id: "future", title: "Future", status: "want_to_read" }),
    apiBook({ title: "Restricted M2M Book" }),
  ]);

  assert.deepEqual(
    books.map((book) => book.title),
    ["Finished", "Current", "Future", "Restricted M2M Book"],
  );
});

test("maps public shelf fields and status without private metadata", () => {
  const [book] = apiBooksToShelfBooks([
    apiBook({
      id: "private-id",
      status: "reading",
      notes: "must not reach the shelf",
      cover_url: "/api/v1/covers/private-id",
    }),
  ]);

  assert.deepEqual(book, {
    title: "Example Book",
    author: "Example Author",
    genre: "Fiction",
    status: "reading",
    coverUrl: "/api/covers/private-id",
    color: "#5b90c1",
  });
  assert.equal("notes" in book, false);
  assert.equal("id" in book, false);
});

test("selects only current and wanted books for the status panels", () => {
  const books = apiBooksToShelfBooks([
    apiBook({ title: "Finished", status: "read" }),
    apiBook({ title: "Current", status: "reading" }),
    apiBook({ title: "Future", status: "want_to_read" }),
    apiBook({ title: "Current Too", status: "reading" }),
  ]);

  const { readingNow, wantToRead } = selectStatusPanels(books);
  assert.deepEqual(
    readingNow.map((book) => book.title),
    ["Current", "Current Too"],
  );
  assert.deepEqual(
    wantToRead.map((book) => book.title),
    ["Future"],
  );
  assert.equal(books.length, 4, "the complete genre library is unchanged");
});
