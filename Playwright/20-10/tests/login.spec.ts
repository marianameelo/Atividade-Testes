import { test, expect, Page } from "@playwright/test";

async function preencherLogin(page: Page, email: string, senha: string) {
  const campoEmail = page.locator("input").first();
  const campoSenha = page.locator('input[type="password"]');

  await campoEmail.click();
  await campoEmail.pressSequentially(email, { delay: 30 });
  await campoSenha.click();
  await campoSenha.pressSequentially(senha, { delay: 30 });
}

test("CT01 - Senha incorreta deve exibir erro", async ({ page }) => {
  await page.goto("http://localhost:8081/login");
  await preencherLogin(page, "jv@gmail.com", "testando123");
  await page.getByText("Entrar", { exact: true }).last().click();

  await expect(page.getByText(/email ou senha inválidos/i)).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("CT02 - Login com sucesso", async ({ page }) => {
  await page.goto("http://localhost:8081/login");
  await preencherLogin(page, "jv@gmail.com", "123456");
  await page.getByText("Entrar", { exact: true }).last().click();

  await expect(page).not.toHaveURL(/\/login/);
});

test("CT03 - Campos vazios devem exibir aviso", async ({ page }) => {
  await page.goto("http://localhost:8081/login");

  await expect(page.locator("input").first()).toBeVisible();

  const botao = page.getByText("Entrar", { exact: true }).last();

  await expect(async () => {
    await botao.click();
    await expect(page.getByText("Preencha todos os campos")).toBeVisible({
      timeout: 1500,
    });
  }).toPass({ timeout: 10000 });
});
