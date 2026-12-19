# 登録 API の処理の流れ

[学びの目次に戻る](../../progressIndex.md)

```mermaid
flowchart TD
    Request["POST /books に JSON を送信"] --> Validator["zValidator が createBookSchema で入力を検証"]
    DTO["CreateBookRequest の interface"] -. "型チェックでスキーマの出力を確認" .-> Validator
    Validator --> Valid{"title が文字列で空白だけではない？"}
    Valid -- "いいえ" --> Rejected["400 とエラー理由を返す"]
    Valid -- "はい" --> Handler["c.req.valid('json') で検証済みの title を取得"]
    Handler --> Repository["repository.insert(title) で SQLite に登録"]
    Repository --> Id["lastInsertRowid から採番された ID を取得"]
    Id --> Created["201 と id・title を返す"]
```

## 実装例

JSON の検証と、検証済みの値を保存する処理です。[登録 API の実装](../../../recordBooks/backend/src/routes/books.route.ts) · [Zod の登録スキーマ](../../../recordBooks/backend/src/schemas/requests/createBooks.schema.ts)

```ts
route.post(
    "/books",
    zValidator("json", createBookSchema, (result, c) => {
        if (!result.success) {
            return c.json(
                { message: "タイトルを文字列で入力してください。" },
                400,
            );
        }
    }),
    (c) => {
        const { title } = c.req.valid("json");
        const id = repository.insert(title);
        return c.json({ id, title }, 201);
    },
);
```
