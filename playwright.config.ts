import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45000,
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { env: { WHATSAPP_NUMBER: "919999999999", PAYMENTS_MODE: "mock", EMAIL_MODE: "console" }, command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120000 },
});
