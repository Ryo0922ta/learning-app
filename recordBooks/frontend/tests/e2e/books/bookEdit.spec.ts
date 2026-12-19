import { expect, test, type Page, type Route } from "@playwright/test";

const originalTitle = "test book1";
const newTitle = "読書ノート 改訂版";

async function openEditor(page: Page) {
    await page.goto("/");
    const list = page.getByRole("region", { name: "本の一覧" });
    await list.getByRole("button", { name: originalTitle, exact: true }).click();
    const detail = page.getByRole("region", { name: "本の詳細" });
    await detail.getByRole("button", { name: "編集" }).click();
    const form = detail.getByRole("form", { name: "本の編集" });
    return { list, detail, form, title: form.getByRole("textbox", { name: "タイトル" }) };
}

async function mockEditApi(page: Page, onPatch: (route: Route) => Promise<void>) {
    await page.route("**/books", (route) => route.fulfill({
        status: 200,
        json: [{ id: 1, title: originalTitle }, { id: 2, title: "test book2" }],
    }));
    await page.route("**/books/1", (route) => {
        if (route.request().method() === "PATCH") return onPatch(route);
        return route.fulfill({ status: 200, json: { id: 1, title: originalTitle } });
    });
}

test.describe("本の編集", () => {
    test.describe("正常系", () => {
        test("タイトルを編集すると詳細と一覧に反映され、再読み込み後も残る", async ({
            page, request,
        }) => {
            // 既存の登録テストと並行実行しても件数を変えないよう、初期の本を編集して元に戻す。
            try {
                const { list, detail, form, title } = await openEditor(page);
                await expect(title).toHaveValue(originalTitle);
                await title.fill(newTitle);
                await form.getByRole("button", { name: "保存" }).click();

                await expect(detail.getByText(newTitle, { exact: true })).toBeVisible();
                await expect(form).toBeHidden();
                await expect(list.getByRole("button", { name: newTitle, exact: true })).toBeVisible();
                await expect(list.getByRole("button", { name: originalTitle, exact: true })).toBeHidden();

                await page.reload();
                await list.getByRole("button", { name: newTitle, exact: true }).click();
                await expect(detail.getByText(newTitle, { exact: true })).toBeVisible();
            } finally {
                const restored = await request.patch("/books/1", { data: { title: originalTitle } });
                expect(restored.status()).toBe(200);
            }
        });

        test("編集をキャンセルすると保存せず元の詳細に戻る", async ({ page }) => {
            let patchCount = 0;
            await mockEditApi(page, async (route) => {
                patchCount += 1;
                await route.fulfill({ status: 200, json: { id: 1, title: newTitle } });
            });

            const { list, detail, form, title } = await openEditor(page);
            await title.fill(newTitle);
            await form.getByRole("button", { name: "キャンセル" }).click();

            await expect(form).toBeHidden();
            await expect(detail.getByText(originalTitle, { exact: true })).toBeVisible();
            await expect(list.getByRole("button", { name: originalTitle, exact: true })).toBeVisible();
            expect(patchCount).toBe(0);
        });

        test("保存中は再送信と別の本への切り替えを防ぐ", async ({ page }) => {
            let finishSave!: () => void;
            const pendingSave = new Promise<void>((resolve) => { finishSave = resolve; });
            let patchCount = 0;
            await mockEditApi(page, async (route) => {
                patchCount += 1;
                await pendingSave;
                await route.fulfill({ status: 200, json: { id: 1, title: newTitle } });
            });

            const { list, detail, form, title } = await openEditor(page);
            await title.fill(newTitle);
            try {
                const patch = page.waitForRequest((request) =>
                    request.method() === "PATCH" && request.url().endsWith("/books/1"),
                );
                await form.getByRole("button", { name: "保存" }).click();
                await patch;
                await expect(form.getByRole("button", { name: "保存中…" })).toBeDisabled();
                await expect(title).toBeDisabled();
                await expect(form.getByRole("button", { name: "キャンセル" })).toBeDisabled();
                await expect(detail.getByRole("button", { name: "閉じる" })).toBeDisabled();
                await expect(list.getByRole("button", { name: "test book2" })).toBeDisabled();
            } finally {
                finishSave();
            }
            await expect(detail.getByText(newTitle, { exact: true })).toBeVisible();
            await expect(list.getByRole("button", { name: "test book2" })).toBeEnabled();
            expect(patchCount).toBe(1);
        });
    });

    test.describe("異常系", () => {
        test("空白タイトルの保存を拒否されたら理由と入力を保持する", async ({ page }) => {
            const message = "タイトルが空白のみ、文字列以外は登録できません";
            await mockEditApi(page, (route) => route.fulfill({
                status: 400,
                json: { message },
            }));
            const { list, form, title } = await openEditor(page);
            await title.fill("　");
            await form.getByRole("button", { name: "保存" }).click();

            await expect(form.getByRole("alert")).toHaveText(message);
            await expect(title).toHaveValue("　");
            await expect(list.getByRole("button", { name: originalTitle, exact: true })).toBeVisible();
            await expect(form.getByRole("button", { name: "保存" })).toBeEnabled();
        });

        test("保存対象の本が見つからない場合は理由と入力を保持する", async ({ page }) => {
            const message = "未登録のIDです。";
            await mockEditApi(page, (route) => route.fulfill({
                status: 404,
                json: { message },
            }));

            const { form, title } = await openEditor(page);
            await title.fill(newTitle);
            await form.getByRole("button", { name: "保存" }).click();

            await expect(form.getByRole("alert")).toHaveText(message);
            await expect(title).toHaveValue(newTitle);
        });

        test("通信に失敗した場合は入力を保持して再試行できる", async ({ page }) => {
            let attempts = 0;
            await mockEditApi(page, async (route) => {
                attempts += 1;
                if (attempts === 1) {
                    await route.abort();
                    return;
                }
                await route.fulfill({ status: 200, json: { id: 1, title: newTitle } });
            });

            const { list, detail, form, title } = await openEditor(page);
            await title.fill(newTitle);
            await form.getByRole("button", { name: "保存" }).click();

            await expect(form.getByRole("alert")).toHaveText("本を保存できませんでした。");
            await expect(title).toHaveValue(newTitle);
            await expect(list.getByRole("button", { name: originalTitle, exact: true })).toBeVisible();

            await form.getByRole("button", { name: "保存" }).click();
            await expect(detail.getByText(newTitle, { exact: true })).toBeVisible();
            await expect(form).toBeHidden();
            await expect(list.getByRole("button", { name: newTitle, exact: true })).toBeVisible();
        });
    });
});
