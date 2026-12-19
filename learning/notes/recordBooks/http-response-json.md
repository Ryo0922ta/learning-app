# HTTP 応答の JSON 解析エラーを調べる

[学びの目次に戻る](../../progressIndex.md)

`SyntaxError: Unexpected non-whitespace character after JSON at position 4 (line 1 column 5)` は「JSON 値の直後、1行目の5文字目（0始まりの位置4）に、予期しない空白以外の文字が見つかった」という意味。今回の `GET /test` では、Hono の既定のテキスト応答 `404 Not Found` を `response.json()` で読もうとして、数値 `404` のあとに続く `N` で失敗した。同じエラーが出たら、HTTP ステータス・`Content-Type`・本文を確認する。テキストなら `response.text()`、JSON なら `response.json()` で読む。JSON の書式が壊れている場合も同様の解析エラーが起こり得る。

## 実装例

本文が不明なときは、まずテキストとして確認します。下はトラブルシューティング用の例です。

```ts
const response = await route.request("/test");

console.log(response.status);
console.log(response.headers.get("content-type"));
console.log(await response.text());
```

既定のテキスト応答なら本文は `404 Not Found` です。共通の `404` を JSON に変更している場合は、期待するエラーメッセージを `response.json()` で検証できます。同じレスポンスの本文を `text()` で読んだ後に確認を続ける場合は、その文字列を使います。[本のルートの 404 設定](../../../recordBooks/backend/src/routes/books.route.ts)
