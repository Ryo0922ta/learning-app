# Playwright のセレクターとアクセシビリティ上の役割

[学びの目次に戻る](../../progressIndex.md)

`locator()` は CSS セレクター、`getByRole()` はアクセシビリティ上の役割で要素を探す。`<ul>` は `list`、その中の `<li>` は `listitem`。`aria-label` は名前を付ける属性で、`<section aria-label="本の一覧">` は名前付きの `region` として取得できる。本の件数は一覧の枠 `<ul>` の中にある `li` を `locator(".book-list li")` または `getByRole("listitem")` で数える。

## 実装例

名前付きの一覧に範囲を絞り、行を数える例です。[画面テストのロール指定](../../../recordBooks/frontend/tests/e2e/books/booksForm.spec.ts) · [E2E の CSS セレクター](../../../recordBooks/frontend/tests/e2e/books/books.spec.ts)

```ts
const list = page.getByRole("region", { name: "本の一覧" });
const books = list.getByRole("listitem");
await expect(books).toHaveCount(3);

// CSS セレクターで同じ行を取得する場合
const rows = page.locator(".books-list-section .book-list li");
await expect(rows).toHaveCount(3);
```

`3` は、初期データが3冊ある状態の期待値です。
