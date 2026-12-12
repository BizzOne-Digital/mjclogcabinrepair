import { defineConfig } from "@playwright/test";

/**
 * E2E tests run against a running production server:
 *   npm run build && npm start   (with MONGODB_URI configured and seeded)
 *   E2E_BASE_URL=http://localhost:3000 E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... npm run test:e2e
 * Uses the locally installed Google Chrome (no browser download needed).
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3000",
    channel: "chrome",
    headless: true,
    trace: "off",
  },
});
