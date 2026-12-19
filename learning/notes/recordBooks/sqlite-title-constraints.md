# 半角・全角スペースと SQLite のタイトル制約

[学びの目次に戻る](../../progressIndex.md)

SQLite の `trim(title)` は既定で文字列の両端から半角スペースを取り除く。

`trim(title, ' ' || char(12288))` は半角スペースと全角スペース（U+3000）を両端から取り除き、両者が混ざった空白だけのタイトルも `CHECK` で拒否できる。

既存のテーブルは `CREATE TABLE IF NOT EXISTS` では更新されない。

## 実装例

テーブル定義に入れている制約です。第2引数に、両端から除く半角スペースと全角スペースを指定します。[SQLite スキーマ](../../../recordBooks/backend/src/schemas/books.schema.ts)

```sql
title TEXT NOT NULL CHECK (length(trim(title, ' ' || char(12288))) > 0)
```

違いをその場で確認する SQL です。両方とも半角と全角が混ざった空白だけの文字列を渡しています。

```sql
SELECT
    length(trim(' ' || char(12288))) AS default_length,
    length(trim(' ' || char(12288), ' ' || char(12288))) AS explicit_length;
-- default_length は 1、explicit_length は 0
```
