import { Hono } from "hono";

export type Task = {
    id: number;
    title: string;
    completed: boolean;
};

const sampleTasks: Task[] = [
    { id: 1, title: "タスク一覧の表示項目を決める", completed: true },
    { id: 2, title: "一覧 API のレスポンスを確認する", completed: false },
    { id: 3, title: "完了・未完了の条件を API に渡す", completed: false },
];

const tasksRoute = new Hono();

tasksRoute.get("/tasks", (c) => {
    const status = c.req.query("status");

    if (status === "all") {
        return c.json(sampleTasks);
    }

    if (status === "completed") {
        return c.json(sampleTasks.filter((task) => task.completed));
    }

    if (status === "pending") {
        return c.json(sampleTasks.filter((task) => !task.completed));
    }

    return c.json({ message: "不正なステータスです" }, 400);
});

export { tasksRoute };
