# Vitest で API のステータスと JSON を確認する

[学びの目次に戻る](../../progressIndex.md)

HTTP `200` は API の成功を示す。

API テストでは `satisfies Task[]` で期待値の型を確認し、`toEqual` で実際の JSON を検証する。

## 実装例

完了済みのタスクだけを返す API テストの抜粋です。[タスク一覧の API テスト](../../../sample-task-management/backend/src/routes/tasks.test.ts)

```ts
const expectedTasks = [
    { id: 1, title: "タスク一覧の表示項目を決める", completed: true },
] satisfies Task[];

const response = await tasksRoute.request("/tasks?status=completed");

expect(response.status).toBe(200);
expect(await response.json()).toEqual(expectedTasks);
```

`satisfies Task[]` で期待値の型を確認し、`toEqual()` で実際に返った JSON と比較します。
