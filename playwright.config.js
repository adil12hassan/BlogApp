import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testIgnore: "**/production/**",
  timeout: 30000,
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:5174",
    channel: "chrome",
    headless: true,
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
  },
  reporter: [["list"], ["html", { open: "never" }]],
  webServer: {
    command:
      "npm run dev -- --host 127.0.0.1 --port 5174 --strictPort --bypass-lock",
    url: "http://127.0.0.1:5174",
    reuseExistingServer: true,
  },
});
