import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import type { BooksRepository } from "../repositories/books.repository.ts";
import { createBookSchema } from "../schemas/requests/createBooks.schema.ts";
import { request } from "http";
import { checkBookIdSchema } from "../schemas/requests/checkBookId.schema.ts";
import { title } from "process";

export function createBooksRoute(repository: BooksRepository): Hono {
    const route = new Hono();

    route.get("/books", (c) => c.json(repository.list(), 200));

    route.get(
        "/books/:id",
        zValidator("param", checkBookIdSchema, (result, c) => {
            if (!result.success) {
                return c.json(
                    { message: "本のIDは正の整数を指定してください" },
                    400,
                );
            }
        }),
        (c) => {
            const { id } = c.req.valid("param");
            const result = repository.select(id);
            if (result === undefined) {
                return c.json({ message: "未登録のIDです。" }, 404);
            }
            return c.json(result, 200);
        },
    );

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

    route.patch(
        "/books/:id",
        zValidator("param", checkBookIdSchema, (result, c) => {
            if (!result.success) {
                return c.json(
                    { message: "本のIDは正の整数を指定してください" },
                    400,
                );
            }
        }),
        zValidator("json", createBookSchema, (result, c) => {
            if (!result.success) {
                return c.json(
                    {
                        message:
                            "タイトルが空白のみ、文字列以外は登録できません",
                    },
                    400,
                );
            }
        }),
        (c) => {
            const { id } = c.req.valid("param");
            const { title } = c.req.valid("json");
            const result = repository.update(id, title);
            if (result === undefined) {
                return c.json({ message: "未登録のIDです。" }, 404);
            }
            return c.json(result, 200);
        },
    );

    route.delete(
        "/books/:id",
        zValidator("param", checkBookIdSchema, (result, c) => {
            if (!result.success) {
                return c.json(
                    { message: "本のIDは正の整数を指定してください" },
                    400,
                );
            }
        }),
        (c) => {
            const { id } = c.req.valid("param");
            const result = repository.delete(id);
            if (result === undefined) {
                return c.json({ message: "未登録のIDです。" }, 404);
            }
            return c.body(null,204);
        },
    );

    route.notFound((c) => {
        return c.json(
            {
                message:
                    "指定したURLでは正しいHTTPレスポンスは定義されていません",
            },
            404,
        );
    });

    return route;
}
