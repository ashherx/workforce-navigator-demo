import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.e2e.ts",
  use: { baseURL: "http://localhost:3210", channel: "chrome" },
  webServer: { command: "npm run start -- -p 3210", url: "http://localhost:3210", reuseExistingServer: false },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 900 } } },
    { name: "phone", use: { viewport: { width: 375, height: 760 } } },
  ],
});
