import { useEffect, useState } from "react";
import "./App.css";

const filters = [
    { value: "all", label: "すべて" },
    { value: "completed", label: "完了" },
    { value: "pending", label: "未完了" },
] as const;

type TaskFilter = (typeof filters)[number]["value"];
//type TaskFilter = 'all'| 'completed' | 'pending'  と意味は同じ

type Task = {
    id: number;
    title: string;
    completed: boolean;
};

const sampleTasks: Task[] = [
    { id: 1, title: "タスク一覧の表示項目を決める", completed: true },
    { id: 2, title: "一覧 API のレスポンスを確認する", completed: false },
    { id: 3, title: "完了・未完了の条件を API に渡す", completed: false },
];
//引数 q:string は間違ってないけど、本来渡すべきはstatus : TaskFilter
// async function getTasks(q: string) {
//     const query = new URLSearchParams("status");
//     const url = `/tasks?${query}${q}`;

//     try {
//         const res = await fetch(url);
//         if (!res.ok) {
//             throw new Error(`レスポンスステータス:${res.status}`);
//         }
//         return await res.json();
//     } catch (error) {
//         console.error(error);
//     }
// }

async function getTasks(status:TaskFilter) {
    const params = new URLSearchParams({ status }); //、jsでは { status: status } と同じ意味
    const url = `/tasks?${params.toString()}`;//paramsにクエリパラメータ ex) status=allが入る

    try {
      console.log(url)
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`レスポンスステータス:${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error(error);
    }
}

export function App() {
    const [selectedStatus, setSelectedStatus] = useState<TaskFilter>("all");
    const [tasks, setTasks] = useState<Task[]>([]);

    useEffect(() => {
        async function loadTasks() {
            const response = await getTasks(selectedStatus);
            console.log(response);

            if (response === undefined) return;
            setTasks(response);
        }

        loadTasks();
    }, [selectedStatus]);

    return (
        <main className="task-page">
            <header className="task-header">
                <h1>タスク管理</h1>
                <p>サンプルのタスクを表示しています。</p>
            </header>

            <section className="task-panel" aria-labelledby="task-list-title">
                <div className="task-panel-header">
                    <h2 id="task-list-title">タスク一覧</h2>
                    <div
                        className="task-filters"
                        role="group"
                        aria-label="絞り込み条件"
                    >
                        {filters.map((filter) => (
                            <button
                                key={filter.value}
                                type="button"
                                aria-pressed={selectedStatus === filter.value}
                                onClick={() => setSelectedStatus(filter.value)}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                <ul className="task-list">
                    {tasks.map((task) => (
                        <li key={task.id} data-testid={`task-row-${task.id}`}>
                            <span>{task.title}</span>
                            <span
                                className="task-status"
                                data-completed={task.completed}
                            >
                                {task.completed ? "完了" : "未完了"}
                            </span>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}
