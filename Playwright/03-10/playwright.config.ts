import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",

  // Tempo máximo por teste (o Expo web é lento para carregar)
  timeout: 90_000,
  expect: { timeout: 15_000 },

  // Um teste por vez, para não sobrecarregar o servidor do Docker
  workers: 1,
  fullyParallel: false,
  retries: 0,

  // Relatório HTML (usado para as evidências do PDF)
  reporter: "html",

  use: {
    baseURL: "http://localhost:8081",
    screenshot: "on",
    trace: "on",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
