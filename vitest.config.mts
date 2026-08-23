import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "url";
import path from "path";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [react()],
    test: {
        environment: "jsdom",
        setupFiles: ["./vitest.setup.ts"],
        pool: "threads",
        env: {
            SESSION_SECRET: "test-secret-for-vitest-only",
        },
    },
    resolve: {
        alias: {
            "@": dirname,
        },
    },
});
