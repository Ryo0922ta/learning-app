# 単体・結合・画面・システム E2E の分担

[学びの目次に戻る](../../progressIndex.md)

入力ルールはスキーマ単体、HTTP の契約は API 結合、採番・読み書き・`CHECK` 制約は Repository 結合で確認する。Service 層がある機能では、業務ルールの単体テストで Repository をモックし、Service 結合テストで DB への反映を確認する。

Playwright のテストは `tests/e2e/<機能名>/` に置き、機能名の `test.describe()` の下で正常系と異常系を分け、個々の `test()` は確認する振る舞いを名前にする。画面テストでは必要に応じて API 応答をモックし、主要なシステム E2E では実際の内部 API と専用 DB を使う。

## 実装例

同じ「本の登録」でも、確認する結果ごとにテストを選びます。現在のテストを探すときは、この対応を使えます。

| 保証したい仕様 | 置き場所とコードの例 |
| --- | --- |
| タイトルは文字列である | [入力スキーマの単体テスト](../../../recordBooks/backend/tests/unit/createBooks.schema.test.ts) で `safeParse({ title: 123 }).success` が `false` になることを確認する |
| 登録 API は `201` と本を返す | [API の結合テスト](../../../recordBooks/backend/tests/integration/books.route.test.ts) で `response.status` と JSON 本文を検証する |
| 失敗すると理由が画面に出る | [Playwright の画面テスト](../../../recordBooks/frontend/tests/e2e/books/booksForm.spec.ts) で `400` をモックし、`getByRole("alert")` の表示を検証する |
| 画面から保存した本が再読み込み後も残る | [システム E2E](../../../recordBooks/frontend/tests/e2e/books/books.spec.ts) で実際に保存し、`page.reload()` のあとに一覧の行を検証する |
