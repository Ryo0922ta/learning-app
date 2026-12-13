# 学習の進捗

- 直近の記録：読書記録（TypeScript）

## 読書記録（TypeScript）

- 担当段階：未確認
- 技術フェーズ：未確認
- 承認済みの担当：学習者が Repository の登録・1件取得と空タイトルのテストに取り組んだ。承認を受けて、Codex が `insert()` と `select()` のプレースホルダー化、例外のアサーション追加、バックエンドのファイル整理、DB 初期化とクローズのケース単位への変更を担当した。
- 実装状況：Hono の `GET /books` で一覧を返す。Repository の `insert()` と `select()` は SQL の値をバインドし、該当する本がなければ `select()` は `undefined` を返す。バックエンドのルート、Repository、スキーマ、型を役割別に配置し、SQLite に接続するテストを `recordBooks/backend/tests/integration/books.repository.test.ts` に移動した。 学習者は `insert(title: string): number` を実装し、SQLite に採番を任せ、`run().lastInsertRowid` を数値として返すようにした。
- テスト観点・動作確認：空文字の登録が SQLite の `CHECK` 制約違反となり、登録済みの3件が変わらず、ID 4 が存在しないことを確認した。ファイル整理後の Vitest は1件成功し、バックエンドの型チェックも成功した。移動後に CLI でテストを検出し、VS Code の実行ボタン表示は未確認。 これらは引数変更前の結果。引数変更後はタイトルを直接渡し、Vitest のメモリ上の SQLite で空文字・半角スペース・全角スペースの拒否を確認した。学習者が正常系を実装し、`読書ノート` の登録で例外が発生せず件数が1件増えることを確認した。DB をケース単位に分離した後、正常系に採番 ID が 4 であることと、その ID で登録した本を取得できることの検証を追加した。採番 ID を返す実装で Vitest を再実行し、正常系1件・異常系3件の計4件が成功した。
- 学んだこと：プレースホルダーで SQL と値を分ける。Repository から伝わる同期例外は Vitest の `toThrow()` で検証でき、例外の種類と登録後のDBの状態をそれぞれ確認できる。`String(row.title)` は実行時に値を文字列へ変換する関数呼び出しで、`title: string` は引数の型指定。SQLite の `run()` に渡すタイトルにはプリミティブ型の `string` を使う。SQLite の `trim(title)` は既定で文字列の両端から半角スペースを取り除く。`trim(title, ' ' || char(12288))` は半角スペースと全角スペース（U+3000）を両端から取り除き、両者が混ざった空白だけのタイトルも `CHECK` で拒否できる。既存のテーブルは `CREATE TABLE IF NOT EXISTS` では更新されない。Java版との比較は未確認。
- テスト用DBをメモリにした理由：以前は既存の `books_test.sqlite` を開くため、前回の実行や手作業で追加したデータが残った。`CREATE TABLE IF NOT EXISTS` では既存テーブルの制約が更新されず、実際に旧制約で登録された全角スペース1文字の行があった。メモリ DB は当初テストファイル内で共有していた。現在は外側の `describe` 内の `beforeEach` でケースごとに `new DatabaseSync(":memory:")` で空のDBを作り、スキーマと初期データ3件を用意する。空文字・半角スペース・全角スペースが拒否され、登録件数が変わらないことを確認する。`afterEach` で接続を閉じるため、正常系の登録結果が異常系に持ち越されず、`test.each()` の各ケースも同じ初期データと制約で検証できる。
- 課題の達成状況：新しい `CHECK` 制約で空文字・半角スペース・全角スペースの拒否を確認済み。承認を受け、`recordBooks/backend/data/books_test.sqlite` は ID 11・12 を除いて移行し、ID 1〜3 と採番履歴（12）を保持した。登録 API と登録フォームは未実装。
- 次回の作業：Repository が返す採番済み ID を使い、タイトルだけで `POST /books` を実装する。正常時は採番済みの本を `201` で返し、空文字と空白のみは `400` で拒否する。学習者が登録ハンドラー、採番に必要な Repository の変更、API テストに取り組み、Codex がヒントとレビューを担当する。

### SQLite のステートメント実行の使い分け

| 欲しい結果 | 使い方 | 読書記録での具体例 |
|---|---|---|
| INSERT で採番した ID | `.run().lastInsertRowid` | 本を登録し、その INSERT が採番した ID を受け取る |
| UPDATE・DELETE の変更件数 | `.run().changes` | 削除で1件なら `204`、0件なら `404` を返す |
| 結果の行を1件 | `.get()` | `SELECT` で本を1冊取得する。更新では `UPDATE ... RETURNING id, title` で更新後の本を受け取り、該当行がなければ `undefined` をもとに `404` を返す |
| 結果の行をまとめて取得 | `.all()` | `SELECT` で本の一覧を取得する |

更新・削除の例は設計書に沿った今後の実装例。

## タスク一覧の絞り込み（TypeScript）

- 担当段階：未確認
- 技術フェーズ：未確認
- 承認済みの担当：学習者が Hono の一覧 API と React の画面連携を実装し、API テスト4件と画面テスト「画面-01」を作成。「画面-01」では「完了」と「すべてに戻す」の通信チェックを追加し、「完了」クリック後の選択状態を HTTP `200` より先に確認する順に変更した。Codex は「未完了」の API と画面のサンプルテスト、タスク行のテスト ID、画面-01の残りの検証と処理コメントを追加し、ヒントと答え合わせを担当した。
- 実装状況：全件取得に `GET /tasks?status=all` を採用。`completed` は完了、`pending` は未完了を取得する。画面では `selectedStatus` から `URLSearchParams` でクエリを作り、取得した配列を表示する。各タスク行にはタスクIDから作る `data-testid` があり、たとえば `getByTestId("task-row-1")` で ID 1 の行を特定できる。
- テスト観点・動作確認：2026-12-10 に Vitest 5件が通過し、検証順の変更後に Playwright 2件の通過を再確認した。フロントの型チェックは 2026-12-09 に通過。API テストは成功時のステータスと JSON 全体、異常時の `400` とエラーメッセージを確認する。画面テストでは「未完了」で `GET /tasks?status=pending` の `200` と対象2件の表示を確認する。「画面-01」は初期表示 → 完了 → すべての各段階について、`status=all` → `status=completed` → `status=all` の `GET /tasks` と `200`、選択中のボタンの `aria-pressed`、タスク名と件数（3件 → 1件 → 3件）を確認する。
- 課題の達成状況：API と画面の絞り込みは合格。「画面-01」の合格条件をすべて確認した。
- 学んだこと：`selectedStatus` から URL を組み立て、`await` で受け取った配列を `setTasks` に渡す。`{ status }` は `{ status: status }` の省略形。API テストでは `satisfies Task[]` で期待値の型を確認し、`toEqual` で実際の JSON を検証する。Playwright ではボタンを役割と名前で探し、特定のタスク行はテスト ID で探せる。
- 今回学んだこと：`waitForResponse` はページ遷移やクリックの前に呼び出す。Playwright はレスポンスが届くたびに判定関数を呼び、一致したレスポンスは返された Promise を `await` して受け取る。`aria-pressed` はボタンの選択状態を表し、この画面ではスクリーンリーダーへの伝達と CSS の強調表示に使う。HTTP `200` は API の成功を示す。選択状態とレスポンスを確認する順番は、実際にそれらが起きた順番の検証にはならない。
- 課題資料との差：Docs リポジトリの `sample-task-management/task-list-filtering.md` の API と画面の合格条件にはクエリなしの `GET /tasks` が残っている。今回は採用した `status=all` の仕様で判定した。`sample-task-management/task-list-filtering-test-spec.md` の `peding` は誤記。`pending` は `200`、`peding` は `400` と確認した。
- 次回の作業：この課題の残作業は完了。次の課題は未選択。
