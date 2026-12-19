# 選択状態から一覧取得のクエリを組み立てる

[学びの目次に戻る](../../progressIndex.md)

`selectedStatus` から URL を組み立て、`await` で受け取った配列を `setTasks` に渡す。

`{ status }` は `{ status: status }` の省略形。

## 実装例

選択された状態を `URLSearchParams` に渡して URL を組み立てます。取得に成功した結果は、呼び出し側で `setTasks()` に渡します。[タスク管理の App.tsx](../../../sample-task-management/frontend/src/App.tsx)

```ts
const params = new URLSearchParams({ status: selectedStatus });
const response = await fetch(`/tasks?${params.toString()}`);

if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
}

const tasks: Task[] = await response.json();
setTasks(tasks);
```

`selectedStatus` が `"pending"` なら、リクエスト先は `/tasks?status=pending` になります。
