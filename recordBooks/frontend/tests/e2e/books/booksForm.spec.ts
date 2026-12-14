import { expect, test } from "@playwright/test";

test.describe("本の登録フォーム", () => {
    test.describe("正常系", () => {
        test("見出しと入力欄と保存ボタンを表示する", async ({ page }) => {
            await page.goto("/");

            await expect(page.getByRole("heading", { name: "読書記録" })).toBeVisible();
            const form = page.getByRole("form", { name: "本の登録" });
            await expect(form.getByRole("textbox", { name: "タイトル" })).toBeVisible();
            await expect(form.getByRole("button", { name: "保存" })).toBeVisible();
        });
    });

    test.describe("異常系", () => {
        test("保存が拒否されたときにエラーを表示し、入力と一覧を保持する", async ({
            page,
        }) => {
            await page.route("**/books", async (route) => {
                if (route.request().method() === "POST") {
                    await route.fulfill({
                        status: 400,
                        json: { message: "タイトルを文字列で入力してください。" },
                    });
                    return;
                }

                await route.fulfill({
                    status: 200,
                    json: [{ id: 1, title: "登録済みの本" }],
                });
            });

            await page.goto("/");
            const books = page.getByRole("region", { name: "本の一覧" }).getByRole("listitem");
            await expect(books).toHaveText(["登録済みの本"]);

            const form = page.getByRole("form", { name: "本の登録" });
            const title = form.getByRole("textbox", { name: "タイトル" });
            await title.fill("　");
            await form.getByRole("button", { name: "保存" }).click();

            await expect(form.getByRole("alert")).toHaveText("タイトルを文字列で入力してください。");
            await expect(title).toHaveValue("　");
            await expect(books).toHaveText(["登録済みの本"]);
        });
    });
});
