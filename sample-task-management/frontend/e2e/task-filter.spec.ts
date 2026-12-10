import { expect, test } from "@playwright/test";

test("未完了を選ぶと未完了のタスク2件が表示される", async ({ page }) => {
    // 画面の操作や表示の変化を待つのでawaitが多い
    await page.goto("/");
    // タスク一覧のというnameの範囲を探して変数に格納
    const taskList = page.getByRole("region", { name: "タスク一覧" });
    // その範囲の指定したタグを検知
    await expect(taskList.getByRole("listitem")).toHaveCount(3);

    //ボタンのセレクターを変数に格納
    const pendingButton = taskList.getByRole("button", {
        name: "未完了",
        exact: true,
    });

    // page,responseはテスト実行時に自動でplaywrightが作成するオブジェクト
    // ボタンを押下する前に監視をしておく必要があるためここで、呼び出しを記述している。
    // page.waitForResponseが呼ばれるとplaywrightがhttpレスポンスを監視して、変数に代入する宣言
    // 指定したレスポンスを待って、引数に受け取ったら受け取った値を利用して、returnにその指定した判定を返す
    // pendingResponseにはpromiseが渡されているので　awaitをつけておくと受け取ったレスポンスを取り出すことができる
    const pendingResponse = page.waitForResponse((response) => {
        const url = new URL(response.url());

        return (
            response.request().method() === "GET" &&
            url.pathname === "/tasks" &&
            url.searchParams.get("status") === "pending"
        );
    });

    await pendingButton.click();
    // 実際にresponseを受け取って処理を実行し、pendiungResponseに値が入るのはここ
    // ↑は不正確　正確には条件にあったレスポンスをawaitで受け取り、httpステータスが200か確認
    expect((await pendingResponse).status()).toBe(200);

    await expect(taskList.getByRole("listitem")).toHaveCount(2);

    // {exact : true} 探している文字が完全一致する
    // 省略すると文字を含むという判定になる
    await expect(
        taskList.getByText("一覧 API のレスポンスを確認する", { exact: true }),
    ).toBeVisible();

    await expect(
        taskList.getByText("完了・未完了の条件を API に渡す", { exact: true }),
    ).toBeVisible();

    // 完了ステータスのタスクがゼロ
    const rows = taskList.getByRole("listitem");
    await expect(rows.getByText("完了", { exact: true })).toHaveCount(0);
});

test("画面-01 「完了」を選び、「すべて」に戻す", async ({ page }) => {
    // all と completed で共通のレスポンス判定をアロー関数にまとめる。
    // 呼び出すと監視が始まり、一致したレスポンスを受け取るための Promise が返る。
    const waitForTasksResponse = (status: "all" | "completed") =>
        page.waitForResponse((response) => {
            // レスポンスが届くたびに Playwright がこの関数を呼ぶ。
            const url = new URL(response.url());

            // GET /tasks で、クエリの status が引数と一致したら true を返す。
            return (
                response.request().method() === "GET" &&
                url.pathname === "/tasks" &&
                url.searchParams.get("status") === status
            );
        });

    // 全件表示で期待する3件のタスク名。
    const allTaskTitles = [
        "タスク一覧の表示項目を決める",
        "一覧 API のレスポンスを確認する",
        "完了・未完了の条件を API に渡す",
    ];

    // ページを開くと一覧の通信が始まるので、先に status=all の監視を登録する。
    const initialResponse = waitForTasksResponse("all");
    await page.goto("/");
    expect((await initialResponse).status()).toBe(200);

    // タスク一覧の範囲と、その中の行・ボタンを探すための Locator を用意する。
    const taskList = page.getByRole("region", { name: "タスク一覧" });
    const rows = taskList.getByRole("listitem");
    const allButton = taskList.getByRole("button", { name: "すべて", exact: true });
    const completedButton = taskList.getByRole("button", {
        name: "完了",
        exact: true,
    });

    // 初期状態では「すべて」が選択され、画面に期待する3件が表示される。
    await expect(allButton).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveCount(3);
    for (const title of allTaskTitles) {
        // exact で名前を照合し、toBeVisible で画面に見えていることを確認する。
        await expect(rows.getByText(title, { exact: true })).toBeVisible();
    }

    // 「完了」のクリックに先立って status=completed の監視を登録する。
    const completedResponse = waitForTasksResponse("completed");
    await completedButton.click();
    await expect(completedButton).toHaveAttribute("aria-pressed", "true");
    expect((await completedResponse).status()).toBe(200);

    // 「完了」が選択され、ID 1 のタスクだけが表示される。
    await expect(rows).toHaveCount(1);
    await expect(
        taskList.getByTestId("task-row-1").getByText("タスク一覧の表示項目を決める", { exact: true }),
    ).toBeVisible();
    // 一覧の行に「完了」のステータスが1件、「未完了」が0件あることを確認する。
    await expect(rows.getByText("完了", { exact: true })).toHaveCount(1);
    await expect(rows.getByText("未完了", { exact: true })).toHaveCount(0);

    // 「すべて」に戻す操作で発生する status=all の通信を待つ。
    const allResponse = waitForTasksResponse("all");
    await allButton.click();
    expect((await allResponse).status()).toBe(200);

    // 「すべて」が再び選択され、最初と同じ3件が表示される。
    await expect(allButton).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveCount(3);
    for (const title of allTaskTitles) {
        await expect(rows.getByText(title, { exact: true })).toBeVisible();
    }
});
