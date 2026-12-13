import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { BooksRepository } from "../repositories/books.repository.ts";
import { createBookSchema } from "../schemas/requests/createBooks.schema.ts";

export function createBooksRoute(repository: BooksRepository): Hono {
    const route = new Hono();

    route.get("/books", (c) => c.json(repository.list()));

    route.post(
        "/books",
        // 外部から受け取った JSON は登録ハンドラーに渡す前に検証する。
        zValidator("json", createBookSchema, (result, c) => {
            if (!result.success) {
                return c.json(
                    { message: "タイトルを文字列で入力してください。" },
                    400,
                );
            }
        }),
        (c) => {
            // 検証済みのデータを取り出す
            const { title } = c.req.valid("json");
            const id = repository.insert(title);
            return c.json({ id, title }, 201);
        },
    );

    return route;
}
