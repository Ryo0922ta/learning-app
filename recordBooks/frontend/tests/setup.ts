import type { FullConfig } from "@playwright/test";

const initialTitles = ["test book1", "test book2", "test book3"];

export default async function seedBooks(config: FullConfig) {
    const baseURL = config.projects[0]?.use.baseURL;
    if (!baseURL) {
        throw new Error("Playwright の baseURL が設定されていません。");
    }

    // サーバーの起動後に、E2E 用のメモリDBへ初期データを登録する。
    const booksUrl = new URL("/books", baseURL);
    for (const title of initialTitles) {
        const response = await fetch(booksUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title }),
        });

        if (response.status !== 201) {
            throw new Error(`初期データ「${title}」の登録に失敗しました (HTTP ${response.status})。`);
        }
    }
}
