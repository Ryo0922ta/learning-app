import { expect, test } from "@playwright/test";

test.describe("本の登録", () => {
    test.describe("正常系", () => {
        test("登録した本が再読み込み後も表示されることを確認する", async ({
            page,
        }) => {
            const title = "読書ノート";

            // 初期表示
            await page.goto("/");
            const books = page.locator(".books-list-section .book-list li");
            // 条件を作っておくことが可能なのか
            const registeredBook = books.filter({ hasText: /^読書ノート$/ });
            await expect(books).toHaveCount(3);

            // 実際に画面から保存し、一覧に反映されたことを確認する。
            const form = page.getByRole("form", { name: "本の登録" });
            await form.getByRole("textbox", { name: "タイトル" }).fill(title);
            await form.getByRole("button", { name: "保存" }).click();

            await expect(books).toHaveCount(4);
            await expect(registeredBook).toHaveCount(1);

            // 再読み込み後も、保存した本が一覧に残る。
            await page.reload();
            await expect(books).toHaveCount(4);
            await expect(registeredBook).toHaveCount(1);
        });
    });
});

test.describe("本の削除", () => {
    test.describe("正常系", () => {
        test("指定した本だけ削除され、再読み込み後も他の本は残る", async ({ page, request }) => {
            const targetTitle = "削除する読書記録";
            const otherTitle = "保持する読書記録";
            const ids: number[] = [];

            // 登録テストと同じファイルで順番に実行し、削除用の本はケース内で用意する。
            try {
                for (const title of [targetTitle, otherTitle]) {
                    const created = await request.post("/books", { data: { title } });
                    expect(created.status()).toBe(201);
                    const book = await created.json();
                    ids.push(book.id);
                }

                await page.goto("/");
                const list = page.getByRole("region", { name: "本の一覧" });
                const target = list.getByRole("button", { name: targetTitle, exact: true });
                const other = list.getByRole("button", { name: otherTitle, exact: true });
                await expect(target).toBeVisible();
                await expect(other).toBeVisible();

                await target.click();
                const detail = page.getByRole("region", { name: "本の詳細" });
                await detail.getByRole("button", { name: "削除", exact: true }).click();
                const confirmation = detail.getByRole("group", { name: "削除確認" });
                await expect(confirmation.getByText(`「${targetTitle}」を削除しますか？`)).toBeVisible();
                await confirmation.getByRole("button", { name: "削除する" }).click();

                await expect(detail).toBeHidden();
                await expect(target).toBeHidden();
                await expect(other).toBeVisible();

                await page.reload();
                await expect(other).toBeVisible();
                await expect(target).toBeHidden();
            } finally {
                for (const id of ids) {
                    const deleted = await request.delete(`/books/${id}`);
                    expect([204, 404]).toContain(deleted.status());
                }
            }
        });
    });
});
