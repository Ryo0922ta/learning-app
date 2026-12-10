import { expect, test } from "vitest";
import { tasksRoute, type Task } from "./tasks";

test("API-01 全てのタスクを取得", async () => {
    const expectedTasks = [
        { id: 1, title: "タスク一覧の表示項目を決める", completed: true },
        { id: 2, title: "一覧 API のレスポンスを確認する", completed: false },
        { id: 3, title: "完了・未完了の条件を API に渡す", completed: false },
    ] satisfies Task[];

    const response = await tasksRoute.request("/tasks?status=all");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(expectedTasks);
});

test("API-02 未完了のタスクのみ取得", async () => {
    const expectedTasks = [
        { id: 2, title: "一覧 API のレスポンスを確認する", completed: false },
        { id: 3, title: "完了・未完了の条件を API に渡す", completed: false },
    ] satisfies Task[];

    const response = await tasksRoute.request("/tasks?status=pending");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(expectedTasks);
});

test("API-03 完了のタスクのみ取得", async () => {
    const expectedTasks = [
        { id: 1, title: "タスク一覧の表示項目を決める", completed: true },
    ] satisfies Task[];

    const response = await tasksRoute.request("/tasks?status=completed");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(expectedTasks);
});

test("API-04 不正な条件", async () => {
    const expectedMessage = { message: "不正なステータスです" };
    const response = await tasksRoute.request("/tasks?status=test");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual(expectedMessage);
});

test("API-05 条件の省略", async () => {
    const expectedMessage = { message: "不正なステータスです" };
    const response = await tasksRoute.request("/tasks");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual(expectedMessage);
});
