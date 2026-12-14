import { defineConfig } from "@playwright/test";

const frontendUrl = "http://127.0.0.1:5174";

export default defineConfig({
    testDir: "./tests/e2e",
    globalSetup: "./tests/setup.ts",
    outputDir: "./node_modules/.cache/playwright",
    use: {
        baseURL: frontendUrl,
    },
    webServer: [
        {
            command: "npm start",
            cwd: "../backend",
            env: { BOOKS_DB_PATH: ":memory:" },
            url: "http://127.0.0.1:3001/api/health",
            reuseExistingServer: false,
        },
        {
            command: "npm run dev",
            url: frontendUrl,
            reuseExistingServer: false,
        },
    ],
});
