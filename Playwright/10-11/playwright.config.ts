import { defineConfig, devices } from "@playwright/test";
import "dotenv/config";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  /* Gera o HTML Report (playwright-report/index.html) */
  reporter: "html",

  use: {
    /* URL do app na versão web (Expo). Confira a porta no terminal. */
    baseURL: "http://localhost:8081",

    /* Grava o trace de todos os testes, para ter 1 trace para entregar */
    trace: "on",
  },

  /* Só o Chromium, para rodar mais rápido e simplificar as evidências */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  /* Sobe o app sozinho antes dos testes (ou reaproveita se já estiver rodando) */
  webServer: {
    command: "npx expo start --web",
    url: "http://localhost:8081",
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
});
