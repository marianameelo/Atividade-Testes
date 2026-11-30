import { test, expect, Page } from "@playwright/test";

const URL_CADASTRO = "http://localhost:8081/register";

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname === "localhost" && url.port === "",
    (route) =>
      route.fulfill({
        status: 200,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "*",
        },
        body: "ok",
      }),
  );
});

async function cadastrar(page: Page, senha: string) {
  await page.goto(URL_CADASTRO, {
    waitUntil: "domcontentloaded",
    timeout: 90_000,
  });
  const nome = page.getByPlaceholder("Nome completo");
  await nome.waitFor({ timeout: 90_000 });
  await page.waitForTimeout(2000); // dá tempo do app terminar de carregar
  await nome.fill("Usuario Teste");
  await page.getByPlaceholder("E-mail").fill(`teste${Date.now()}@email.com`);
  await page.getByPlaceholder("Senha", { exact: true }).fill(senha);
  await page.getByPlaceholder("Confirmar senha").fill(senha);
  await page.getByText("Cadastrar", { exact: true }).click();
}

test("CT01 - senha com 5 caracteres (abaixo do limite)", async ({ page }) => {
  await cadastrar(page, "12345");
  await expect(
    page.getByText("A senha deve ter pelo menos 6 caracteres"),
  ).toBeVisible();
});

test("CT02 - senha com 6 caracteres (no limite)", async ({ page }) => {
  await cadastrar(page, "123456");
  await expect(page).toHaveURL(/login/);
});

test("CT03 - senha com 7 caracteres (acima do limite)", async ({ page }) => {
  await cadastrar(page, "1234567");
  await expect(page).toHaveURL(/login/);
});

test("CT04 - senha vazia", async ({ page }) => {
  await cadastrar(page, "");
  await expect(page.getByText("Preencha todos os campos")).toBeVisible();
});

test("CT05 - senha longa e válida", async ({ page }) => {
  await cadastrar(page, "senhaSegura123");
  await expect(page).toHaveURL(/login/);
});

test("CT06 - senha com 6 espaços", async ({ page }) => {
  await cadastrar(page, "      ");
  await expect(
    page.getByText("A senha deve ter pelo menos 6 caracteres"),
  ).toBeVisible();
});
