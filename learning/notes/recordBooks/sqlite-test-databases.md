# Vitest と Playwright のメモリDB

[学びの目次に戻る](../../progressIndex.md)

## Vitest の結合テスト

以前は既存の `books_test.sqlite` を開くため、前回の実行や手作業で追加したデータが残った。`CREATE TABLE IF NOT EXISTS` では既存テーブルの制約が更新されず、実際に旧制約で登録された全角スペース1文字の行があった。メモリ DB は当初テストファイル内で共有していた。現在は外側の `describe` 内の `beforeEach` でケースごとに `new DatabaseSync(":memory:")` で空のDBを作り、スキーマと初期データ3件を用意する。空文字・半角スペース・全角スペースが拒否され、登録件数が変わらないことを確認する。`afterEach` で接続を閉じるため、正常系の登録結果が異常系に持ち越されず、`test.each()` の各ケースも同じ初期データと制約で検証できる。

## Playwright の初期データ

Playwright が専用のメモリ DB でバックエンドを起動し、`globalSetup` が実行開始時に `test book1`〜`test book3` を登録する。

## 実装例

Vitest の初期化と終了処理を、初期データ1冊で示した例です。[Repository の結合テスト](../../../recordBooks/backend/tests/integration/books.repository.test.ts)

```ts
let db: DatabaseSync;
let repository: BooksRepository;

beforeEach(() => {
    db = new DatabaseSync(":memory:");
    initializeBooksSchema(db);
    db.prepare("INSERT INTO books (id, title) VALUES (?, ?)").run(1, "test book1");
    repository = new BooksRepository(db);
});

afterEach(() => {
    db.close();
});
```

Playwright では E2E 用のバックエンドを別プロセスで起動します。次は設定の抜粋です。[Playwright の設定](../../../recordBooks/frontend/playwright.config.ts) · [API 経由の初期データ登録](../../../recordBooks/frontend/tests/setup.ts)

```ts
globalSetup: "./tests/setup.ts",
webServer: [
    {
        command: "npm start",
        cwd: "../backend",
        env: { BOOKS_DB_PATH: ":memory:" },
        url: "http://127.0.0.1:3001/api/health",
        reuseExistingServer: false,
    },
],
```

実際の設定では、同じ `webServer` に Vite の起動設定もあります。
