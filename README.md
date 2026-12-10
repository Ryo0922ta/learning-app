# TypeScript 学習アプリ

タスク一覧の絞り込みは [sample-task-management](sample-task-management/) にあります。Hono の API は [backend](sample-task-management/backend/)、React の画面は [frontend](sample-task-management/frontend/) にあります。

このリポジトリのルートからテストを実行します。

```bash
npm --prefix sample-task-management/backend test
npm --prefix sample-task-management/frontend run test:e2e
```

初回は各ディレクトリで `npm ci` を実行し、Playwright 用の Chromium が未導入なら `(cd sample-task-management/frontend && npx playwright install chromium)` を実行します。
