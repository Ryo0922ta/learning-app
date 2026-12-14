import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { BooksRepository } from "../../src/repositories/books.repository.ts";
import { createBooksRoute } from "../../src/routes/books.route.ts";
import { initializeBooksSchema } from "../../src/schemas/books.schema.ts";

describe("本の登録 API", () => {
    let db: DatabaseSync;
    let route: ReturnType<typeof createBooksRoute>;

    beforeEach(() => {
        db = new DatabaseSync(":memory:");
        initializeBooksSchema(db);
        route = createBooksRoute(new BooksRepository(db));
    });

    afterEach(() => {
        db.close();
    });

    function postBook(title: string | number) {
        return route.request("/books", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title }),
        });
    }

    describe("正常系", () => {
        test("登録した本の ID とタイトルを 201 で返す", async () => {
            const response = await postBook("読書ノート");

            expect(response.status).toBe(201);
            expect(await response.json()).toEqual({
                id: expect.any(Number),
                title: "読書ノート",
            });
        });
    });

    describe("異常系", () => {
        test("入力が不正な場合はエラー理由を 400 で返す", async () => {
            const response = await postBook(123);

            expect(response.status).toBe(400);
            expect(await response.json()).toEqual({
                message: "タイトルを文字列で入力してください。",
            });
        });
    });
});
