const { defineConfig } = require("@playwright/test");
const port = 4678;
const deployed = process.env.CHECK_DEPLOYMENT === "true";
const baseURL = deployed
  ? "https://campus-exchange-4323b.web.app/"
  : "http://127.0.0.1:" + port + (process.env.EXCHANGE_BASE_PATH || "") + "/";
module.exports = defineConfig({
  testDir: "./tests/systems",
  webServer: deployed
    ? undefined
    : {
        command: "node scripts/serve.cjs",
        env: { PORT: String(port) },
        url: baseURL,
      },
  workers: 2,
  timeout: 18000,
  use: {
    baseURL,
    channel: process.env.CI ? undefined : "chrome",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 950 } } },
    {
      name: "phone",
      use: {
        viewport: { width: 375, height: 810 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
