# Playwright で操作前にレスポンスを待ち受ける

[学びの目次に戻る](../../progressIndex.md)

`waitForResponse` はページ遷移やクリックの前に呼び出す。

Playwright はレスポンスが届くたびに判定関数を呼び、一致したレスポンスは返された Promise を `await` して受け取る。

選択状態とレスポンスを確認する順番は、実際にそれらが起きた順番の検証にはならない。

## 実装例

「未完了」ボタンを押す前に、対応するレスポンスの待ち受けを登録する例です。[タスク絞り込みの Playwright テスト](../../../sample-task-management/frontend/e2e/task-filter.spec.ts)

```ts
const pendingButton = page.getByRole("button", { name: "未完了", exact: true });
const pendingResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return response.request().method() === "GET" &&
        url.pathname === "/tasks" &&
        url.searchParams.get("status") === "pending";
});

await pendingButton.click();
expect((await pendingResponse).status()).toBe(200);
```

待ち受けを作る行では `await` せず、ボタンを押した後でレスポンスを待ちます。
