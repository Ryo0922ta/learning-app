import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { BooksRepository } from "../../src/repositories/books.repository.ts";
import { initializeBooksSchema } from "../../src/schemas/books.schema.ts";

describe("タスク登録機能", () => {
    let db: DatabaseSync;
    let repository: BooksRepository;

    beforeEach(() => {
        db = new DatabaseSync(":memory:");
        initializeBooksSchema(db);
        db.exec(`
            INSERT INTO books (id, title) VALUES
                (1, 'test book1'),
                (2, 'test book2'),
                (3, 'test book3')
        `);
        repository = new BooksRepository(db);
    });

    afterEach(() => {
        db.close();
    });

    describe("正常系", () => {
        test("タイトルが空文字以外の場合１件登録可能", () => {
            const bookCountBeforeIsert = repository.list().length;
            const id = repository.insert("読書ノート");

            expect(
                repository.list(),
                "登録件数が１件増えていること",
            ).toHaveLength(bookCountBeforeIsert + 1);

            expect(id, "insertで返された値が連番になっていること").toBe(4);

            expect(repository.select(id)?.title).toBe("読書ノート");
        });
    });

    describe("異常系", () => {
        test.each([
            { label: "空文字", title: "" },
            { label: "半角スペース", title: " " },
            { label: "全角スペース", title: "　" },
        ])("タイトルが「$label」の場合は登録できない", ({ title }) => {
            const bookCountBeforeInsert = repository.list().length;

            // 空文字によってCHECK制約違反が発生すること
            expect(() => {
                (repository.insert(title),
                    "空文字によってCHECK制約違反が発生すること");
            }).toThrow(/CHECK constraint failed/);

            // 登録前後で件数が変化していないこと
            expect(
                repository.list().length,
                "登録前後で件数が変化していないこと",
            ).toBe(bookCountBeforeInsert);

            // 登録しようとした本が存在しないこと
            expect(
                repository.select(4),
                "登録前後で件数が変化していないこと",
            ).toBeUndefined();
        });
    });
});
