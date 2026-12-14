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
