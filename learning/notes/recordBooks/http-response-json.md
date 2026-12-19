# HTTP 応答の JSON・空の本文と 204 の扱い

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


## Hono の json() と body()、204 No Content

`c.json(data, status)` はデータを JSON 形式にして本文で返す。第1引数が本文、第2引数が HTTP ステータスである。ステータスを省略すると通常は 200 になる。

`c.body(data, status)` は指定された本文を直接返す。第1引数を `null` とすると本文が存在しないレスポンスを返せる。

| 書き方 | HTTP ステータス | レスポンス本文 |
|---|---|---|
| `c.json(204)` | 200 | `204` |
| `c.json(null, 200)` | 200 | `null` |
| `c.json({ message: "" }, 200)` | 200 | `{"message":""}` |
| `c.body(null, 204)` | 204 | 空 |

### 自分が間違えていた点

削除 API で `return c.json(204)` と書き、204 を設定したつもりだった。実際には第1引数の 204 が本文になり、ステータスは 200 のままだった。

次に `c.json({ message: "" }, 204)` や `c.json(null, 204)` と書いたが、どちらも JSON 本文を生成する。204 No Content は本文を返せないため、Hono の型定義では `c.json()` のステータスとして 204 を指定できず、TypeScript がオーバーロードのエラーを出した。

### 正しい実装とテスト

```ts
return c.body(null, 204);
```

正常時は HTTP ステータスと空の本文を検証する。

```ts
const response = await route.request("/books/1", { method: "DELETE" });
expect(response.status).toBe(204);
expect(await response.text()).toBe("");
```

`Response.body` が `null` であることも本文がないことの確認に使える。204 に JSON パーサーを使用すると空の本文を解析できない。404 や 400 で JSON のエラー理由を返したときは `response.json()` を使う。

[削除 API の実装](../../../recordBooks/backend/src/routes/books.route.ts) · [削除 API のテスト](../../../recordBooks/backend/tests/integration/books.route.test.ts)
