import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:3101",
  },
  webServer: {
    command: "npm run build && npm run start -- -p 3101",
    url: "http://127.0.0.1:3101",
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      SESSION_SECRET: "test-session-secret",
    },
  },
  projects: [
    {
      name: "mobile-chromium",
      use: {
        ...devices["Pixel 7"],
        browserName: "chromium",
      },
    },
  ],
});
