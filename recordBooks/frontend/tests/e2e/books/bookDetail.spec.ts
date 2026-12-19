import { expect, test } from "@playwright/test";

test.describe("本の詳細表示", () => {
    test.beforeEach(async ({ page }) => {
        await page.route("**/books", (route) =>
            route.fulfill({
                status: 200,
                json: [{ id: 1, title: "読書ノート" }],
            }),
        );
    });

    test.describe("正常系", () => {
        test("選んだ本の詳細を表示し、閉じられる", async ({ page }) => {
            await page.route("**/books/1", (route) =>
                route.fulfill({
                    status: 200,
                    json: { id: 1, title: "読書ノート 改訂版" },
                }),
            );

            await page.goto("/");
            const list = page.getByRole("region", { name: "本の一覧" });
            await list.getByRole("button", { name: "読書ノート" }).click();

            const detail = page.getByRole("region", { name: "本の詳細" });
            await expect(detail.getByText("読書ノート 改訂版", { exact: true })).toBeVisible();
            await detail.getByRole("button", { name: "閉じる" }).click();
            await expect(detail).toBeHidden();
            await expect(list.getByRole("button", { name: "読書ノート" })).toBeVisible();
        });
    });

    test.describe("読み込み表示", () => {
        test("10秒未満で詳細を取得できる場合は読み込み中を表示しない", async ({ page }) => {
            await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
            await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
            let finishRequest!: () => void;
            const pendingRequest = new Promise<void>((resolve) => { finishRequest = resolve; });
            await page.route("**/books/1", async (route) => {
                await pendingRequest;
                await route.fulfill({ json: { id: 1, title: "読書ノート 改訂版" } });
            });

            await page.goto("/");
            const detail = page.getByRole("region", { name: "本の詳細" });
            const request = page.waitForRequest("**/books/1");
            try {
                await page.getByRole("button", { name: "読書ノート" }).click();
                await request;
                await expect(detail.getByText("読書ノート", { exact: true })).toBeVisible();
                await expect(detail.getByRole("button", { name: "編集" })).toBeDisabled();
                await page.clock.runFor(9_999);
                await expect(detail.getByRole("status")).toBeHidden();
            } finally {
                finishRequest();
            }

            await expect(detail.getByText("読書ノート 改訂版", { exact: true })).toBeVisible();
            await expect(detail.getByRole("button", { name: "編集" })).toBeEnabled();
            await page.clock.runFor(1_000);
            await expect(detail.getByRole("status")).toBeHidden();
        });

        test("詳細の取得に10秒以上かかる場合だけ読み込み中を表示する", async ({ page }) => {
            await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
            await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
            let finishRequest!: () => void;
            const pendingRequest = new Promise<void>((resolve) => { finishRequest = resolve; });
            await page.route("**/books/1", async (route) => {
                await pendingRequest;
                await route.fulfill({ json: { id: 1, title: "読書ノート 改訂版" } });
            });

            await page.goto("/");
            const detail = page.getByRole("region", { name: "本の詳細" });
            const request = page.waitForRequest("**/books/1");
            try {
                await page.getByRole("button", { name: "読書ノート" }).click();
                await request;
                await page.clock.runFor(9_999);
                await expect(detail.getByRole("status")).toBeHidden();
                await page.clock.runFor(1);
                await expect(detail.getByRole("status")).toHaveText("詳細を読み込み中…");
                await expect(detail.getByText("読書ノート", { exact: true })).toBeVisible();
            } finally {
                finishRequest();
            }

            await expect(detail.getByText("読書ノート 改訂版", { exact: true })).toBeVisible();
            await expect(detail.getByRole("status")).toBeHidden();
            await expect(detail.getByRole("button", { name: "編集" })).toBeEnabled();
        });

        test("本を切り替えると選んだタイトルをすぐに表示し以前の読み込み表示は出ない", async ({ page }) => {
            await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
            await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
            await page.route("**/books", (route) => route.fulfill({
                json: [{ id: 1, title: "読書ノート" }, { id: 2, title: "別の本" }],
            }));
            let finishRequest!: () => void;
            const pendingRequest = new Promise<void>((resolve) => { finishRequest = resolve; });
            await page.route("**/books/1", async (route) => {
                await pendingRequest;
                await route.fulfill({ json: { id: 1, title: "読書ノート 改訂版" } });
            });
            await page.route("**/books/2", (route) => route.fulfill({
                json: { id: 2, title: "別の本 改訂版" },
            }));

            await page.goto("/");
            const detail = page.getByRole("region", { name: "本の詳細" });
            const request = page.waitForRequest("**/books/1");
            try {
                await page.getByRole("button", { name: "読書ノート" }).click();
                await request;
                await expect(detail.getByText("読書ノート", { exact: true })).toBeVisible();

                await page.getByRole("button", { name: "別の本" }).click();
                await expect(detail.getByText("別の本 改訂版", { exact: true })).toBeVisible();
                await page.clock.runFor(10_000);
                await expect(detail.getByRole("status")).toBeHidden();
                await expect(detail.getByText("読書ノート", { exact: true })).toBeHidden();
            } finally {
                finishRequest();
            }
        });
    });

    test.describe("異常系", () => {
        test("選んだ本が見つからないときは詳細欄にエラーを表示する", async ({ page }) => {
            await page.route("**/books/1", (route) =>
                route.fulfill({
                    status: 404,
                    json: { message: "未登録のIDです。" },
                }),
            );

            await page.goto("/");
            const list = page.getByRole("region", { name: "本の一覧" });
            const book = list.getByRole("button", { name: "読書ノート" });
            await book.click();

            const detail = page.getByRole("region", { name: "本の詳細" });
            await expect(detail.getByRole("alert")).toHaveText("指定された本が見つかりません。");
            await expect(book).toBeVisible();
        });
    });
});
