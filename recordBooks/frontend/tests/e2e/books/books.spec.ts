import { expect, test } from "@playwright/test";

test.describe("本の登録", () => {
    test.describe("正常系", () => {
        test("読書記録の登録フォームを表示する", async ({ page }) => {
            await page.goto("/");

            await expect(page.getByRole("heading", { name: "読書記録" })).toBeVisible();

            const form = page.getByRole("form", { name: "本の登録" });
            await expect(form.getByRole("textbox", { name: "タイトル" })).toBeVisible();
            await expect(form.getByRole("button", { name: "保存" })).toBeVisible();
        });
    });
});
