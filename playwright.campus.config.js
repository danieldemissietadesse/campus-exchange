const { defineConfig } = require("@playwright/test");
const baseURL = "http://127.0.0.1:4679";
const api = "http://127.0.0.1:5067";
const project = "demo-campus-exchange";
module.exports = defineConfig({
  testDir: "./tests/campus",
  timeout: 60000,
  use: { baseURL, channel: process.env.CI ? undefined : "chrome" },
  webServer: [
    {
      command: "node backend/server.js",
      url: api + "/api/health",
      env: {
        PORT: "5067",
        HOST: "127.0.0.1",
        CLIENT_ORIGIN: baseURL,
        GCLOUD_PROJECT: project,
        FIRESTORE_EMULATOR_HOST: "127.0.0.1:18081",
        FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
      },
    },
    {
      command: "npm run dev -- --hostname 127.0.0.1 --port 4679",
      url: baseURL,
      timeout: 120000,
      env: {
        EXCHANGE_BASE_PATH: "",
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_EXCHANGE_MODE: "campus",
        NEXT_PUBLIC_API_URL: api,
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: project,
        NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "localhost",
        NEXT_PUBLIC_FIREBASE_APP_ID: "demo",
        NEXT_PUBLIC_FIREBASE_API_KEY: "demo",
        NEXT_PUBLIC_AUTH_EMULATOR: "true",
      },
    },
  ],
});
