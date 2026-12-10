import { defineConfig } from "@playwright/test";

const frontendUrl = "http://127.0.0.1:5173";

export default defineConfig({
    testDir: "./e2e",
    use: {
        baseURL: frontendUrl,
    },
    webServer: [
        {
            command: "npm run dev",
            cwd: "../backend",
            url: "http://localhost:3000/api/health",
            reuseExistingServer: !process.env.CI,
        },
        {
            command: "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort",
            url: frontendUrl,
            reuseExistingServer: !process.env.CI,
        },
    ],
});
