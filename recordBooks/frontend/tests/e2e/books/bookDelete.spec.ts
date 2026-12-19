import { expect, test, type Page, type Route } from "@playwright/test";

const targetTitle = "削除対象の本";
const otherTitle = "残す本";

async function mockDeleteApi(page: Page, onDelete: (route: Route) => Promise<void>) {
    await page.route("**/books", (route) => route.fulfill({
        json: [{ id: 1, title: targetTitle }, { id: 2, title: otherTitle }],
    }));
    await page.route("**/books/1", (route) => {
        if (route.request().method() === "DELETE") return onDelete(route);
        return route.fulfill({ json: { id: 1, title: targetTitle } });
    });
}

async function openConfirmation(page: Page) {
    await page.goto("/");
    const list = page.getByRole("region", { name: "本の一覧" });
    await list.getByRole("button", { name: targetTitle, exact: true }).click();
    const detail = page.getByRole("region", { name: "本の詳細" });
    await detail.getByRole("button", { name: "削除", exact: true }).click();
    const confirmation = detail.getByRole("group", { name: "削除確認" });
    return { list, detail, confirmation };
}

test.describe("本の削除画面", () => {
    test.describe("正常系", () => {
        test("削除対象を確認でき、キャンセルすると本が残る", async ({ page }) => {
            let deleteCount = 0;
            await mockDeleteApi(page, async (route) => {
                deleteCount += 1;
                await route.fulfill({ status: 204 });
            });

            const { list, detail, confirmation } = await openConfirmation(page);
            await expect(confirmation.getByText(`「${targetTitle}」を削除しますか？`)).toBeVisible();
            await confirmation.getByRole("button", { name: "キャンセル" }).click();

            await expect(confirmation).toBeHidden();
            await expect(detail.getByText(targetTitle, { exact: true })).toBeVisible();
            await expect(list.getByRole("button", { name: targetTitle, exact: true })).toBeVisible();
            await expect(detail.getByRole("button", { name: "削除", exact: true })).toBeEnabled();
            expect(deleteCount).toBe(0);
        });

        test("削除中は二重送信や別の本への切り替えを防ぐ", async ({ page }) => {
            let finishDelete!: () => void;
            const pendingDelete = new Promise<void>((resolve) => { finishDelete = resolve; });
            let deleteCount = 0;
            await mockDeleteApi(page, async (route) => {
                deleteCount += 1;
                await pendingDelete;
                await route.fulfill({ status: 204 });
            });

            const { list, detail, confirmation } = await openConfirmation(page);
            try {
                const deletion = page.waitForRequest((request) =>
                    request.method() === "DELETE" && request.url().endsWith("/books/1"),
                );
                await confirmation.getByRole("button", { name: "削除する" }).click();
                await deletion;
                await expect(confirmation.getByRole("button", { name: "削除中…" })).toBeDisabled();
                await expect(confirmation.getByRole("button", { name: "キャンセル" })).toBeDisabled();
                await expect(detail.getByRole("button", { name: "閉じる" })).toBeDisabled();
                await expect(list.getByRole("button", { name: otherTitle })).toBeDisabled();
            } finally {
                finishDelete();
            }

            await expect(detail).toBeHidden();
            await expect(list.getByRole("button", { name: targetTitle, exact: true })).toBeHidden();
            await expect(list.getByRole("button", { name: otherTitle })).toBeEnabled();
            expect(deleteCount).toBe(1);
        });
    });

    test.describe("異常系", () => {
        test("削除対象が見つからない場合はAPIの理由を表示し一覧を保持する", async ({ page }) => {
            const message = "未登録のIDです。";
            await mockDeleteApi(page, (route) => route.fulfill({
                status: 404,
                json: { message },
            }));

            const { list, confirmation } = await openConfirmation(page);
            await confirmation.getByRole("button", { name: "削除する" }).click();
            await expect(confirmation.getByRole("alert")).toHaveText(message);
            await expect(list.getByRole("button", { name: targetTitle, exact: true })).toBeVisible();
            await expect(confirmation.getByRole("button", { name: "キャンセル" })).toBeEnabled();
        });

        test("通信失敗時は一覧を保持して再試行できる", async ({ page }) => {
            let attempts = 0;
            await mockDeleteApi(page, async (route) => {
                attempts += 1;
                if (attempts === 1) {
                    await route.abort();
                    return;
                }
                await route.fulfill({ status: 204 });
            });

            const { list, detail, confirmation } = await openConfirmation(page);
            await confirmation.getByRole("button", { name: "削除する" }).click();
            await expect(confirmation.getByRole("alert")).toHaveText("本を削除できませんでした。");
            await expect(list.getByRole("button", { name: targetTitle, exact: true })).toBeVisible();
            await expect(confirmation.getByRole("button", { name: "削除する" })).toBeEnabled();

            await confirmation.getByRole("button", { name: "削除する" }).click();
            await expect(detail).toBeHidden();
            await expect(list.getByRole("button", { name: targetTitle, exact: true })).toBeHidden();
            await expect(list.getByRole("button", { name: otherTitle, exact: true })).toBeVisible();
        });
    });
});
