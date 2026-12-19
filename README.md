# TypeScript 学習アプリ

タスク一覧の絞り込みは [sample-task-management](sample-task-management/) にあります。Hono の API は [backend](sample-task-management/backend/)、React の画面は [frontend](sample-task-management/frontend/) にあります。

このリポジトリのルートからテストを実行します。

```bash
npm --prefix sample-task-management/backend test
npm --prefix sample-task-management/frontend run test:e2e
```

初回は各ディレクトリで `npm ci` を実行し、Playwright 用の Chromium が未導入なら `(cd sample-task-management/frontend && npx playwright install chromium)` を実行します。

## 専用ポートを開放

確認 — ポート 5174 を使っているプロセスと、その PID を表示します。
```
lsof -nP -iTCP:5174 -sTCP:LISTEN
```
停止 — 31138 を、確認コマンドの PID 欄に出た番号に置き換えます。
```
/bin/kill -TERM 31138
```

