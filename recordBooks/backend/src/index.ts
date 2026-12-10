import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { BooksRepository } from "./books-repository.ts";
import { createBooksRoute } from "./routes/books.ts";

const dbPath = process.env.BOOKS_DB_PATH ?? fileURLToPath(new URL("../data/books.sqlite", import.meta.url));
if (dbPath !== ":memory:") {
    mkdirSync(dirname(dbPath), { recursive: true });
}

const app = new Hono();
const repository = new BooksRepository(dbPath);

app.get("/api/health", (c) => c.json({ status: "ok" }));
app.route("/", createBooksRoute(repository));

serve({ fetch: app.fetch, hostname: "127.0.0.1", port: 3001 }, ({ port }) => {
    console.log(`読書記録 API: http://127.0.0.1:${port}`);
});
