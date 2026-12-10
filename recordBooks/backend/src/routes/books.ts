import { Hono } from "hono";
import type { BooksRepository } from "../books-repository.ts";

export function createBooksRoute(repository: BooksRepository): Hono {
    const route = new Hono();

    route.get("/books", (c) => c.json(repository.list()));

    return route;
}
