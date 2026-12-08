import { defineConfig } from "vitest/config";
import path from "node:path";

// Integration tests need a REAL, disposable Postgres (TEST_DATABASE_URL). Never point at production.
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { include: ["tests/integration/**/*.test.ts"], environment: "node", fileParallelism: false, testTimeout: 30000 },
});
