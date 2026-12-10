import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { tasksRoute } from "./routes/tasks";

//Honoインスタンスの初期化
const app = new Hono();

app.get("/", (c) => {
    return c.text("hello hono");
});

app.get("/api/health", (c) => {
    return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

//ルーターにマウント
app.route("/", tasksRoute);

//サーバ起動
const port = 3000;
console.log(`server is running on http://localhost:${port}`);

serve({
    fetch: app.fetch,
    port,
});
