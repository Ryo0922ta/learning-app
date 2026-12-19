# 詳細取得 API のパスと ID の検証

[学びの目次に戻る](../../progressIndex.md)

ルート定義では `/books/:id`、実際のリクエストでは `/books/1` と書く。`/books/:1` は `":1"` が渡るため、Zod の ID 検証で `400` になる。検証を通過した ID を数値で `select()` に渡し、該当する本がない場合は `404` を返す。

## 実装例

スキーマが文字列の ID を検証・変換し、ハンドラーが数値の ID で本を探します。[ID のスキーマ](../../../recordBooks/backend/src/schemas/requests/checkBookId.schema.ts) · [詳細 API の実装](../../../recordBooks/backend/src/routes/books.route.ts)

```ts
const checkBookIdSchema = z.object({
    id: z.string()
        .regex(/^[0-9]+$/)
        .transform(Number)
        .refine((id) => Number.isSafeInteger(id) && id > 0),
});

route.get(
    "/books/:id",
    zValidator("param", checkBookIdSchema, (result, c) => {
        if (!result.success) {
            return c.json({ message: "本のIDは正の整数を指定してください" }, 400);
        }
    }),
    (c) => {
        const { id } = c.req.valid("param");
        const book = repository.select(id);

        if (book === undefined) {
            return c.json({ message: "未登録のIDです。" }, 404);
        }

        return c.json(book, 200);
    },
);
```

リクエストは `route.request("/books/1")` と書きます。`/books/:1` だとコロンも ID の一部になります。
