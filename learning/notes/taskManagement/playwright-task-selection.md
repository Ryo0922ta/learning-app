# 絞り込みボタンの選択状態とタスク行を検証する

[学びの目次に戻る](../../progressIndex.md)

Playwright ではボタンを役割と名前で探し、特定のタスク行はテスト ID で探せる。

`aria-pressed` はボタンの選択状態を表し、この画面ではスクリーンリーダーへの伝達と CSS の強調表示に使う。

## 実装例

「完了」が選ばれていることと、完了済みの行だけが残ることを確認する例です。[選択状態とタスク行を定義する実装](../../../sample-task-management/frontend/src/App.tsx) · [Playwright の確認例](../../../sample-task-management/frontend/e2e/task-filter.spec.ts)

```ts
const list = page.getByRole("region", { name: "タスク一覧" });
const completed = list.getByRole("button", { name: "完了", exact: true });

await completed.click();
await expect(completed).toHaveAttribute("aria-pressed", "true");
await expect(list.getByRole("listitem")).toHaveCount(1);
await expect(list.getByTestId("task-row-1")).toBeVisible();
```

`aria-pressed` でボタンの状態を、`data-testid` で特定のタスク行が見えることを確認します。
