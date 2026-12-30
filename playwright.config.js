import { defineConfig } from "@playwright/test";

// Extensions need a persistent context, which the specs create themselves.
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
});
