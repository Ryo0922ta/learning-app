# Vitest で同期例外を確認する

[学びの目次に戻る](../../progressIndex.md)

Repository から伝わる同期例外は Vitest の `toThrow()` で検証でき、例外の種類と登録後のDBの状態をそれぞれ確認できる。

## 実装例

空タイトルを直接登録し、SQLite の制約違反として拒否されることを確認する例です。[Repository の異常系テスト](../../../recordBooks/backend/tests/integration/books.repository.test.ts)

```ts
const countBefore = repository.list().length;

expect(() => repository.insert("")).toThrow(/CHECK constraint failed/);
expect(repository.list()).toHaveLength(countBefore);
```

関数を渡すと、Vitest がその中の登録処理を実行して例外を確認できます。
