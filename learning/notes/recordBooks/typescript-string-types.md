# TypeScript の String と string の使い分け

[学びの目次に戻る](../../progressIndex.md)

`String(row.title)` は実行時に値を文字列へ変換する関数呼び出しで、`title: string` は引数の型指定。

SQLite の `run()` に渡すタイトルにはプリミティブ型の `string` を使う。

## 実装例

読み出した値は `String()` で文字列に変換し、登録処理では `string` 型の引数を受け取ります。以下は対象箇所をまとめた抜粋です。[BooksRepository の実装](../../../recordBooks/backend/src/repositories/books.repository.ts)

```ts
const book = {
    id: Number(row.id),
    title: String(row.title),
};

function insertTitle(title: string) {
    return statement.run(title);
}
```

`String(row.title)` は実行時の変換です。`title: string` は型検査で使われ、値を変換する処理は行いません。
