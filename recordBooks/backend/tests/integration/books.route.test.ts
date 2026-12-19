import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { BooksRepository } from "../../src/repositories/books.repository.ts";
import { createBooksRoute } from "../../src/routes/books.route.ts";
import { initializeBooksSchema } from "../../src/schemas/books.schema.ts";
import { title } from "process";

const recordedId: number = 1;
const unrecordedId: number = 999;
const unExpectedRecordedId: number = 1.001;
const recordedTitle = "更新 books";

describe("本のAPIテスト", () => {
    let db: DatabaseSync;
    let route: ReturnType<typeof createBooksRoute>;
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
        route = createBooksRoute(repository);
    });

    afterEach(() => {
        db.close();
    });

    describe("本の一覧 API", () => {
        function getBook() {
            return route.request("/books", {
                method: "GET",
            });
        }
        function ungetBook(input: string) {
            return route.request(`/${input}`, {
                method: "GET",
            });
        }

        describe("正常系", () => {
            test("一覧結果を取得", async () => {
                const response = await getBook();
                const body = await response.json();
                expect(response.status, "httpレスポンス200が返る").toBe(200);
                expect(
                    body,
                    "取得した結果が一覧取得SQLの結果と整合する",
                ).toStrictEqual(repository.list());
            });
        });

        describe("異常系", () => {
            test("一覧結果を取得しない", async () => {
                const response = await ungetBook("test");
                const body = await response.json();

                expect(response.status, "httpレスポンス404が返る").toBe(404);
                expect(
                    body,
                    "不正なHTTPレスポンスの場合はカスタムエラー文言が返る",
                ).toStrictEqual({
                    message:
                        "指定したURLでは正しいHTTPレスポンスは定義されていません",
                });
            });
        });
    });

    describe("本の詳細 API", () => {
        function getDetailBook(id: string | number) {
            // return route.request(`/books/:${id}`← この指定ではない。
            // routeの定義とは異なる。
            return route.request(`/books/${id}`, {
                method: "GET",
            });
        }

        describe("正常系", () => {
            test("詳細結果を取得", async () => {
                const response = await getDetailBook(1);
                const body = await response.json();

                expect(response.status, "httpレスポンス200が返る").toBe(200);
                expect(
                    body,
                    "取得した結果が詳細取得SQLの結果と整合する",
                ).toStrictEqual(repository.select(recordedId));
            });
        });

        describe("異常系", () => {
            test("負の整数の場合、正の整数で指定して下さいの文言が返る", async () => {
                const response = await getDetailBook(-1);
                const body = await response.json();

                expect(response.status, "httpレスポンス400が返る").toBe(400);
                expect(
                    body,
                    "負の整数の場合は正の整数を指定してくださいの文言が返る",
                ).toStrictEqual({
                    message: "本のIDは正の整数を指定してください",
                });
            });
            test("正の整数かつ、未登録のIDの場合,未登録のIDであるメッセージが返る", async () => {
                const response = await getDetailBook(999);
                const body = await response.json();

                expect(response.status, "httpレスポンス404が返る").toBe(404);
                expect(body, "未登録のIDであるメッセージが返る").toStrictEqual({
                    message: "未登録のIDです。",
                });
            });
        });
    });

    describe("本の登録 API", () => {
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
                expect(await response.json()).toStrictEqual({
                    id: expect.any(Number),
                    title: "読書ノート",
                });
            });
        });

        describe("異常系", () => {
            test("入力が不正な場合はエラー理由を 400 で返す", async () => {
                const response = await postBook(123);

                expect(response.status).toBe(400);
                expect(await response.json()).toStrictEqual({
                    message: "タイトルを文字列で入力してください。",
                });
            });
        });
    });
    describe("本の更新 API", () => {
        function getDetailBook(id: string | number) {
            // return route.request(`/books/:${id}`← この指定ではない。
            // routeの定義とは異なる。
            return route.request(`/books/${id}`, {
                method: "GET",
            });
        }

        function patchBook(id: string | number, title: string | number) {
            return route.request(`/books/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title }),
            });
        }

        describe("正常系", () => {
            test("登録した本の ID 登録済みの本に新しいタイトルを送る", async () => {
                //更新前の値
                const beforeResponse = await getDetailBook(recordedId);
                const beforeResult = await beforeResponse.json();

                //更新した後の検証
                const response = await patchBook(recordedId, recordedTitle);
                const updated = await response.json();
                expect(response.status).toBe(200);

                // 更新前の値と更新後の値の比較
                expect(beforeResult.title).not.toBe(updated.title);

                // APIが意図したタイトル,idを返しているか
                expect(await updated).toStrictEqual({
                    id: recordedId,
                    title: recordedTitle,
                });

                // dbに期待される値が保存されているかどうか
                expect(await updated).toStrictEqual(
                    repository.select(recordedId),
                );
            });
        });

        describe("異常系", () => {
            test("空白だけのタイトルを送る場合、エラー理由と400が返るかつ元のタイトルが保持されている", async () => {
                const response = await patchBook(recordedId, " ");
                const rusult = await response.json();
                expect(response.status).toBe(400);
                expect(rusult.message).toBe(
                    "タイトルが空白のみ、文字列以外は登録できません",
                );
                expect(repository.select(recordedId)?.title).not.toBe(""); //これだけだと空白であることしか検証していない
                expect(repository.select(recordedId)).toStrictEqual({
                    id: 1,
                    title: "test book1",
                });
            });
            test("不正なIDを指定している場合、エラー理由と400が返る", async () => {
                const response = await patchBook(
                    unExpectedRecordedId,
                    "不正なIDを指定",
                );
                const result = await response.json();
                expect(response.status).toBe(400);
                expect(result.message).toBe(
                    "本のIDは正の整数を指定してください",
                );
            });
            test("未登録のIDを指定している場合、エラー理由と404が返る", async () => {
                const response = await patchBook(
                    unrecordedId,
                    "未登録のIDを指定",
                );
                const rusult = await response.json();
                expect(response.status).toBe(404);
                expect(rusult.message).toBe("未登録のIDです。");
            });
        });
    });

    describe("本の削除 API", () => {
        function deleteBook(id: string | number) {
            return route.request(`/books/${id}`, {
                method: "DELETE",
            });
        }

        describe("正常系", () => {
            test("一件の削除", async () => {
                const response = await deleteBook(1);
                expect(response.status, "httpレスポンス204が返る").toBe(204);
                expect(
                    response.body,
                    "取得したレスポンスが空である",
                ).toStrictEqual(null);
                expect(repository.select(1)).toBe(undefined)
                expect(repository.list()).toStrictEqual([
                    { id: 2, title: "test book2" },
                    { id: 3, title: "test book3" },
                ]);
            });
        });

        describe("異常系", () => {
            test("負の整数の場合、正の整数で指定して下さいの文言が返る", async () => {
                const response = await deleteBook(-1);
                const body = await response.json();

                expect(response.status, "httpレスポンス400が返る").toBe(400);
                expect(
                    body,
                    "負の整数の場合は正の整数を指定してくださいの文言が返る",
                ).toStrictEqual({
                    message: "本のIDは正の整数を指定してください",
                });
            });
            test("正の整数かつ、未登録のIDの場合,未登録のIDであるメッセージが返る", async () => {
                const response = await deleteBook(999);
                const body = await response.json();

                expect(response.status, "httpレスポンス404が返る").toBe(404);
                expect(body, "未登録のIDであるメッセージが返る").toStrictEqual({
                    message: "未登録のIDです。",
                });
            });
        });
    });
});
