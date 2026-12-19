# SQLite のプレースホルダー・実行メソッド・RETURNING

[学びの目次に戻る](../../progressIndex.md)

プレースホルダーで SQL と値を分ける。

| 欲しい結果 | 使い方 | 読書記録での具体例 |
|---|---|---|
| INSERT で採番した ID | `.run().lastInsertRowid` | 本を登録し、その INSERT が採番した ID を受け取る |
| UPDATE・DELETE の変更件数 | `.run().changes` | 削除で1件なら `204`、0件なら `404` を返す |
| 結果の行を1件 | `.get()` | `SELECT` で本を1冊取得する。更新では `UPDATE ... RETURNING id, title` で更新後の本を受け取り、該当行がなければ `undefined` をもとに `404` を返す |
| 結果の行をまとめて取得 | `.all()` | `SELECT` で本の一覧を取得する |

更新 API では `UPDATE ... RETURNING id, title`、削除 API では `DELETE FROM books WHERE id = ?` と削除件数を使う処理を実装済み。

## 実装例

登録時に SQL とタイトルを分けて渡し、実行結果から採番 ID を取得します。[BooksRepository の実装](../../../recordBooks/backend/src/repositories/books.repository.ts)

```ts
const statement = db.prepare(
    "INSERT INTO books (id, title) VALUES (NULL, ?)",
);
const result = statement.run("読書ノート");
const id = Number(result.lastInsertRowid);

const book = db.prepare("SELECT id, title FROM books WHERE id = ?").get(id);
const books = db.prepare("SELECT id, title FROM books ORDER BY id").all();
```


## SQL と実行結果の関係

SQL は DB に対する操作を指定し、実行メソッドは JavaScript 側で結果を受け取る方法を指定する。SQLite のメモリ DB で次の組み合わせを確認した。

| SQL | run() | get() | all() |
|---|---|---|---|
| SELECT | 実行情報 | 最初の1行 | 全行 |
| UPDATE / DELETE | 実行情報 | undefined | [] |
| UPDATE / DELETE RETURNING | 実行情報 | 結果の最初の1行 | 結果の全行 |

`run()` の `changes` は変更件数、`lastInsertRowid` は接続上の直近の成功した INSERT に関する行 ID。UPDATE や SELECT で取得した値を、更新対象や取得対象の ID として扱わない。

`get()` は返却される行を1行に絞る。UPDATE や DELETE の対象行数は SQL の WHERE 句で決まるため、複数行が条件に該当すれば処理は全対象行に実行される。

## 更新・削除と RETURNING

```ts
const updated = db.prepare(
    "UPDATE books SET title = ? WHERE id = ? RETURNING id, title"
).get("更新 books", 1);
```

登録済み ID 1 なら更新後の `{ id: 1, title: "更新 books" }`、未登録 ID なら `undefined` が返る。現行の更新 API はこの結果から 200 と 404 を判定する。

```ts
const deleted = db.prepare(
    "DELETE FROM books WHERE id = ? RETURNING id, title"
).get(1);
```

DELETE RETURNING では削除前の行を取得できる。現在の削除 API は 204 の空の本文を返すため、削除件数を使って成否を判定する。

[BooksRepository の実装](../../../recordBooks/backend/src/repositories/books.repository.ts) · [Node.js の SQLite API](https://nodejs.org/api/sqlite.html) · [SQLite RETURNING](https://www.sqlite.org/lang_returning.html)

## DB 製品ごとの更新結果取得

| DB | UPDATE RETURNING | 方法 |
|---|---|---|
| SQLite | 対応 | UPDATE RETURNING |
| PostgreSQL | 対応 | UPDATE RETURNING |
| MySQL | 非対応 | 同一トランザクションで UPDATE と SELECT |

MySQL の例。

```sql
START TRANSACTION;
UPDATE books SET title = '更新 books' WHERE id = 1;
SELECT id, title FROM books WHERE id = 1;
COMMIT;
```

InnoDB では更新対象行のロックをトランザクション終了まで保持するため、更新から取得までの間に別のトランザクションが同じ行を先に上書きすることを防げる。実際には同じ接続で実行し、失敗時はロールバックする。Spring Boot と MyBatis でもトランザクション内で UPDATE と SELECT を組み合わせる方法が使える。MySQL・PostgreSQL は公式仕様を確認し、実機での実行は未確認。

[MySQL UPDATE](https://dev.mysql.com/doc/refman/9.7/en/update.html) · [InnoDB のロック](https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html) · [PostgreSQL RETURNING](https://www.postgresql.org/docs/current/dml-returning.html)


## DELETE 文と削除件数

DELETE は行単位の操作であるため、`DELETE id, title FROM books` のように列名を指定する必要はなく、この構文は SQLite ではエラーになる。

```ts
delete(id: number): number | undefined {
    const statement = this.db.prepare(
        "DELETE FROM books WHERE id = ?",
    );
    const result = statement.run(id);
    if (Number(result.changes) === 0) {
        return undefined;
    }
    return Number(result.changes);
}
```

当初は `result === undefined` で削除対象の有無を判断しようとしていた。run() は削除対象がなくても実行情報を返すため、`changes` を見て判定する。戻り値を `void | undefined` にした場合は成功と未登録を呼び出し元で区別できない。現在の実装では削除件数または `undefined` を返す。

| 対象 | result.changes | Repository の戻り値 | HTTP ステータス |
|---|---|---|---|
| 登録済み ID | 1 | 1 | 204 |
| 未登録 ID | 0 | undefined | 404 |

[BooksRepository の実装](../../../recordBooks/backend/src/repositories/books.repository.ts)
